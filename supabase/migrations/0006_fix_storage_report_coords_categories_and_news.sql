-- Migration 0006:
-- 1. Pastikan bucket storage lengkap (termasuk news-media) & policy aman
-- 2. Seragamkan kategori laporan ke 7 kategori resmi + CHECK constraint
-- 3. Tambah kolom koordinat (latitude, longitude) pada public.reports
-- 4. Buat tabel public.news lengkap dengan RLS, index, trigger, dan data awal Bali

-- =========================================================
-- 1. STORAGE BUCKETS & POLICIES
-- =========================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('project-media', 'project-media', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('report-media', 'report-media', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('agency-docs', 'agency-docs', FALSE, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('news-media', 'news-media', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS news_media_public_read ON storage.objects;
CREATE POLICY news_media_public_read
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'news-media');

DROP POLICY IF EXISTS news_media_staff_write ON storage.objects;
CREATE POLICY news_media_staff_write
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'news-media'
    AND (public.is_active_admin() OR public.is_verified_agency_staff())
  );

DROP POLICY IF EXISTS news_media_staff_delete ON storage.objects;
CREATE POLICY news_media_staff_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'news-media'
    AND (public.is_active_admin() OR public.is_verified_agency_staff())
  );

-- =========================================================
-- 2. KOORDINAT & KATEGORI RESMI PADA PUBLIC.REPORTS
-- =========================================================
ALTER TABLE public.reports
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Backfill koordinat laporan yang masih NULL dari proyek terkait
UPDATE public.reports r
SET
  latitude = p.latitude,
  longitude = p.longitude
FROM public.projects p
WHERE r.project_id = p.id
  AND (r.latitude IS NULL OR r.longitude IS NULL);

-- Petakan kategori lama ke 7 kategori resmi
UPDATE public.reports
SET category = CASE
  WHEN category IN ('Kerusakan Infrastruktur') THEN 'Kerusakan Infrastruktur'
  WHEN category IN ('Kualitas Pembangunan', 'Kualitas Pekerjaan') THEN 'Kualitas Pembangunan'
  WHEN category IN ('Keterlambatan Pembangunan', 'Keterlambatan Jadwal') THEN 'Keterlambatan Pembangunan'
  WHEN category IN ('Keselamatan dan Keamanan', 'Keselamatan Kerja') THEN 'Keselamatan dan Keamanan'
  WHEN category IN ('Dampak Lingkungan') THEN 'Dampak Lingkungan'
  WHEN category IN ('Gangguan Aktivitas Masyarakat', 'Akses & Lalu Lintas') THEN 'Gangguan Aktivitas Masyarakat'
  ELSE 'Lainnya'
END;

ALTER TABLE public.reports
  DROP CONSTRAINT IF EXISTS reports_category_check;

ALTER TABLE public.reports
  ADD CONSTRAINT reports_category_check CHECK (
    category IN (
      'Kerusakan Infrastruktur',
      'Kualitas Pembangunan',
      'Keterlambatan Pembangunan',
      'Keselamatan dan Keamanan',
      'Dampak Lingkungan',
      'Gangguan Aktivitas Masyarakat',
      'Lainnya'
    )
  );

-- =========================================================
-- 3. TABEL BERITA (PUBLIC.NEWS)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Infrastruktur' CHECK (category IN ('Infrastruktur', 'Konstruksi', 'Transportasi', 'Fasilitas Publik')),
  region TEXT NOT NULL DEFAULT 'Denpasar' CHECK (region IN ('Denpasar', 'Badung', 'Gianyar', 'Tabanan', 'Buleleng', 'Jembrana', 'Bangli', 'Klungkung', 'Karangasem')),
  image_url TEXT NOT NULL DEFAULT '/assets/images/hero-bali-infra.jpg',
  image_caption TEXT NOT NULL DEFAULT 'Dokumentasi pembangunan infrastruktur Provinsi Bali.',
  author_name TEXT NOT NULL DEFAULT 'Redaksi SOROT Bali',
  source_url TEXT NOT NULL DEFAULT 'https://sorot.bali.go.id',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  agency_id UUID REFERENCES public.agencies(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_published_at ON public.news (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category ON public.news (category);
CREATE INDEX IF NOT EXISTS idx_news_region ON public.news (region);
CREATE INDEX IF NOT EXISTS idx_news_is_published ON public.news (is_published);

DROP TRIGGER IF EXISTS trg_news_set_updated_at ON public.news;
CREATE TRIGGER trg_news_set_updated_at
  BEFORE UPDATE ON public.news
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS news_public_select_published ON public.news;
CREATE POLICY news_public_select_published
  ON public.news FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS news_admin_all ON public.news;
CREATE POLICY news_admin_all
  ON public.news FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS news_government_manage_own ON public.news;
CREATE POLICY news_government_manage_own
  ON public.news FOR ALL
  TO authenticated
  USING (public.is_verified_agency_staff() AND agency_id = public.get_my_agency_id())
  WITH CHECK (public.is_verified_agency_staff() AND agency_id = public.get_my_agency_id());

-- Seed berita awal Bali (idempoten)
INSERT INTO public.news (slug, title, excerpt, content, category, region, image_url, image_caption, author_name, source_url, is_featured, is_published, published_at)
VALUES
  (
    'percepatan-normalisasi-drainase-denpasar-2026',
    'Percepatan Normalisasi Drainase Primer Kota Denpasar Masuki Tahap Akhir',
    'Pekerjaan box culvert dan saluran primer di koridor Gatot Subroto Timur ditargetkan rampung sebelum puncak musim hujan.',
    'Pemerintah Provinsi Bali bersama Dinas PUPR terus mempercepat penyelesaian saluran drainase primer di kawasan Denpasar Timur. Progres fisik telah mencapai lebih dari 75% dengan pengawasan ketat terhadap kualitas beton pracetak serta kelancaran arus lalu lintas warga.',
    'Infrastruktur',
    'Denpasar',
    '/assets/images/project-drainage-bali.jpg',
    'Pemasangan box culvert saluran drainase primer di Denpasar.',
    'Redaksi SOROT Bali',
    'https://sorot.bali.go.id/news/percepatan-normalisasi-drainase-denpasar-2026',
    TRUE,
    TRUE,
    NOW() - INTERVAL '3 days'
  )
ON CONFLICT (slug) DO NOTHING;
