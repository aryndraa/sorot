-- Migration 0007: QA Fixes — Agency Self-Application & Full Profile,
-- Government Follow-up Report Media, and Storage RLS Policies (Idempotent)

-- ============================================================================
-- 1. EXTEND public.agencies FOR SELF-APPLICATION & FULL OPD PROFILE
-- ============================================================================
ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS agency_level TEXT NOT NULL DEFAULT 'provinsi',
  ADD COLUMN IF NOT EXISTS region_id UUID REFERENCES public.regions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS officer_nip TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS website TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS service_hours TEXT NOT NULL DEFAULT 'Senin – Jumat, 08.00 – 16.00 WITA',
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS applicant_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.agencies
  DROP CONSTRAINT IF EXISTS agencies_level_check;

ALTER TABLE public.agencies
  ADD CONSTRAINT agencies_level_check
  CHECK (agency_level IN ('provinsi', 'kabupaten', 'kota'));

CREATE INDEX IF NOT EXISTS idx_agencies_region_id ON public.agencies (region_id);
CREATE INDEX IF NOT EXISTS idx_agencies_applicant_user_id ON public.agencies (applicant_user_id);

-- Backfill existing agencies with realistic level, description, and website
UPDATE public.agencies
SET
  agency_level = CASE
    WHEN name ILIKE '%Kota%' THEN 'kota'
    WHEN name ILIKE '%Kabupaten%' THEN 'kabupaten'
    ELSE 'provinsi'
  END,
  description = CASE
    WHEN TRIM(description) = '' THEN
      name || ' merupakan perangkat daerah resmi di lingkungan Pemerintah Provinsi/Kabupaten/Kota Bali yang bertanggung jawab atas perencanaan, pelaksanaan, dan pelaporan proyek pembangunan publik.'
    ELSE description
  END,
  website = CASE
    WHEN TRIM(website) = '' THEN
      'https://' || regexp_replace(lower(COALESCE(NULLIF(short_name, ''), name)), '[^a-z0-9]+', '-', 'g') || '.baliprov.go.id'
    ELSE website
  END;

-- RLS policies for authenticated self-application & applicant status visibility
DROP POLICY IF EXISTS agencies_authenticated_apply_pending ON public.agencies;
CREATE POLICY agencies_authenticated_apply_pending
  ON public.agencies
  FOR INSERT
  TO authenticated
  WITH CHECK (status = 'pending' AND applicant_user_id = auth.uid());

DROP POLICY IF EXISTS agencies_applicant_select_own ON public.agencies;
CREATE POLICY agencies_applicant_select_own
  ON public.agencies
  FOR SELECT
  TO authenticated
  USING (applicant_user_id = auth.uid());

-- ============================================================================
-- 2. EXTEND public.report_media FOR GOVERNMENT FOLLOW-UP EVIDENCE
-- ============================================================================
ALTER TABLE public.report_media
  ADD COLUMN IF NOT EXISTS uploaded_by_role TEXT NOT NULL DEFAULT 'citizen',
  ADD COLUMN IF NOT EXISTS uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS caption TEXT;

ALTER TABLE public.report_media
  DROP CONSTRAINT IF EXISTS report_media_role_check;

ALTER TABLE public.report_media
  ADD CONSTRAINT report_media_role_check
  CHECK (uploaded_by_role IN ('citizen', 'government'));

CREATE INDEX IF NOT EXISTS idx_report_media_role ON public.report_media (report_id, uploaded_by_role);

DROP POLICY IF EXISTS report_media_gov_insert_own_agency ON public.report_media;
CREATE POLICY report_media_gov_insert_own_agency
  ON public.report_media
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_verified_agency_staff()
    AND uploaded_by_role = 'government'
    AND EXISTS (
      SELECT 1
      FROM public.reports r
      INNER JOIN public.projects p ON p.id = r.project_id
      WHERE r.id = report_id
        AND p.agency_id = public.get_my_agency_id()
    )
  );

-- ============================================================================
-- 3. STORAGE POLICIES (report-media government upload & agency-docs staff read)
-- ============================================================================
DROP POLICY IF EXISTS report_media_storage_gov_insert ON storage.objects;
CREATE POLICY report_media_storage_gov_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'report-media'
    AND public.is_verified_agency_staff()
    AND (storage.foldername(name))[1] = public.get_my_agency_id()::TEXT
  );

DROP POLICY IF EXISTS agency_docs_storage_private_read ON storage.objects;
CREATE POLICY agency_docs_storage_private_read
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'agency-docs'
    AND (
      public.is_active_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
      OR (
        public.is_verified_agency_staff()
        AND EXISTS (
          SELECT 1
          FROM public.agencies a
          WHERE a.id = public.get_my_agency_id()
            AND a.verification_document IS NOT NULL
            AND position(storage.objects.name in a.verification_document) > 0
        )
      )
    )
  );
