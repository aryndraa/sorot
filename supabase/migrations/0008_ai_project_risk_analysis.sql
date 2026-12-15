-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Migration 0008: Gemini AI Project Risk Analyses & Debounced Job Queue
-- Strictly additive migration: does not alter existing tables, PKs, FKs, or RLS.
-- ============================================================================

-- 1. Storage table for validated AI project risk analysis results
CREATE TABLE IF NOT EXISTS public.project_risk_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  summary TEXT NOT NULL,
  risk_reason TEXT NOT NULL,
  risk_indicators JSONB NOT NULL DEFAULT '[]'::JSONB,
  recommendations JSONB NOT NULL DEFAULT '[]'::JSONB,
  data_limitations TEXT NOT NULL,
  confidence_level TEXT NOT NULL CHECK (confidence_level IN ('low', 'medium', 'high')),
  model_used TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  source_data_version TEXT NOT NULL,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_risk_analyses_project_analyzed
  ON public.project_risk_analyses (project_id, analyzed_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_risk_analyses_risk_level
  ON public.project_risk_analyses (risk_level);

CREATE INDEX IF NOT EXISTS idx_project_risk_analyses_snapshot
  ON public.project_risk_analyses (project_id, source_data_version);

-- 2. Debounced & deduplicated queue table (one active job row per project)
CREATE TABLE IF NOT EXISTS public.project_risk_analysis_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES public.projects(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  source_data_version TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  last_error TEXT,
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '20 seconds'),
  locked_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_risk_jobs_due
  ON public.project_risk_analysis_jobs (status, scheduled_for);

-- 3. Deterministic snapshot version helper (only relevant project, update, & report fields)
CREATE OR REPLACE FUNCTION public.compute_project_ai_snapshot_version(p_project_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_sig TEXT;
  v_updates_sig TEXT;
  v_reports_sig TEXT;
BEGIN
  SELECT
    CONCAT_WS(
      '|',
      p.id::TEXT,
      p.code,
      p.name,
      p.status::TEXT,
      p.progress::TEXT,
      p.budget_ceiling::TEXT,
      p.realization::TEXT,
      p.start_date::TEXT,
      p.end_date::TEXT,
      p.is_planned::TEXT,
      COALESCE(p.contractor, ''),
      COALESCE(p.funding_source, '')
    )
  INTO v_project_sig
  FROM public.projects p
  WHERE p.id = p_project_id;

  IF v_project_sig IS NULL THEN
    RETURN '';
  END IF;

  SELECT
    CONCAT_WS(
      '|',
      COUNT(*)::TEXT,
      COALESCE(MAX(u.created_at)::TEXT, ''),
      COALESCE(MAX(u.progress)::TEXT, '')
    )
  INTO v_updates_sig
  FROM public.project_updates u
  WHERE u.project_id = p_project_id;

  SELECT
    CONCAT_WS(
      '|',
      COUNT(*)::TEXT,
      COALESCE(MAX(r.updated_at)::TEXT, ''),
      COALESCE(STRING_AGG(DISTINCT r.status::TEXT, ',' ORDER BY r.status::TEXT), '')
    )
  INTO v_reports_sig
  FROM public.reports r
  WHERE r.project_id = p_project_id;

  RETURN md5(CONCAT_WS('||', v_project_sig, v_updates_sig, v_reports_sig));
END;
$$;

-- 4. Debounced enqueue function (coalesces rapid updates into one job per project)
CREATE OR REPLACE FUNCTION public.enqueue_project_risk_analysis(p_project_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_version TEXT;
  v_existing_status TEXT;
  v_existing_version TEXT;
BEGIN
  IF p_project_id IS NULL THEN
    RETURN;
  END IF;

  v_version := public.compute_project_ai_snapshot_version(p_project_id);
  IF v_version = '' THEN
    RETURN;
  END IF;

  SELECT status, source_data_version
  INTO v_existing_status, v_existing_version
  FROM public.project_risk_analysis_jobs
  WHERE project_id = p_project_id;

  -- Skip re-queuing if the exact same snapshot version was already completed
  IF v_existing_status = 'completed' AND v_existing_version = v_version THEN
    RETURN;
  END IF;

  INSERT INTO public.project_risk_analysis_jobs (
    project_id,
    status,
    source_data_version,
    attempts,
    last_error,
    scheduled_for,
    updated_at
  )
  VALUES (
    p_project_id,
    'pending',
    v_version,
    0,
    NULL,
    NOW() + INTERVAL '20 seconds',
    NOW()
  )
  ON CONFLICT (project_id) DO UPDATE
  SET
    status = CASE
      WHEN public.project_risk_analysis_jobs.status = 'processing' THEN 'processing'
      ELSE 'pending'
    END,
    source_data_version = EXCLUDED.source_data_version,
    attempts = CASE
      WHEN public.project_risk_analysis_jobs.source_data_version <> EXCLUDED.source_data_version THEN 0
      ELSE public.project_risk_analysis_jobs.attempts
    END,
    last_error = NULL,
    scheduled_for = NOW() + INTERVAL '20 seconds',
    updated_at = NOW();
END;
$$;

-- 5. Triggers for relevant changes on projects, project_updates, and reports
CREATE OR REPLACE FUNCTION public.trg_projects_enqueue_ai_risk()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.enqueue_project_risk_analysis(NEW.id);
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF (
      NEW.code IS DISTINCT FROM OLD.code OR
      NEW.name IS DISTINCT FROM OLD.name OR
      NEW.status IS DISTINCT FROM OLD.status OR
      NEW.progress IS DISTINCT FROM OLD.progress OR
      NEW.budget_ceiling IS DISTINCT FROM OLD.budget_ceiling OR
      NEW.realization IS DISTINCT FROM OLD.realization OR
      NEW.start_date IS DISTINCT FROM OLD.start_date OR
      NEW.end_date IS DISTINCT FROM OLD.end_date OR
      NEW.is_planned IS DISTINCT FROM OLD.is_planned OR
      NEW.contractor IS DISTINCT FROM OLD.contractor OR
      NEW.funding_source IS DISTINCT FROM OLD.funding_source
    ) THEN
      PERFORM public.enqueue_project_risk_analysis(NEW.id);
    END IF;
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_projects_ai_risk_queue ON public.projects;
CREATE TRIGGER trg_projects_ai_risk_queue
  AFTER INSERT OR UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_projects_enqueue_ai_risk();

CREATE OR REPLACE FUNCTION public.trg_project_updates_enqueue_ai_risk()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.enqueue_project_risk_analysis(COALESCE(NEW.project_id, OLD.project_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_project_updates_ai_risk_queue ON public.project_updates;
CREATE TRIGGER trg_project_updates_ai_risk_queue
  AFTER INSERT OR UPDATE OR DELETE ON public.project_updates
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_project_updates_enqueue_ai_risk();

CREATE OR REPLACE FUNCTION public.trg_reports_enqueue_ai_risk()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'DELETE' THEN
    PERFORM public.enqueue_project_risk_analysis(COALESCE(NEW.project_id, OLD.project_id));
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF (
      NEW.status IS DISTINCT FROM OLD.status OR
      NEW.moderation_status IS DISTINCT FROM OLD.moderation_status OR
      NEW.category IS DISTINCT FROM OLD.category OR
      NEW.title IS DISTINCT FROM OLD.title OR
      NEW.description IS DISTINCT FROM OLD.description OR
      NEW.project_id IS DISTINCT FROM OLD.project_id
    ) THEN
      IF OLD.project_id IS DISTINCT FROM NEW.project_id THEN
        PERFORM public.enqueue_project_risk_analysis(OLD.project_id);
      END IF;
      PERFORM public.enqueue_project_risk_analysis(NEW.project_id);
    END IF;
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_reports_ai_risk_queue ON public.reports;
CREATE TRIGGER trg_reports_ai_risk_queue
  AFTER INSERT OR UPDATE OR DELETE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_reports_enqueue_ai_risk();

-- 6. Atomic job claim RPC for Admin batch worker (prevents concurrent duplicate processing)
CREATE OR REPLACE FUNCTION public.claim_due_project_risk_jobs(p_limit INTEGER DEFAULT 2)
RETURNS SETOF public.project_risk_analysis_jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Only active admins can claim risk analysis jobs';
  END IF;

  RETURN QUERY
  WITH due AS (
    SELECT j.id
    FROM public.project_risk_analysis_jobs j
    WHERE (
      j.status = 'pending'
      OR (j.status = 'failed' AND j.attempts < j.max_attempts)
    )
      AND j.scheduled_for <= NOW()
    ORDER BY j.scheduled_for ASC
    LIMIT LEAST(GREATEST(COALESCE(p_limit, 2), 1), 5)
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.project_risk_analysis_jobs j
  SET
    status = 'processing',
    locked_at = NOW(),
    attempts = j.attempts + 1,
    updated_at = NOW()
  FROM due
  WHERE j.id = due.id
  RETURNING j.*;
END;
$$;

-- 7. Row Level Security: Admin-only visibility & writes
ALTER TABLE public.project_risk_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_risk_analysis_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS project_risk_analyses_admin_all ON public.project_risk_analyses;
CREATE POLICY project_risk_analyses_admin_all
  ON public.project_risk_analyses
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS project_risk_jobs_admin_all ON public.project_risk_analysis_jobs;
CREATE POLICY project_risk_jobs_admin_all
  ON public.project_risk_analysis_jobs
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Restrict SECURITY DEFINER helper execution appropriately
REVOKE ALL ON FUNCTION public.compute_project_ai_snapshot_version(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.compute_project_ai_snapshot_version(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.enqueue_project_risk_analysis(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_due_project_risk_jobs(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_due_project_risk_jobs(INTEGER) TO authenticated;
