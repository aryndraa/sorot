-- Migration 0005: Admin sync policies & query indexes
-- Memastikan nama instansi tetap tampil di Public saat instansi ditangguhkan,
-- serta menambah index pencarian profil & urutan laporan admin.

DROP POLICY IF EXISTS agencies_public_select_verified ON public.agencies;

CREATE POLICY agencies_public_select_verified
  ON public.agencies
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('verified', 'suspended'));

CREATE INDEX IF NOT EXISTS idx_profiles_email
  ON public.profiles (email);

CREATE INDEX IF NOT EXISTS idx_reports_created_at
  ON public.reports (created_at DESC);
