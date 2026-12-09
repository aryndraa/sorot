-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Migration 0002: Row Level Security (RLS) Policies & Supabase Storage Buckets
-- ============================================================================

-- 1. Enable RLS on All 13 Tables
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_status_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 2. SECURITY DEFINER Helper Functions (Prevents RLS Infinite Recursion on profiles)

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_status()
RETURNS public.user_status
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT status FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_agency_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT agency_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_active_citizen()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'citizen'
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_verified_agency_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    INNER JOIN public.agencies a ON a.id = p.agency_id
    WHERE p.id = auth.uid()
      AND p.role = 'government'
      AND p.status = 'active'
      AND a.status = 'verified'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
  );
$$;

-- ============================================================================
-- 3. Table RLS Policies (NFR-16 Strict Role Isolation)
-- ============================================================================

-- 3.1 agencies
DROP POLICY IF EXISTS "agencies_public_select_verified" ON public.agencies;
CREATE POLICY "agencies_public_select_verified"
  ON public.agencies FOR SELECT
  TO anon, authenticated
  USING (status = 'verified');

DROP POLICY IF EXISTS "agencies_staff_select_own" ON public.agencies;
CREATE POLICY "agencies_staff_select_own"
  ON public.agencies FOR SELECT
  TO authenticated
  USING (id = public.get_my_agency_id());

DROP POLICY IF EXISTS "agencies_admin_all" ON public.agencies;
CREATE POLICY "agencies_admin_all"
  ON public.agencies FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3.2 profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.get_my_status() = 'active')
  WITH CHECK (
    id = auth.uid()
    AND role = public.get_my_role()
    AND status = public.get_my_status()
    AND agency_id IS NOT DISTINCT FROM public.get_my_agency_id()
  );

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3.3 regions
DROP POLICY IF EXISTS "regions_public_select" ON public.regions;
CREATE POLICY "regions_public_select"
  ON public.regions FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "regions_admin_all" ON public.regions;
CREATE POLICY "regions_admin_all"
  ON public.regions FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3.4 project_categories
DROP POLICY IF EXISTS "project_categories_public_select" ON public.project_categories;
CREATE POLICY "project_categories_public_select"
  ON public.project_categories FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "project_categories_admin_all" ON public.project_categories;
CREATE POLICY "project_categories_admin_all"
  ON public.project_categories FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3.5 projects
-- Note: Admin has SELECT oversight via public select, and intentionally NO INSERT/UPDATE/DELETE
-- so Admin cannot directly alter technical project progress or budgets (docs/architecture.md).
DROP POLICY IF EXISTS "projects_public_select" ON public.projects;
CREATE POLICY "projects_public_select"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "projects_gov_insert_own_agency" ON public.projects;
CREATE POLICY "projects_gov_insert_own_agency"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_verified_agency_staff()
    AND agency_id = public.get_my_agency_id()
  );

DROP POLICY IF EXISTS "projects_gov_update_own_agency" ON public.projects;
CREATE POLICY "projects_gov_update_own_agency"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND agency_id = public.get_my_agency_id()
  )
  WITH CHECK (
    public.is_verified_agency_staff()
    AND agency_id = public.get_my_agency_id()
  );

DROP POLICY IF EXISTS "projects_gov_delete_own_agency" ON public.projects;
CREATE POLICY "projects_gov_delete_own_agency"
  ON public.projects FOR DELETE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND agency_id = public.get_my_agency_id()
  );

-- 3.6 project_updates
DROP POLICY IF EXISTS "project_updates_public_select" ON public.project_updates;
CREATE POLICY "project_updates_public_select"
  ON public.project_updates FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "project_updates_gov_insert_own_agency" ON public.project_updates;
CREATE POLICY "project_updates_gov_insert_own_agency"
  ON public.project_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "project_updates_gov_update_own_agency" ON public.project_updates;
