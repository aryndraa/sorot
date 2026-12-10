-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Migration 0004: Rich Government Metadata Columns & Verified Agency RLS
-- ============================================================================

-- 1. Enrich public.agencies with officer & contact metadata
ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS short_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS officer_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS officer_title TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS address TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- 2. Enrich public.projects with accountability, documents & budget breakdown metadata
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT '/assets/images/hero-bali-infra.jpg',
  ADD COLUMN IF NOT EXISTS scope_of_work JSONB NOT NULL DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS stakeholders JSONB NOT NULL DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS contract_info JSONB NOT NULL DEFAULT '{}'::JSONB,
  ADD COLUMN IF NOT EXISTS location_detail JSONB NOT NULL DEFAULT '{}'::JSONB,
  ADD COLUMN IF NOT EXISTS supporting_documents JSONB NOT NULL DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS budget_data JSONB NOT NULL DEFAULT '{"categories":[],"expenditures":[],"documents":[],"revisions":[]}'::JSONB;

-- 3. Enrich public.project_updates with milestone title, stage, photos & documents
ALTER TABLE public.project_updates
  ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT 'Pembaruan Progres Lapangan',
  ADD COLUMN IF NOT EXISTS stage_label TEXT NOT NULL DEFAULT 'Pelaksanaan',
  ADD COLUMN IF NOT EXISTS evidence_caption TEXT,
  ADD COLUMN IF NOT EXISTS photos JSONB NOT NULL DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS documents JSONB NOT NULL DEFAULT '[]'::JSONB;

-- 4. Additional RLS Policies for Verified Government Staff (TO authenticated)

-- 4.1 Verified agency staff can read profiles of colleagues, reporters, feedback authors,
-- and update/history actors associated with their agency's projects.
DROP POLICY IF EXISTS "profiles_gov_select_agency_related" ON public.profiles;
CREATE POLICY "profiles_gov_select_agency_related"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_verified_agency_staff())
    AND (
      agency_id = (SELECT public.get_my_agency_id())
      OR EXISTS (
        SELECT 1
        FROM public.reports r
        INNER JOIN public.projects p ON p.id = r.project_id
        WHERE r.user_id = public.profiles.id
          AND p.agency_id = (SELECT public.get_my_agency_id())
      )
      OR EXISTS (
        SELECT 1
        FROM public.feedbacks f
        INNER JOIN public.projects p ON p.id = f.project_id
        WHERE (f.user_id = public.profiles.id OR f.responded_by = public.profiles.id)
          AND p.agency_id = (SELECT public.get_my_agency_id())
      )
      OR EXISTS (
        SELECT 1
        FROM public.project_updates u
        INNER JOIN public.projects p ON p.id = u.project_id
        WHERE u.updated_by = public.profiles.id
          AND p.agency_id = (SELECT public.get_my_agency_id())
      )
      OR EXISTS (
        SELECT 1
        FROM public.report_status_histories h
        INNER JOIN public.reports r ON r.id = h.report_id
        INNER JOIN public.projects p ON p.id = r.project_id
        WHERE h.updated_by = public.profiles.id
          AND p.agency_id = (SELECT public.get_my_agency_id())
      )
    )
  );

-- 4.2 Verified agency staff can update contact & officer details of their own agency
-- without changing verification status away from 'verified'.
DROP POLICY IF EXISTS "agencies_gov_update_own_profile" ON public.agencies;
CREATE POLICY "agencies_gov_update_own_profile"
  ON public.agencies FOR UPDATE
  TO authenticated
  USING (
    id = (SELECT public.get_my_agency_id())
    AND (SELECT public.is_verified_agency_staff())
  )
  WITH CHECK (
    id = (SELECT public.get_my_agency_id())
    AND status = 'verified'
  );