CREATE POLICY "project_updates_gov_update_own_agency"
  ON public.project_updates FOR UPDATE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  )
  WITH CHECK (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "project_updates_gov_delete_own_agency" ON public.project_updates;
CREATE POLICY "project_updates_gov_delete_own_agency"
  ON public.project_updates FOR DELETE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

-- 3.7 project_media
DROP POLICY IF EXISTS "project_media_public_select" ON public.project_media;
CREATE POLICY "project_media_public_select"
  ON public.project_media FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "project_media_gov_manage_own_agency" ON public.project_media;
CREATE POLICY "project_media_gov_manage_own_agency"
  ON public.project_media FOR ALL
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  )
  WITH CHECK (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

-- 3.8 reports
DROP POLICY IF EXISTS "reports_citizen_select_own" ON public.reports;
CREATE POLICY "reports_citizen_select_own"
  ON public.reports FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "reports_citizen_insert_own" ON public.reports;
CREATE POLICY "reports_citizen_insert_own"
  ON public.reports FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_citizen()
    AND user_id = auth.uid()
    AND status = 'received'
    AND moderation_status = 'pending'
  );

DROP POLICY IF EXISTS "reports_gov_select_own_agency" ON public.reports;
CREATE POLICY "reports_gov_select_own_agency"
  ON public.reports FOR SELECT
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "reports_gov_update_own_agency" ON public.reports;
CREATE POLICY "reports_gov_update_own_agency"
  ON public.reports FOR UPDATE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  )
  WITH CHECK (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "reports_admin_select_all" ON public.reports;
CREATE POLICY "reports_admin_select_all"
  ON public.reports FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "reports_admin_moderate_update" ON public.reports;
CREATE POLICY "reports_admin_moderate_update"
  ON public.reports FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3.9 report_media
DROP POLICY IF EXISTS "report_media_citizen_select_own" ON public.report_media;
CREATE POLICY "report_media_citizen_select_own"
  ON public.report_media FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.reports r
      WHERE r.id = report_id AND r.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "report_media_citizen_insert_own" ON public.report_media;
CREATE POLICY "report_media_citizen_insert_own"
  ON public.report_media FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_citizen()
    AND EXISTS (
      SELECT 1 FROM public.reports r
      WHERE r.id = report_id AND r.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "report_media_gov_select_own_agency" ON public.report_media;
CREATE POLICY "report_media_gov_select_own_agency"
  ON public.report_media FOR SELECT
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1
      FROM public.reports r
      INNER JOIN public.projects p ON p.id = r.project_id
      WHERE r.id = report_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "report_media_admin_select_all" ON public.report_media;
CREATE POLICY "report_media_admin_select_all"
  ON public.report_media FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

-- 3.10 report_status_histories
DROP POLICY IF EXISTS "report_histories_citizen_select_own" ON public.report_status_histories;
CREATE POLICY "report_histories_citizen_select_own"
  ON public.report_status_histories FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.reports r
      WHERE r.id = report_id AND r.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "report_histories_gov_select_own_agency" ON public.report_status_histories;
CREATE POLICY "report_histories_gov_select_own_agency"
  ON public.report_status_histories FOR SELECT
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1
      FROM public.reports r
      INNER JOIN public.projects p ON p.id = r.project_id
      WHERE r.id = report_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "report_histories_gov_insert_own_agency" ON public.report_status_histories;
CREATE POLICY "report_histories_gov_insert_own_agency"
  ON public.report_status_histories FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_verified_agency_staff()
    AND updated_by = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.reports r
      INNER JOIN public.projects p ON p.id = r.project_id
      WHERE r.id = report_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "report_histories_admin_select_all" ON public.report_status_histories;
CREATE POLICY "report_histories_admin_select_all"
  ON public.report_status_histories FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "report_histories_admin_insert" ON public.report_status_histories;
CREATE POLICY "report_histories_admin_insert"
  ON public.report_status_histories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin() AND updated_by = auth.uid());

-- 3.11 feedbacks
DROP POLICY IF EXISTS "feedbacks_public_select" ON public.feedbacks;
CREATE POLICY "feedbacks_public_select"
  ON public.feedbacks FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "feedbacks_citizen_insert_own" ON public.feedbacks;
CREATE POLICY "feedbacks_citizen_insert_own"
  ON public.feedbacks FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_citizen()
    AND user_id = auth.uid()
    AND response IS NULL
    AND responded_by IS NULL
  );

DROP POLICY IF EXISTS "feedbacks_gov_respond_own_agency" ON public.feedbacks;
CREATE POLICY "feedbacks_gov_respond_own_agency"
  ON public.feedbacks FOR UPDATE
  TO authenticated
  USING (
    public.is_verified_agency_staff()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  )
  WITH CHECK (
    public.is_verified_agency_staff()
    AND responded_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

DROP POLICY IF EXISTS "feedbacks_admin_delete" ON public.feedbacks;
CREATE POLICY "feedbacks_admin_delete"
  ON public.feedbacks FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- 3.12 activity_logs
DROP POLICY IF EXISTS "activity_logs_admin_select_all" ON public.activity_logs;
CREATE POLICY "activity_logs_admin_select_all"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "activity_logs_authenticated_insert_own" ON public.activity_logs;
CREATE POLICY "activity_logs_authenticated_insert_own"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (actor_id = auth.uid() AND public.get_my_status() = 'active');

-- 3.13 system_settings
DROP POLICY IF EXISTS "system_settings_admin_all" ON public.system_settings;
CREATE POLICY "system_settings_admin_all"
  ON public.system_settings FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ============================================================================
-- 4. Supabase Storage Buckets & Policies (MAX_UPLOAD_SIZE = 5 MB / 5242880 B)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'project-media',
    'project-media',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'report-media',
    'report-media',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'agency-docs',
    'agency-docs',
    FALSE,
    5242880,
    ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 4.1 project-media (Public read; Verified agency staff manage within {agency_id}/* folder)
DROP POLICY IF EXISTS "project_media_storage_public_read" ON storage.objects;
CREATE POLICY "project_media_storage_public_read"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'project-media');

DROP POLICY IF EXISTS "project_media_storage_gov_insert" ON storage.objects;
CREATE POLICY "project_media_storage_gov_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-media'
    AND public.is_verified_agency_staff()
    AND (storage.foldername(name))[1] = public.get_my_agency_id()::TEXT
  );

DROP POLICY IF EXISTS "project_media_storage_gov_update" ON storage.objects;
CREATE POLICY "project_media_storage_gov_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-media'
    AND public.is_verified_agency_staff()
    AND (storage.foldername(name))[1] = public.get_my_agency_id()::TEXT
  );

DROP POLICY IF EXISTS "project_media_storage_gov_delete" ON storage.objects;
CREATE POLICY "project_media_storage_gov_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-media'
    AND public.is_verified_agency_staff()
    AND (storage.foldername(name))[1] = public.get_my_agency_id()::TEXT
  );

-- 4.2 report-media (Public read; Active citizen uploads within {user_id}/* folder)
DROP POLICY IF EXISTS "report_media_storage_public_read" ON storage.objects;
CREATE POLICY "report_media_storage_public_read"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'report-media');

DROP POLICY IF EXISTS "report_media_storage_citizen_insert" ON storage.objects;
CREATE POLICY "report_media_storage_citizen_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'report-media'
    AND public.is_active_citizen()
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "report_media_storage_citizen_delete" ON storage.objects;
CREATE POLICY "report_media_storage_citizen_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'report-media'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_active_admin()
    )
  );

-- 4.3 agency-docs (Private: readable only by Super Admin & uploader/owner in {user_id}/*)
DROP POLICY IF EXISTS "agency_docs_storage_private_read" ON storage.objects;
CREATE POLICY "agency_docs_storage_private_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'agency-docs'
    AND (
      public.is_active_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "agency_docs_storage_owner_insert" ON storage.objects;
CREATE POLICY "agency_docs_storage_owner_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'agency-docs'
    AND (
      public.is_active_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "agency_docs_storage_owner_or_admin_delete" ON storage.objects;
CREATE POLICY "agency_docs_storage_owner_or_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'agency-docs'
    AND (
      public.is_active_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );
