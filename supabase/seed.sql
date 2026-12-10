-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Full-Scale Idempotent Seed: Auth Users, Profiles, 36 Regions, 6 Categories,
-- 7 Agencies, 18 Projects, 42 Updates, 26 Project Media, 16 Reports,
-- 16 Report Media, 36 Report Histories, 18 Feedbacks, 20 Activity Logs & Settings
-- Safe to re-run via `supabase db reset` or Supabase SQL Editor.
-- ============================================================================

SET search_path = public, extensions;

-- Helper temporary function to build balanced 5-category budget_data JSONB
CREATE OR REPLACE FUNCTION pg_temp.sorot_build_budget_data(
  p_code TEXT,
  p_name TEXT,
  p_contractor TEXT,
  p_ceiling NUMERIC,
  p_realization NUMERIC,
  p_start DATE,
  p_updated DATE,
  p_has_revision BOOLEAN DEFAULT FALSE,
  p_prev_ceiling NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
  a1 NUMERIC := ROUND(p_ceiling * 0.48);
  a2 NUMERIC := ROUND(p_ceiling * 0.22);
  a3 NUMERIC := ROUND(p_ceiling * 0.16);
  a4 NUMERIC := ROUND(p_ceiling * 0.09);
  a5 NUMERIC := p_ceiling - (ROUND(p_ceiling * 0.48) + ROUND(p_ceiling * 0.22) + ROUND(p_ceiling * 0.16) + ROUND(p_ceiling * 0.09));
  r1 NUMERIC := ROUND(p_realization * 0.48);
  r2 NUMERIC := ROUND(p_realization * 0.22);
  r3 NUMERIC := ROUND(p_realization * 0.16);
  r4 NUMERIC := ROUND(p_realization * 0.09);
  r5 NUMERIC := p_realization - (ROUND(p_realization * 0.48) + ROUND(p_realization * 0.22) + ROUND(p_realization * 0.16) + ROUND(p_realization * 0.09));
  e1 NUMERIC := ROUND(p_realization * 0.35);
  e2 NUMERIC := ROUND(p_realization * 0.40);
  e3 NUMERIC := p_realization - (ROUND(p_realization * 0.35) + ROUND(p_realization * 0.40));
  v_expenditures JSONB;
  v_revisions JSONB;
BEGIN
  IF p_realization > 0 THEN
    v_expenditures := jsonb_build_array(
      jsonb_build_object(
        'id', lower(p_code) || '-exp-1',
        'title', 'Pencairan Uang Muka & Mobilisasi Awal',
        'date', p_start::TEXT,
        'amount', e1,
        'categoryId', 'cat-main',
        'categoryName', 'Pekerjaan Konstruksi & Material Utama',
        'description', 'Pembayaran uang muka kontrak dan pengadaan material konstruksi tahap awal.',
        'vendor', p_contractor,
        'documentTitle', 'SP2D Uang Muka ' || p_code,
        'documentType', 'SP2D / BAPP'
      ),
      jsonb_build_object(
        'id', lower(p_code) || '-exp-2',
        'title', 'Pembayaran Termin I Pekerjaan Lapangan',
        'date', (p_start + INTERVAL '90 days')::DATE::TEXT,
        'amount', e2,
        'categoryId', 'cat-labor',
        'categoryName', 'Tenaga Kerja & Pelaksanaan Lapangan',
        'description', 'Pencairan termin pertama berdasarkan Berita Acara Pemeriksaan Pekerjaan (BAPP).',
        'vendor', p_contractor,
        'documentTitle', 'BAPP Termin I ' || p_code,
        'documentType', 'BAPP'
      ),
      jsonb_build_object(
        'id', lower(p_code) || '-exp-3',
        'title', 'Realisasi Termin Lanjutan & Operasional',
        'date', p_updated::TEXT,
        'amount', e3,
        'categoryId', 'cat-equip',
        'categoryName', 'Peralatan & Operasional',
        'description', 'Pencairan lanjutan operasional alat berat dan penyelesaian segmen utama.',
        'vendor', p_contractor,
        'documentTitle', 'Laporan Realisasi ' || p_code,
        'documentType', 'Laporan Realisasi'
      )
    );
  ELSE
    v_expenditures := '[]'::JSONB;
  END IF;

  IF p_has_revision THEN
    v_revisions := jsonb_build_array(
      jsonb_build_object(
        'id', lower(p_code) || '-rev-1',
        'revisionDate', p_updated::TEXT,
        'previousCeiling', COALESCE(p_prev_ceiling, ROUND(p_ceiling * 0.92)),
        'revisedCeiling', p_ceiling,
        'reason', 'Penyesuaian volume pekerjaan struktur dan relokasi utilitas lapangan sesuai evaluasi teknis PPK.',
        'documentTitle', 'Adendum Anggaran ' || p_code
      )
    );
  ELSE
    v_revisions := '[]'::JSONB;
  END IF;

  RETURN jsonb_build_object(
    'categories', jsonb_build_array(
      jsonb_build_object('id', 'cat-main', 'name', 'Pekerjaan Konstruksi & Material Utama', 'allocated', a1, 'realized', r1),
      jsonb_build_object('id', 'cat-labor', 'name', 'Tenaga Kerja & Pelaksanaan Lapangan', 'allocated', a2, 'realized', r2),
      jsonb_build_object('id', 'cat-equip', 'name', 'Peralatan & Operasional', 'allocated', a3, 'realized', r3),
      jsonb_build_object('id', 'cat-support', 'name', 'Infrastruktur Pendukung & Utilitas', 'allocated', a4, 'realized', r4),
      jsonb_build_object('id', 'cat-admin', 'name', 'Pengawasan Teknis & Administrasi', 'allocated', a5, 'realized', r5)
    ),
    'expenditures', v_expenditures,
    'documents', jsonb_build_array(
      jsonb_build_object(
        'id', lower(p_code) || '-bdoc-1',
        'title', 'Dokumen Pelaksanaan Anggaran (DPA) ' || p_name,
        'docType', 'DPA',
        'format', 'PDF',
        'sizeLabel', '1,8 MB',
        'publishedAt', p_start::TEXT,
        'summary', 'Dokumen pengesahan pagu anggaran resmi berdasarkan DPA APBD Provinsi Bali.'
      ),
      jsonb_build_object(
        'id', lower(p_code) || '-bdoc-2',
        'title', 'Laporan Realisasi Serapan Anggaran — ' || p_code,
        'docType', 'Laporan Realisasi',
        'format', 'PDF',
        'sizeLabel', '1,1 MB',
        'publishedAt', p_updated::TEXT,
        'summary', 'Rekapitulasi serapan termin dan perbandingan terhadap pagu kontrak berjalan.'
      )
    ),
    'revisions', v_revisions
  );
END;
$$;

-- ============================================================================
-- 1. Regions: Provinsi Bali (1) + 9 Kabupaten/Kota + 26 Kecamatan = 36 Rows
-- ============================================================================
INSERT INTO public.regions (id, name, code, type, parent_id) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Provinsi Bali', '51', 'province', NULL),

  ('10000000-0000-0000-0000-000000000011', 'Kabupaten Jembrana', '51.01', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000012', 'Kabupaten Tabanan', '51.02', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000013', 'Kabupaten Badung', '51.03', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000014', 'Kabupaten Gianyar', '51.04', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000015', 'Kabupaten Klungkung', '51.05', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000016', 'Kabupaten Bangli', '51.06', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000017', 'Kabupaten Karangasem', '51.07', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000018', 'Kabupaten Buleleng', '51.08', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000019', 'Kota Denpasar', '51.71', 'city', '10000000-0000-0000-0000-000000000001'),

  -- 26 Kecamatan across all 9 Kab/Kota Bali
  ('10000000-0000-0000-0000-000000000101', 'Kecamatan Negara', '51.01.01', 'district', '10000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000111', 'Kecamatan Mendoyo', '51.01.02', 'district', '10000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000112', 'Kecamatan Melaya', '51.01.04', 'district', '10000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000102', 'Kecamatan Selemadeg', '51.02.01', 'district', '10000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000113', 'Kecamatan Tabanan', '51.02.05', 'district', '10000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000114', 'Kecamatan Baturiti', '51.02.08', 'district', '10000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000103', 'Kecamatan Kuta', '51.03.01', 'district', '10000000-0000-0000-0000-000000000013'),
  ('10000000-0000-0000-0000-000000000115', 'Kecamatan Kuta Utara', '51.03.06', 'district', '10000000-0000-0000-0000-000000000013'),
  ('10000000-0000-0000-0000-000000000116', 'Kecamatan Mengwi', '51.03.02', 'district', '10000000-0000-0000-0000-000000000013'),
  ('10000000-0000-0000-0000-000000000117', 'Kecamatan Kuta Selatan', '51.03.05', 'district', '10000000-0000-0000-0000-000000000013'),
  ('10000000-0000-0000-0000-000000000104', 'Kecamatan Ubud', '51.04.05', 'district', '10000000-0000-0000-0000-000000000014'),
  ('10000000-0000-0000-0000-000000000118', 'Kecamatan Gianyar', '51.04.03', 'district', '10000000-0000-0000-0000-000000000014'),
  ('10000000-0000-0000-0000-000000000119', 'Kecamatan Sukawati', '51.04.01', 'district', '10000000-0000-0000-0000-000000000014'),
  ('10000000-0000-0000-0000-000000000105', 'Kecamatan Nusa Penida', '51.05.01', 'district', '10000000-0000-0000-0000-000000000015'),
  ('10000000-0000-0000-0000-000000000120', 'Kecamatan Klungkung', '51.05.03', 'district', '10000000-0000-0000-0000-000000000015'),
  ('10000000-0000-0000-0000-000000000121', 'Kecamatan Dawan', '51.05.04', 'district', '10000000-0000-0000-0000-000000000015'),
  ('10000000-0000-0000-0000-000000000106', 'Kecamatan Kintamani', '51.06.04', 'district', '10000000-0000-0000-0000-000000000016'),
  ('10000000-0000-0000-0000-000000000122', 'Kecamatan Bangli', '51.06.02', 'district', '10000000-0000-0000-0000-000000000016'),
  ('10000000-0000-0000-0000-000000000107', 'Kecamatan Karangasem', '51.07.04', 'district', '10000000-0000-0000-0000-000000000017'),
  ('10000000-0000-0000-0000-000000000123', 'Kecamatan Abang', '51.07.05', 'district', '10000000-0000-0000-0000-000000000017'),
  ('10000000-0000-0000-0000-000000000124', 'Kecamatan Manggis', '51.07.03', 'district', '10000000-0000-0000-0000-000000000017'),
  ('10000000-0000-0000-0000-000000000108', 'Kecamatan Sawan', '51.08.07', 'district', '10000000-0000-0000-0000-000000000018'),
  ('10000000-0000-0000-0000-000000000125', 'Kecamatan Buleleng', '51.08.06', 'district', '10000000-0000-0000-0000-000000000018'),
  ('10000000-0000-0000-0000-000000000126', 'Kecamatan Seririt', '51.08.02', 'district', '10000000-0000-0000-0000-000000000018'),
  ('10000000-0000-0000-0000-000000000109', 'Kecamatan Denpasar Barat', '51.71.03', 'district', '10000000-0000-0000-0000-000000000019'),
  ('10000000-0000-0000-0000-000000000127', 'Kecamatan Denpasar Selatan', '51.71.01', 'district', '10000000-0000-0000-0000-000000000019')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 2. Project Categories (6 Categories)
-- ============================================================================
INSERT INTO public.project_categories (id, name, description) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Jalan & Jembatan', 'Pembangunan, pelebaran, preservasi ruas jalan, dan rehabilitasi jembatan penghubung daerah.'),
  ('20000000-0000-0000-0000-000000000002', 'Drainase', 'Normalisasi saluran perkotaan, gorong-gorong, dan infrastruktur pengendalian banjir.'),
  ('20000000-0000-0000-0000-000000000003', 'Fasilitas Umum', 'Pedestrian ramah disabilitas, taman publik, pelabuhan rakyat, dan ruang terbuka masyarakat.'),
  ('20000000-0000-0000-0000-000000000004', 'Pendidikan & Kesehatan', 'Renovasi ruang kelas sekolah negeri, puskesmas pembantu, dan fasilitas layanan kesehatan.'),
  ('20000000-0000-0000-0000-000000000005', 'Air Bersih & Sanitasi', 'Jaringan perpipaan SPAM pedesaan, reservoir air baku, dan pengelolaan sanitasi komunal.'),
  ('20000000-0000-0000-0000-000000000006', 'Irigasi & Sumber Daya Air', 'Pembangunan embung, jaringan irigasi subak, dan penguatan tebing sungai.')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- 3. Agencies (5 Verified + 2 Pending = 7 Agencies)
-- ============================================================================
INSERT INTO public.agencies (
  id, name, short_name, email, status, verification_document,
  officer_name, officer_title, address, phone, verified_at
) VALUES
  (
    '30000000-0000-0000-0000-000000000001',
    'Dinas PUPR Provinsi Bali',
    'Dinas PUPR Bali',
    'instansi.demo@sorot.id',
    'verified',
    'agency-docs/sk-pupr-provinsi-bali-2026.pdf',
    'Ir. I Wayan Sudarma, M.T.',
    'Pejabat Pembuat Komitmen (PPK) Infrastruktur',
    'Jl. Beliton No. 2, Dauh Puri Kangin, Kota Denpasar, Bali 80112',
    '(0361) 222-883',
    '2026-01-12T08:00:00Z'
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    'Dinas PUPR Kabupaten Badung',
    'Dinas PUPR Badung',
    'pupr@badungkab.go.id',
    'verified',
    'agency-docs/sk-pupr-badung-2026.pdf',
    'I Made Sujana, S.T., M.T.',
    'Kepala Bidang Bina Marga',
    'Pusat Pemerintahan Mangupraja Mandala, Mengwi, Kabupaten Badung',
    '(0361) 900-9333',
    '2026-01-14T08:00:00Z'
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    'Dinas PUPR Perkim Kabupaten Bangli',
    'Dinas PUPR Bangli',
    'pupr@banglikab.go.id',
    'verified',
    'agency-docs/sk-pupr-bangli-2026.pdf',
    'I Ketut Budiarta, S.T.',
    'PPK Jalan & Jembatan Wilayah Bangli',
    'Jl. Brigjen Ngurah Rai No. 32, Kabupaten Bangli',
    '(0366) 910-44',
    '2026-01-15T08:00:00Z'
  ),
  (
    '30000000-0000-0000-0000-000000000004',
    'Dinas PUTR Kabupaten Buleleng',
    'Dinas PUTR Buleleng',
    'putr@bulelengkab.go.id',
    'verified',
    'agency-docs/sk-putr-buleleng-2026.pdf',
    'Ir. Putu Adiptha Ekaputra',
    'Kepala Bidang Pengairan & Jembatan',
    'Jl. Ngurah Rai No. 72, Singaraja, Kabupaten Buleleng',
    '(0362) 215-61',
    '2026-01-16T08:00:00Z'
  ),
  (
    '30000000-0000-0000-0000-000000000005',
    'Dinas Kesehatan Kabupaten Gianyar',
    'Dinkes Gianyar',
    'dinkes@gianyarkab.go.id',
    'verified',
    'agency-docs/sk-dinkes-gianyar-2026.pdf',
    'dr. Ni Luh Gede Aryani, M.Kes.',
    'PPK Sarana Prasarana Kesehatan',
    'Jl. Ciung Wanara No. 2, Kabupaten Gianyar',
    '(0361) 943-049',
    '2026-01-18T08:00:00Z'
  ),
  (
    '30000000-0000-0000-0000-000000000006',
    'Dinas Perhubungan Kabupaten Klungkung',
    'Dishub Klungkung',
    'dishub@klungkungkab.go.id',
    'pending',
    'agency-docs/permohonan-dishub-klungkung-2026.pdf',
    'I Nyoman Sutama, S.Sos.',
    'Kepala Bidang Prasarana Pelabuhan',
    'Jl. Untung Surapati No. 2, Semarapura, Kabupaten Klungkung',
    '(0366) 211-94',
    NULL
  ),
  (
    '30000000-0000-0000-0000-000000000007',
    'Dinas PUPR Kabupaten Karangasem',
    'Dinas PUPR Karangasem',
    'pupr@karangasemkab.go.id',
    'pending',
    'agency-docs/permohonan-pupr-karangasem-2026.pdf',
    'I Gede Agus Mahendra, S.T.',
    'PPK Infrastruktur Wilayah Timur',
    'Jl. Nenas Kecicang, Amlapura, Kabupaten Karangasem',
    '(0363) 212-10',
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  email = EXCLUDED.email,
  status = EXCLUDED.status,
  officer_name = EXCLUDED.officer_name,
  officer_title = EXCLUDED.officer_title,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  verified_at = EXCLUDED.verified_at;

-- ============================================================================
-- 4. Auth Users, Identities & Profiles (12 Deterministic Accounts)
-- ============================================================================
DO $$
DECLARE
  u RECORD;
  v_encrypted_pw TEXT;
BEGIN
  FOR u IN
    SELECT * FROM (VALUES
      ('50000000-0000-0000-0000-000000000001'::UUID, 'instansi.demo@sorot.id', 'DemoInstansi2026!', 'Ir. I Wayan Sudarma, M.T.', 'government'::public.user_role, '30000000-0000-0000-0000-000000000001'::UUID),
      ('50000000-0000-0000-0000-000000000002'::UUID, 'pupr.badung.demo@sorot.id', 'DemoInstansi2026!', 'I Made Sujana, S.T., M.T.', 'government'::public.user_role, '30000000-0000-0000-0000-000000000002'::UUID),
      ('50000000-0000-0000-0000-000000000003'::UUID, 'putr.buleleng.demo@sorot.id', 'DemoInstansi2026!', 'Ir. Putu Adiptha Ekaputra', 'government'::public.user_role, '30000000-0000-0000-0000-000000000004'::UUID),
      ('50000000-0000-0000-0000-000000000004'::UUID, 'admin.demo@sorot.id', 'DemoAdmin2026!', 'Administrator SOROT Bali', 'admin'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000005'::UUID, 'warga.demo@sorot.id', 'DemoUser2026!', 'Ni Luh Putu Sari', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000006'::UUID, 'gede.arya@warga.bali.id', 'DemoUser2026!', 'I Gede Arya Wijaya', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000007'::UUID, 'made.pratama@warga.bali.id', 'DemoUser2026!', 'I Made Pratama', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000008'::UUID, 'ketut.suciati@warga.bali.id', 'DemoUser2026!', 'Ni Ketut Suciati', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000009'::UUID, 'nyoman.darmawan@warga.bali.id', 'DemoUser2026!', 'I Nyoman Darmawan', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000010'::UUID, 'komang.dewi@warga.bali.id', 'DemoUser2026!', 'Ni Komang Dewi', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000011'::UUID, 'putu.mahendra@warga.bali.id', 'DemoUser2026!', 'I Putu Mahendra', 'citizen'::public.user_role, NULL::UUID),
      ('50000000-0000-0000-0000-000000000012'::UUID, 'wayan.sudiarta@warga.bali.id', 'DemoUser2026!', 'I Wayan Sudiarta', 'citizen'::public.user_role, NULL::UUID)
    ) AS t(id, email, raw_password, full_name, role, agency_id)
  LOOP
    v_encrypted_pw := crypt(u.raw_password, gen_salt('bf'));

    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = u.id OR email = u.email) THEN
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        u.id,
        'authenticated',
        'authenticated',
        u.email,
        v_encrypted_pw,
        NOW(),
        jsonb_build_object('provider', 'email', 'providers', ARRAY['email']),
        jsonb_build_object('full_name', u.full_name),
        NOW(),
        NOW(),
        '', '', '', ''
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM auth.identities WHERE user_id = u.id AND provider = 'email'
    ) AND EXISTS (SELECT 1 FROM auth.users WHERE id = u.id) THEN
      INSERT INTO auth.identities (
        id, user_id, identity_data, provider, provider_id,
        last_sign_in_at, created_at, updated_at
      ) VALUES (
        gen_random_uuid(),
        u.id,
        jsonb_build_object('sub', u.id::TEXT, 'email', u.email),
        'email',
        u.id::TEXT,
        NOW(),
        NOW(),
        NOW()
      );
    END IF;

    IF EXISTS (SELECT 1 FROM auth.users WHERE id = u.id) THEN
      INSERT INTO public.profiles (id, full_name, email, role, status, agency_id)
      VALUES (u.id, u.full_name, u.email, u.role, 'active', u.agency_id)
      ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        role = EXCLUDED.role,
        status = 'active',
        agency_id = EXCLUDED.agency_id;
    END IF;
  END LOOP;
END;
$$;

-- ============================================================================
-- 5. Projects (18 Rich Bali Projects: 12 on Dinas PUPR Provinsi Bali + 6 Other Agencies)
-- Statuses: 6 ongoing, 4 delayed/anomalous, 4 completed, 4 planned
-- Inserted with progress = 0 first so historical project_updates satisfy US-GOV-04 trigger
-- ============================================================================
INSERT INTO public.projects (
  id, code, name, category_id, region_id, agency_id,
  budget_ceiling, realization, progress, status,
  contractor, start_date, end_date, latitude, longitude,
  funding_source, description, is_planned, image_url,
  scope_of_work, stakeholders, contract_info, location_detail,
  supporting_documents, budget_data
) VALUES
  -- [1] PUPR Bali — DELAYED #1 (Behind Schedule + Budget-Progress Mismatch) — Kota Denpasar
  (
    '40000000-0000-0000-0000-000000000001', 'BLI-DPS-2026-004',
    'Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol',
    '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000019', '30000000-0000-0000-0000-000000000001',
    12400000000, 8928000000, 0, 'delayed',
    'PT Bali Karya Infrastruktur', '2026-03-01', '2027-01-31', -8.6785, 115.1965,
    'APBD Provinsi Bali 2026',
    'Normalisasi dan peningkatan kapasitas saluran drainase utama sepanjang 2,4 km pada koridor Jl. Imam Bonjol untuk mengurangi genangan musiman.',
    FALSE, '/assets/images/project-drainage-bali.jpg',
    '["Pembongkaran box culvert lama dan pembersihan sedimentasi 2,4 km","Pemasangan precast U-ditch bertulang kapasitas debit puncak","Pembuatan 18 bak kontrol dan grill penyaring sampah","Pengembalian trotoar dan bahu jalan pasca konstruksi"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Bali Karya Infrastruktur"},{"role":"Konsultan Pengawas","name":"PT Cipta Engineering Bali"}]'::JSONB,
    '{"contractNumber":"600.2/KTR-PUPR/DPS/2026/004","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":12400000000,"startDate":"2026-03-01","endDate":"2027-01-31"}'::JSONB,
    '{"addressOrArea":"Jl. Imam Bonjol KM 1,5 s.d. Simpang Teuku Umar","administrativeArea":"Kota Denpasar","corridorOrSegment":"Segmen Utara — Selatan (2,4 km)"}'::JSONB,
    '[{"id":"doc-dps-1","title":"Proposal Teknis & KAK Drainase Jl. Imam Bonjol","docType":"Proposal Proyek","fileName":"proposal-kak-drainase-imam-bonjol.pdf","fileSizeLabel":"2,4 MB","publishedAt":"2026-02-18","summary":"Usulan teknis penanganan genangan koridor Jl. Imam Bonjol."},{"id":"doc-dps-2","title":"Ringkasan Kontrak & Kurva-S","docType":"Dokumen Kontrak","fileName":"kontrak-bli-dps-2026-004.pdf","fileSizeLabel":"1,3 MB","publishedAt":"2026-03-01","summary":"Nilai kontrak, jadwal pelaksanaan, dan spesifikasi mutu beton."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-DPS-2026-004','Perbaikan Drainase Jl. Imam Bonjol','PT Bali Karya Infrastruktur',12400000000,8928000000,'2026-03-01','2026-11-28',FALSE,NULL)
  ),
  -- [2] PUPR Bali — DELAYED #2 (Budget Overrun + Past Deadline) — Kabupaten Buleleng
  (
    '40000000-0000-0000-0000-000000000003', 'BLI-BLL-2026-019',
    'Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan',
    '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000018', '30000000-0000-0000-0000-000000000001',
    9800000000, 10290000000, 0, 'delayed',
    'CV Singaraja Bangun Persada', '2026-01-20', '2026-11-15', -8.0894, 115.1342,
    'APBD Provinsi Bali 2026',
    'Penggantian struktur gelagar jembatan baja komposit dan penguatan abutment sungai untuk memperlancar arus logistik Bali Utara.',
    FALSE, '/assets/images/project-road-bali.jpg',
    '["Penguatan fondasi dan abutment sisi barat dan timur sungai","Pemasangan struktur gelagar baja komposit bentang 32 meter","Pengecoran lantai jembatan, oprit, dan pagar pengaman"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"CV Singaraja Bangun Persada"}]'::JSONB,
    '{"contractNumber":"630/KTR-PUPR/BLL/2026/019","procurementMethod":"Tender Cepat","contractValue":9800000000,"startDate":"2026-01-20","endDate":"2026-11-15"}'::JSONB,
    '{"addressOrArea":"Desa Sangsit, Kecamatan Sawan","administrativeArea":"Kabupaten Buleleng","corridorOrSegment":"Jembatan Sungai Sangsit (Bentang 32 m)"}'::JSONB,
    '[{"id":"doc-bll-1","title":"Proposal Rehabilitasi Struktur Jembatan Sangsit","docType":"Proposal Proyek","fileName":"proposal-jembatan-sangsit-2026.pdf","fileSizeLabel":"1,9 MB","publishedAt":"2026-01-10","summary":"Kajian beban lalu lintas dan usulan penggantian gelagar jembatan."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BLL-2026-019','Rehabilitasi Jembatan Sangsit','CV Singaraja Bangun Persada',9800000000,10290000000,'2026-01-20','2026-11-26',TRUE,9200000000)
  ),
  -- [3] PUPR Bali — DELAYED #3 (Behind Schedule Pure) — Kabupaten Bangli
  (
    '40000000-0000-0000-0000-000000000002', 'BLI-BGL-2026-011',
    'Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan',
    '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000016', '30000000-0000-0000-0000-000000000001',
    18750000000, 11250000000, 0, 'delayed',
    'PT Surya Mandiri Konstruksi', '2026-02-15', '2027-01-15', -8.2822, 115.3638,
    'DAK Fisik & APBD Provinsi Bali 2026',
    'Pelebaran bahu jalan, pengaspalan ulang hotmix, dan penguatan tebing pengaman sepanjang 4,1 km jalur wisata dan distribusi pertanian Kintamani.',
    FALSE, '/assets/images/project-road-bali.jpg',
    '["Pelebaran bahu jalan dan perkerasan agregat kelas A 4,1 km","Penguatan dinding penahan tanah pada 6 titik lereng rawan longsor","Pelapisan ulang aspal hotmix AC-WC dan marka reflektif"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Surya Mandiri Konstruksi"},{"role":"Konsultan Pengawas","name":"CV Nusa Teknik Konsultan"}]'::JSONB,
    '{"contractNumber":"620/KTR-PUPR/BGL/2026/011","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":18750000000,"startDate":"2026-02-15","endDate":"2027-01-15"}'::JSONB,
    '{"addressOrArea":"Jalan Raya Kintamani — Penelokan","administrativeArea":"Kabupaten Bangli","corridorOrSegment":"STA 0+000 s.d. STA 4+100"}'::JSONB,
    '[{"id":"doc-bgl-1","title":"Proposal Peningkatan Jalan & Kajian Geoteknik Kintamani","docType":"Proposal Proyek","fileName":"proposal-jalan-kintamani-2026.pdf","fileSizeLabel":"3,1 MB","publishedAt":"2026-02-01","summary":"Kajian stabilitas lereng dan peningkatan jalan wisata Penelokan."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BGL-2026-011','Peningkatan Jalan Kintamani — Penelokan','PT Surya Mandiri Konstruksi',18750000000,11250000000,'2026-02-15','2026-11-27',FALSE,NULL)
  ),
  -- [4] PUPR Bali — ONGOING #1 — Kabupaten Badung
  (
    '40000000-0000-0000-0000-000000000004', 'BLI-BDG-2026-014',
    'Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta',
    '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000013', '30000000-0000-0000-0000-000000000001',
    24500000000, 17885000000, 0, 'ongoing',
    'PT Dewata Nusa Karya', '2026-04-01', '2027-02-28', -8.6913, 115.1682,
    'APBD Provinsi Bali 2026',
    'Pembangunan jalur pejalan kaki ramah disabilitas, ducting utilitas bawah tanah, serta penerangan jalan hemat energi.',
    FALSE, '/assets/images/hero-bali-infra.jpg',
    '["Pembangunan ducting utilitas bawah tanah 3,2 km","Pemasangan perkerasan batu paras dan ubin pemandu disabilitas","Pemasangan 110 titik lampu PJU LED pintar dan penataan lanskap"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Dewata Nusa Karya"}]'::JSONB,
    '{"contractNumber":"640/KTR-PUPR/BDG/2026/014","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":24500000000,"startDate":"2026-04-01","endDate":"2027-02-28"}'::JSONB,
    '{"addressOrArea":"Jl. Raya Seminyak — Jl. Legian, Kuta","administrativeArea":"Kabupaten Badung","corridorOrSegment":"Koridor Pariwisata Seminyak — Kuta (3,2 km)"}'::JSONB,
    '[{"id":"doc-bdg-1","title":"Proposal Penataan Pedestrian & Utilitas Seminyak","docType":"Proposal Proyek","fileName":"proposal-pedestrian-seminyak-2026.pdf","fileSizeLabel":"4,2 MB","publishedAt":"2026-03-15","summary":"Perencanaan arsitektur pedestrian ramah disabilitas."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BDG-2026-014','Penataan Pedestrian Seminyak — Kuta','PT Dewata Nusa Karya',24500000000,17885000000,'2026-04-01','2026-11-29',FALSE,NULL)
  ),
  -- [5] PUPR Bali — ONGOING #2 — Kabupaten Klungkung
  (
    '40000000-0000-0000-0000-000000000005', 'BLI-KLK-2026-007',
    'Penguatan Akses Pelabuhan Rakyat & Dermaga Sampalan Nusa Penida',
    '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000015', '30000000-0000-0000-0000-000000000001',
    21600000000, 14904000000, 0, 'ongoing',
    'PT Samudra Bali Konstruksi', '2026-05-01', '2027-03-31', -8.6745, 115.5594,
    'APBN & APBD Provinsi Bali 2026',
    'Penataan ruang tunggu penumpang, perkuatan dermaga sandar kapal cepat, serta pelebaran akses parkir logistik Pelabuhan Sampalan.',
    FALSE, '/assets/images/project-facility-bali.jpg',
    '["Perkuatan struktur dermaga apung dan fender pengaman","Pembangunan selasar ruang tunggu penumpang berkapasitas 450 orang","Penataan area parkir dan saluran drainase kawasan pelabuhan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Samudra Bali Konstruksi"}]'::JSONB,
    '{"contractNumber":"645/KTR-PUPR/KLK/2026/007","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":21600000000,"startDate":"2026-05-01","endDate":"2027-03-31"}'::JSONB,
    '{"addressOrArea":"Pelabuhan Sampalan, Kecamatan Nusa Penida","administrativeArea":"Kabupaten Klungkung","corridorOrSegment":"Zona Dermaga & Terminal Penumpang"}'::JSONB,
    '[{"id":"doc-klk-1","title":"Proposal Pengembangan Akses Dermaga Sampalan","docType":"Proposal Proyek","fileName":"proposal-dermaga-sampalan-2026.pdf","fileSizeLabel":"3,4 MB","publishedAt":"2026-04-12","summary":"Dokumen perencanaan kawasan dermaga segitiga emas Bali."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-KLK-2026-007','Penguatan Dermaga Sampalan','PT Samudra Bali Konstruksi',21600000000,14904000000,'2026-05-01','2026-12-01',FALSE,NULL)
  ),
  -- [6] PUPR Bali — ONGOING #3 — Kabupaten Karangasem
  (
    '40000000-0000-0000-0000-000000000006', 'BLI-KRA-2026-016',
    'Preservasi & Pengamanan Tebing Ruas Jalan Amlapura — Candidasa',
    '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000017', '30000000-0000-0000-0000-000000000001',
    15800000000, 9954000000, 0, 'ongoing',
    'PT Agung Timur Pratama', '2026-06-01', '2027-04-30', -8.4981, 115.5734,
    'DAK Fisik & APBD Provinsi Bali 2026',
    'Pelapisan ulang jalan provinsi dan pembangunan dinding penahan tebing serta guardrail pada koridor utama Amlapura menuju Candidasa.',
    FALSE, '/assets/images/project-road-bali.jpg',
    '["Penguatan tebing rawan longsor dengan bronjong beton sepanjang 650 m","Overlay aspal hotmix AC-BC dan AC-WC sepanjang 5,2 km","Pemasangan guardrail baja dan rambu peringatan tikungan tajam"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Agung Timur Pratama"}]'::JSONB,
    '{"contractNumber":"620/KTR-PUPR/KRA/2026/016","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":15800000000,"startDate":"2026-06-01","endDate":"2027-04-30"}'::JSONB,
    '{"addressOrArea":"Koridor Amlapura — Candidasa, Manggis","administrativeArea":"Kabupaten Karangasem","corridorOrSegment":"STA 2+100 s.d. STA 7+300"}'::JSONB,
    '[{"id":"doc-kra-1","title":"DED Preservasi Jalan & Tebing Amlapura — Candidasa","docType":"DED / Teknis","fileName":"ded-jalan-amlapura-candidasa.pdf","fileSizeLabel":"2,8 MB","publishedAt":"2026-05-18","summary":"Gambar teknis pengamanan tebing dan perkerasan jalan Bali Timur."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-KRA-2026-016','Preservasi Jalan Amlapura — Candidasa','PT Agung Timur Pratama',15800000000,9954000000,'2026-06-01','2026-12-02',FALSE,NULL)
  ),
  -- [7] PUPR Bali — ONGOING #4 — Kabupaten Gianyar
  (
    '40000000-0000-0000-0000-000000000007', 'BLI-GYR-2026-012',
    'Normalisasi Saluran Irigasi Subak & Pengendali Banjir Koridor Ubud',
    '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000014', '30000000-0000-0000-0000-000000000001',
    10900000000, 6213000000, 0, 'ongoing',
    'CV Gianyar Tirta Karya', '2026-06-15', '2027-04-15', -8.5069, 115.2625,
    'APBD Provinsi Bali 2026',
    'Rehabilitasi saluran primer subak dan pemasangan pintu air otomatis untuk menjaga pasokan irigasi pertanian serta mencegah luapan air di kawasan Ubud.',
    FALSE, '/assets/images/project-drainage-bali.jpg',
    '["Rehabilitasi lining beton saluran irigasi primer sepanjang 3,6 km","Pemasangan 8 unit pintu pengatur debit air subak","Pembangunan talud pengaman tebing sungai pada 4 titik rawan gerusan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"CV Gianyar Tirta Karya"}]'::JSONB,
    '{"contractNumber":"610/KTR-PUPR/GYR/2026/012","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":10900000000,"startDate":"2026-06-15","endDate":"2027-04-15"}'::JSONB,
    '{"addressOrArea":"Jaringan Subak Peliatan — Mas, Kecamatan Ubud","administrativeArea":"Kabupaten Gianyar","corridorOrSegment":"Saluran Primer Subak (3,6 km)"}'::JSONB,
    '[{"id":"doc-gyr-1","title":"Proposal Rehabilitasi Jaringan Irigasi Subak Ubud","docType":"Proposal Proyek","fileName":"proposal-subak-ubud-2026.pdf","fileSizeLabel":"2,1 MB","publishedAt":"2026-06-01","summary":"Usulan pelestarian jaringan irigasi subak kawasan Ubud."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-GYR-2026-012','Normalisasi Irigasi Subak Ubud','CV Gianyar Tirta Karya',10900000000,6213000000,'2026-06-15','2026-12-03',FALSE,NULL)
  ),
  -- [8] PUPR Bali — COMPLETED #1 — Kabupaten Tabanan
  (
    '40000000-0000-0000-0000-000000000008', 'BLI-TAB-2026-009',
    'Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg',
    '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000012', '30000000-0000-0000-0000-000000000001',
    8200000000, 8036000000, 0, 'completed',
    'CV Tirta Buana Bali', '2026-01-10', '2026-10-30', -8.5094, 115.0086,
    'APBD Provinsi Bali 2026',
    'Pemasangan jaringan distribusi air bersih sepanjang 11,2 km dan reservoir berkapasitas 300 m3 untuk 1.450 sambungan rumah.',
    FALSE, '/assets/images/project-drainage-bali.jpg',
    '["Pembangunan reservoir beton bertulang kapasitas 300 m3","Pemasangan pipa distribusi HDPE sepanjang 11,2 km","Uji tekanan hidrostatis dan aktivasi 1.450 sambungan rumah"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"CV Tirta Buana Bali"}]'::JSONB,
    '{"contractNumber":"690/KTR-PUPR/TAB/2026/009","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":8200000000,"startDate":"2026-01-10","endDate":"2026-10-30"}'::JSONB,
    '{"addressOrArea":"6 Desa Layanan SPAM Kecamatan Selemadeg","administrativeArea":"Kabupaten Tabanan","corridorOrSegment":"Jaringan Distribusi Utama 11,2 km"}'::JSONB,
    '[{"id":"doc-tbn-1","title":"Proposal & DED Jaringan SPAM Selemadeg","docType":"Proposal Proyek","fileName":"proposal-ded-spam-selemadeg.pdf","fileSizeLabel":"2,2 MB","publishedAt":"2026-01-05","summary":"Perencanaan jaringan air bersih pedesaan Kecamatan Selemadeg."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-TAB-2026-009','SPAM Pedesaan Selemadeg','CV Tirta Buana Bali',8200000000,8036000000,'2026-01-10','2026-10-28',FALSE,NULL)
  ),
  -- [9] PUPR Bali — COMPLETED #2 — Kota Denpasar
  (
    '40000000-0000-0000-0000-000000000009', 'BLI-DPS-2026-002',
    'Revitalisasi Trotoar & Jalur Sepeda Koridor Renon — Sanur',
    '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000019', '30000000-0000-0000-0000-000000000001',
    14200000000, 13916000000, 0, 'completed',
    'PT Graha Bali Mandiri', '2026-01-15', '2026-09-30', -8.6728, 115.2392,
    'APBD Provinsi Bali 2026',
    'Pembangunan jalur pedestrian teduh, lajur sepeda terpisah, serta penambahan 140 pohon peneduh dari kawasan Renon hingga Pantai Sanur.',
    FALSE, '/assets/images/hero-bali-infra.jpg',
    '["Perkerasan trotoar ramah disabilitas sepanjang 3,8 km","Pembuatan jalur sepeda terproteksi dan marka keselamatan","Pemasangan bangku taman, penerangan PJU, dan vegetasi peneduh"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Graha Bali Mandiri"}]'::JSONB,
    '{"contractNumber":"640/KTR-PUPR/DPS/2026/002","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":14200000000,"startDate":"2026-01-15","endDate":"2026-09-30"}'::JSONB,
    '{"addressOrArea":"Jl. Raya Puputan Renon — Jl. Hang Tuah Sanur","administrativeArea":"Kota Denpasar","corridorOrSegment":"Koridor Renon — Sanur (3,8 km)"}'::JSONB,
    '[{"id":"doc-dps2-1","title":"Dokumen Serah Terima & As-Built Drawing Koridor Renon","docType":"Dokumen Kontrak","fileName":"as-built-renon-sanur-2026.pdf","fileSizeLabel":"3,0 MB","publishedAt":"2026-09-28","summary":"Dokumentasi hasil akhir revitalisasi pedestrian dan jalur sepeda."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-DPS-2026-002','Revitalisasi Trotoar Renon — Sanur','PT Graha Bali Mandiri',14200000000,13916000000,'2026-01-15','2026-09-28',FALSE,NULL)
  ),
  -- [10] PUPR Bali — COMPLETED #3 — Kabupaten Jembrana
  (
    '40000000-0000-0000-0000-000000000010', 'BLI-JMB-2026-005',
    'Penguatan Pengaman Pantai & Tanggul Abrasi Pesisir Pengambengan',
    '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000011', '30000000-0000-0000-0000-000000000001',
    13600000000, 13396000000, 0, 'completed',
    'PT Barat Nusantara Konstruksi', '2026-01-12', '2026-10-15', -8.3956, 114.5812,
    'APBN & APBD Provinsi Bali 2026',
    'Pembangunan revetment batu armor dan tanggul penahan gelombang sepanjang 1,6 km untuk melindungi pemukiman nelayan Pengambengan dari abrasi.',
    FALSE, '/assets/images/project-drainage-bali.jpg',
    '["Pemasangan geotextile filter dan inti batu kosong 1,6 km","Pemasangan batu armor pengaman gelombang tinggi","Pembuatan jalan inspeksi pesisir untuk akses nelayan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."},{"role":"Kontraktor Pelaksana","name":"PT Barat Nusantara Konstruksi"}]'::JSONB,
    '{"contractNumber":"615/KTR-PUPR/JMB/2026/005","procurementMethod":"Tender Terbuka (LPSE Provinsi Bali)","contractValue":13600000000,"startDate":"2026-01-12","endDate":"2026-10-15"}'::JSONB,
    '{"addressOrArea":"Pesisir Desa Pengambengan, Kecamatan Negara","administrativeArea":"Kabupaten Jembrana","corridorOrSegment":"Garis Pantai Pengambengan (1,6 km)"}'::JSONB,
    '[{"id":"doc-jmb5-1","title":"Proposal Pengamanan Abrasi Pantai Pengambengan","docType":"Proposal Proyek","fileName":"proposal-abrasi-pengambengan.pdf","fileSizeLabel":"2,5 MB","publishedAt":"2026-01-08","summary":"Kajian abrasi dan perlindungan kawasan pelabuhan perikanan."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-JMB-2026-005','Pengaman Abrasi Pantai Pengambengan','PT Barat Nusantara Konstruksi',13600000000,13396000000,'2026-01-12','2026-10-14',FALSE,NULL)
  ),
  -- [11] PUPR Bali — PLANNED #1 — Kabupaten Jembrana
  (
    '40000000-0000-0000-0000-000000000011', 'BLI-JMB-2027-022',
    'Pembangunan Embung & Saluran Irigasi Sekunder Negara',
    '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000011', '30000000-0000-0000-0000-000000000001',
    11100000000, 0, 0, 'planned',
    'Dalam Proses Tender', '2027-02-01', '2027-11-30', -8.3568, 114.6336,
    'APBD Provinsi Bali 2027',
    'Pembangunan embung penampung air baku pertanian berkapasitas 45.000 m3 dan peningkatan saluran irigasi sekunder guna mendukung ketahanan pangan Bali Barat.',
    TRUE, '/assets/images/project-drainage-bali.jpg',
    '["Konstruksi kolam embung tampungan 45.000 m3 beserta spillway","Rehabilitasi saluran irigasi sekunder sepanjang 3,8 km","Pembangunan rumah jaga dan sistem pemantau tinggi muka air"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."}]'::JSONB,
    '{"procurementMethod":"Persiapan Tender LPSE 2027","contractValue":11100000000,"startDate":"2027-02-01","endDate":"2027-11-30"}'::JSONB,
    '{"addressOrArea":"Subak Pangkung, Kecamatan Negara","administrativeArea":"Kabupaten Jembrana","corridorOrSegment":"Kawasan Embung Negara"}'::JSONB,
    '[{"id":"doc-jmb22-1","title":"Proposal Studi Kelayakan Embung Irigasi Negara","docType":"Proposal Proyek","fileName":"proposal-fs-embung-negara-2027.pdf","fileSizeLabel":"2,9 MB","publishedAt":"2026-11-15","summary":"Kajian kebutuhan air baku pertanian dan manfaat layanan irigasi Bali Barat."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-JMB-2027-022','Embung & Irigasi Negara','Dalam Proses Tender',11100000000,0,'2027-02-01','2026-11-20',FALSE,NULL)
  ),
  -- [12] PUPR Bali — PLANNED #2 — Kabupaten Karangasem
  (
    '40000000-0000-0000-0000-000000000012', 'BLI-KRA-2027-025',
    'Pembangunan Jaringan Air Bersih SPAM Regional Bali Timur (Abang)',
    '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000017', '30000000-0000-0000-0000-000000000001',
    16400000000, 0, 0, 'planned',
    'Dalam Proses Tender', '2027-03-01', '2027-12-15', -8.3912, 115.6118,
    'APBD Provinsi Bali 2027',
    'Perluasan jaringan pipa transmisi dan reservoir distribusi air bersih untuk 2.200 kepala keluarga pada desa rawan kekeringan di Kecamatan Abang.',
    TRUE, '/assets/images/project-drainage-bali.jpg',
    '["Pemasangan pipa transmisi air baku sepanjang 14,5 km","Pembangunan 2 unit reservoir beton kapasitas masing-masing 250 m3","Instalasi jaringan distribusi dan hidran umum di 7 desa"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Provinsi Bali"},{"role":"Pejabat Pembuat Komitmen (PPK)","name":"Ir. I Wayan Sudarma, M.T."}]'::JSONB,
    '{"procurementMethod":"Persiapan Tender LPSE 2027","contractValue":16400000000,"startDate":"2027-03-01","endDate":"2027-12-15"}'::JSONB,
    '{"addressOrArea":"Kecamatan Abang","administrativeArea":"Kabupaten Karangasem","corridorOrSegment":"7 Desa Layanan Air Bersih Abang"}'::JSONB,
    '[{"id":"doc-kra25-1","title":"Proposal Teknis SPAM Regional Bali Timur","docType":"Proposal Proyek","fileName":"proposal-spam-abang-2027.pdf","fileSizeLabel":"3,3 MB","publishedAt":"2026-11-22","summary":"Rencana perluasan layanan air minum daerah kering Karangasem."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-KRA-2027-025','SPAM Regional Bali Timur','Dalam Proses Tender',16400000000,0,'2027-03-01','2026-11-22',FALSE,NULL)
  ),

  -- === 6 PROYEK INSTANSI KAB/KOTA LAIN (Untuk Isolasi RLS Multi-Instansi) ===

  -- [13] PUPR Badung — ONGOING #5 — Kabupaten Badung
  (
    '40000000-0000-0000-0000-000000000013', 'BLI-BDG-2026-021',
    'Pelebaran Simpang & Shortcut Canggu — Berawa Tahap II',
    '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000013', '30000000-0000-0000-0000-000000000002',
    28900000000, 19652000000, 0, 'ongoing',
    'PT Badung Karya Utama', '2026-04-15', '2027-03-15', -8.6512, 115.1385,
    'APBD Kabupaten Badung 2026',
    'Pelebaran ruas penghubung Canggu — Berawa beserta saluran drainase tertutup dan lampu pengatur lalu lintas untuk mengurai kemacetan harian.',
    FALSE, '/assets/images/project-road-bali.jpg',
    '["Pelebaran badan jalan menjadi 9 meter sepanjang 1,8 km","Pembangunan saluran drainase box culvert di kedua sisi jalan","Penataan simpang dan pemasangan APILL pintar"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Kabupaten Badung"},{"role":"Kontraktor Pelaksana","name":"PT Badung Karya Utama"}]'::JSONB,
    '{"contractNumber":"620/KTR-BDG/2026/021","procurementMethod":"Tender Terbuka","contractValue":28900000000,"startDate":"2026-04-15","endDate":"2027-03-15"}'::JSONB,
    '{"addressOrArea":"Koridor Canggu — Berawa, Kuta Utara","administrativeArea":"Kabupaten Badung","corridorOrSegment":"Shortcut Canggu Tahap II"}'::JSONB,
    '[{"id":"doc-bdg21-1","title":"Proposal Pelebaran Shortcut Canggu","docType":"Proposal Proyek","fileName":"proposal-shortcut-canggu.pdf","fileSizeLabel":"2,7 MB","publishedAt":"2026-04-01","summary":"Kajian lalu lintas dan pelebaran jalur Kuta Utara."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BDG-2026-021','Shortcut Canggu — Berawa','PT Badung Karya Utama',28900000000,19652000000,'2026-04-15','2026-12-01',FALSE,NULL)
  ),
  -- [14] PUTR Buleleng — DELAYED #4 (Past Deadline) — Kabupaten Buleleng
  (
    '40000000-0000-0000-0000-000000000014', 'BLI-BLL-2026-024',
    'Rehabilitasi Saluran Drainase Perkotaan Jl. Ahmad Yani Singaraja',
    '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000018', '30000000-0000-0000-0000-000000000004',
    7600000000, 5624000000, 0, 'delayed',
    'CV Bali Utara Perkasa', '2026-02-01', '2026-11-20', -8.1120, 115.0882,
    'APBD Kabupaten Buleleng 2026',
    'Peningkatan kapasitas saluran drainase perkotaan Singaraja sepanjang 1,9 km untuk mengatasi genangan saat pasang laut bersamaan hujan deras.',
    FALSE, '/assets/images/project-drainage-bali.jpg',
    '["Penggantian gorong-gorong lama sepanjang 1,9 km","Pemasangan flap gate penahan air pasang laut","Pengembalian permukaan trotoar perkotaan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUTR Kabupaten Buleleng"},{"role":"Kontraktor Pelaksana","name":"CV Bali Utara Perkasa"}]'::JSONB,
    '{"contractNumber":"600/KTR-BLL/2026/024","procurementMethod":"Tender Terbuka","contractValue":7600000000,"startDate":"2026-02-01","endDate":"2026-11-20"}'::JSONB,
    '{"addressOrArea":"Jl. Ahmad Yani, Kota Singaraja","administrativeArea":"Kabupaten Buleleng","corridorOrSegment":"Koridor Kota Singaraja (1,9 km)"}'::JSONB,
    '[{"id":"doc-bll24-1","title":"Dokumen Kontrak Drainase Singaraja","docType":"Dokumen Kontrak","fileName":"kontrak-drainase-singaraja.pdf","fileSizeLabel":"1,4 MB","publishedAt":"2026-02-01","summary":"Ringkasan kontrak pekerjaan drainase perkotaan Buleleng."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BLL-2026-024','Drainase Jl. Ahmad Yani Singaraja','CV Bali Utara Perkasa',7600000000,5624000000,'2026-02-01','2026-11-29',FALSE,NULL)
  ),
  -- [15] Dinkes Gianyar — COMPLETED #4 — Kabupaten Gianyar
  (
    '40000000-0000-0000-0000-000000000015', 'BLI-GYR-2026-006',
    'Renovasi Gedung Rawat Inap & IGD Puskesmas Sukawati I',
    '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000014', '30000000-0000-0000-0000-000000000005',
    6800000000, 6664000000, 0, 'completed',
    'PT Gianyar Medika Konstruksi', '2026-01-25', '2026-10-20', -8.5974, 115.2831,
    'DAK Kesehatan & APBD Kabupaten Gianyar 2026',
    'Perluasan ruang gawat darurat 24 jam, ruang persalinan modern, serta instalasi pengolahan limbah medis (IPAL) standar akreditasi paripurna.',
    FALSE, '/assets/images/project-facility-bali.jpg',
    '["Renovasi gedung IGD dan 16 tempat tidur rawat inap","Pemasangan instalasi gas medis dan genset cadangan","Pembangunan IPAL medis ramah lingkungan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas Kesehatan Kabupaten Gianyar"},{"role":"Kontraktor Pelaksana","name":"PT Gianyar Medika Konstruksi"}]'::JSONB,
    '{"contractNumber":"440/KTR-DINKES/GYR/2026/006","procurementMethod":"Tender Terbuka","contractValue":6800000000,"startDate":"2026-01-25","endDate":"2026-10-20"}'::JSONB,
    '{"addressOrArea":"Puskesmas Sukawati I, Kecamatan Sukawati","administrativeArea":"Kabupaten Gianyar","corridorOrSegment":"Gedung IGD & Rawat Inap"}'::JSONB,
    '[{"id":"doc-gyr6-1","title":"Proposal Peningkatan Layanan Puskesmas Sukawati I","docType":"Proposal Proyek","fileName":"proposal-puskesmas-sukawati.pdf","fileSizeLabel":"1,7 MB","publishedAt":"2026-01-18","summary":"Usulan renovasi IGD 24 jam dan ruang rawat inap."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-GYR-2026-006','Renovasi Puskesmas Sukawati I','PT Gianyar Medika Konstruksi',6800000000,6664000000,'2026-01-25','2026-10-19',FALSE,NULL)
  ),
  -- [16] PUPR Bangli — ONGOING #6 — Kabupaten Bangli
  (
    '40000000-0000-0000-0000-000000000016', 'BLI-BGL-2026-018',
    'Penataan Taman Kota & Alun-Alun Bangli Ramah Keluarga',
    '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000016', '30000000-0000-0000-0000-000000000003',
    9200000000, 5060000000, 0, 'ongoing',
    'CV Bangli Asri Persada', '2026-06-10', '2027-03-30', -8.4543, 115.3549,
    'APBD Kabupaten Bangli 2026',
    'Revitalisasi ruang terbuka hijau Alun-Alun Bangli meliputi lintasan joging, arena bermain anak inklusif, amphitheater seni, dan toilet publik.',
    FALSE, '/assets/images/project-facility-bali.jpg',
    '["Pembangunan lintasan joging karet sepanjang 800 meter","Pembuatan arena bermain anak inklusif dan amphitheater seni","Penataan lampu taman dan sistem resapan air hujan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Perkim Kabupaten Bangli"},{"role":"Kontraktor Pelaksana","name":"CV Bangli Asri Persada"}]'::JSONB,
    '{"contractNumber":"640/KTR-BGL/2026/018","procurementMethod":"Tender Terbuka","contractValue":9200000000,"startDate":"2026-06-10","endDate":"2027-03-30"}'::JSONB,
    '{"addressOrArea":"Alun-Alun Kota Bangli","administrativeArea":"Kabupaten Bangli","corridorOrSegment":"Zona Taman Kota Bangli"}'::JSONB,
    '[{"id":"doc-bgl18-1","title":"Proposal Revitalisasi Alun-Alun Bangli","docType":"Proposal Proyek","fileName":"proposal-alun-alun-bangli.pdf","fileSizeLabel":"2,3 MB","publishedAt":"2026-06-01","summary":"Konsep ruang terbuka hijau ramah anak dan komunitas seni."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BGL-2026-018','Penataan Alun-Alun Bangli','CV Bangli Asri Persada',9200000000,5060000000,'2026-06-10','2026-12-01',FALSE,NULL)
  ),
  -- [17] PUPR Badung — PLANNED #3 — Kabupaten Badung
  (
    '40000000-0000-0000-0000-000000000017', 'BLI-BDG-2027-028',
    'Pembangunan Underpass Simpang Pesanggaran — Jimbaran Tahap I',
    '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000013', '30000000-0000-0000-0000-000000000002',
    42000000000, 0, 0, 'planned',
    'Dalam Proses Tender', '2027-04-01', '2028-03-31', -8.7824, 115.1765,
    'APBD Kabupaten Badung 2027',
    'Pembangunan persimpangan tidak sebidang pada koridor akses Kuta Selatan untuk memperlancar arus kendaraan dari dan menuju kawasan Jimbaran — Nusa Dua.',
    TRUE, '/assets/images/project-road-bali.jpg',
    '["Pekerjaan relokasi utilitas dan pembebasan koridor simpang","Konstruksi dinding penahan dan box underpass 2 lajur","Pembangunan rumah pompa drainase terowongan"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas PUPR Kabupaten Badung"}]'::JSONB,
    '{"procurementMethod":"Persiapan Tender LPSE 2027","contractValue":42000000000,"startDate":"2027-04-01","endDate":"2028-03-31"}'::JSONB,
    '{"addressOrArea":"Simpang Jimbaran, Kecamatan Kuta Selatan","administrativeArea":"Kabupaten Badung","corridorOrSegment":"Koridor Bypass Ngurah Rai — Jimbaran"}'::JSONB,
    '[{"id":"doc-bdg28-1","title":"Proposal FS & AMDAL Underpass Jimbaran","docType":"Proposal Proyek","fileName":"proposal-fs-underpass-jimbaran.pdf","fileSizeLabel":"4,6 MB","publishedAt":"2026-11-25","summary":"Studi kelayakan simpang tidak sebidang Kuta Selatan."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-BDG-2027-028','Underpass Jimbaran Tahap I','Dalam Proses Tender',42000000000,0,'2027-04-01','2026-11-25',FALSE,NULL)
  ),
  -- [18] Dinkes Gianyar — PLANNED #4 — Kabupaten Tabanan (via PUPR Bali? No, Dinkes Gianyar in Gianyar)
  (
    '40000000-0000-0000-0000-000000000018', 'BLI-GYR-2027-031',
    'Pembangunan Laboratorium Kesehatan Masyarakat & Gudang Farmasi Gianyar',
    '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000014', '30000000-0000-0000-0000-000000000005',
    12800000000, 0, 0, 'planned',
    'Dalam Proses Tender', '2027-03-15', '2027-12-20', -8.5408, 115.3256,
    'DAK Kesehatan & APBD Kabupaten Gianyar 2027',
    'Pembangunan gedung laboratorium uji kualitas air dan pangan serta gudang farmasi berpendingin terkontrol untuk layanan kesehatan Kabupaten Gianyar.',
    TRUE, '/assets/images/project-facility-bali.jpg',
    '["Konstruksi gedung laboratorium 2 lantai standar BSL-2","Pembangunan gudang penyimpanan obat dan vaksin cold-chain","Instalasi sistem tata udara tekanan negatif"]'::JSONB,
    '[{"role":"Instansi Penanggung Jawab","name":"Dinas Kesehatan Kabupaten Gianyar"}]'::JSONB,
    '{"procurementMethod":"Persiapan Tender LPSE 2027","contractValue":12800000000,"startDate":"2027-03-15","endDate":"2027-12-20"}'::JSONB,
    '{"addressOrArea":"Kawasan Perkantoran Kabupaten Gianyar","administrativeArea":"Kabupaten Gianyar","corridorOrSegment":"Kompleks Layanan Kesehatan Gianyar"}'::JSONB,
    '[{"id":"doc-gyr31-1","title":"Proposal Pembangunan Labkesda Gianyar 2027","docType":"Proposal Proyek","fileName":"proposal-labkesda-gianyar-2027.pdf","fileSizeLabel":"2,0 MB","publishedAt":"2026-11-28","summary":"Usulan penguatan fasilitas uji laboratorium kesehatan daerah."}]'::JSONB,
    pg_temp.sorot_build_budget_data('BLI-GYR-2027-031','Labkesda & Gudang Farmasi Gianyar','Dalam Proses Tender',12800000000,0,'2027-03-15','2026-11-28',FALSE,NULL)
  )
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  category_id = EXCLUDED.category_id,
  region_id = EXCLUDED.region_id,
  agency_id = EXCLUDED.agency_id,
  budget_ceiling = EXCLUDED.budget_ceiling,
  realization = EXCLUDED.realization,
  status = EXCLUDED.status,
  contractor = EXCLUDED.contractor,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  funding_source = EXCLUDED.funding_source,
  description = EXCLUDED.description,
  is_planned = EXCLUDED.is_planned,
  image_url = EXCLUDED.image_url,
  scope_of_work = EXCLUDED.scope_of_work,
  stakeholders = EXCLUDED.stakeholders,
  contract_info = EXCLUDED.contract_info,
  location_detail = EXCLUDED.location_detail,
  supporting_documents = EXCLUDED.supporting_documents,
  budget_data = EXCLUDED.budget_data;

-- ============================================================================
-- 6. Project Updates (42 Chronological Rows, Strictly Increasing per Project)
-- Guarded with WHERE NOT EXISTS so re-runs never violate US-GOV-04 trigger
-- ============================================================================
INSERT INTO public.project_updates (
  id, project_id, title, stage_label, progress, notes,
  evidence_caption, photos, documents, updated_by, created_at
)
SELECT
  v.id, v.project_id, v.title, v.stage_label, v.progress, v.notes,
  v.evidence_caption, v.photos, v.documents, v.updated_by, v.created_at
FROM (VALUES
  -- Project 1 (Imam Bonjol -> 42%)
  ('60000000-0000-0000-0000-000000000001'::UUID,'40000000-0000-0000-0000-000000000001'::UUID,'Mobilisasi Alat & Survei Utilitas Bawah Tanah','Perencanaan',10.00,'Pemetaan jalur kabel listrik dan pipa PDAM sepanjang koridor Jl. Imam Bonjol selesai.','Survei titik utilitas awal','[{"id":"p1-1","url":"/assets/images/project-drainage-bali.jpg","caption":"Survei utilitas koridor Jl. Imam Bonjol","date":"18 Mar 2026","phaseLabel":"Progres 10%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-03-18T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000002'::UUID,'40000000-0000-0000-0000-000000000001'::UUID,'Pembersihan Sedimentasi & Galian Segmen Utara','Pelaksanaan',24.00,'Pembersihan sedimentasi awal dan pembongkaran box culvert lama pada segmen utara selesai.','Galian segmen utara','[{"id":"p1-2","url":"/assets/images/project-drainage-bali.jpg","caption":"Galian segmen utara Jl. Imam Bonjol","date":"14 Jul 2026","phaseLabel":"Progres 24%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-07-14T09:15:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000003'::UUID,'40000000-0000-0000-0000-000000000001'::UUID,'Pemasangan Precast U-Ditch Segmen Barat','Pelaksanaan',42.00,'Pemasangan U-ditch segmen barat selesai 1,1 km; segmen timur tertunda karena relokasi kabel utilitas.','Precast U-ditch segmen barat','[{"id":"p1-3","url":"/assets/images/project-drainage-bali.jpg","caption":"Pemasangan U-ditch segmen barat","date":"28 Nov 2026","phaseLabel":"Progres 42%"}]'::JSONB,'[{"id":"d1-3","title":"Laporan Mingguan Minggu ke-38","fileType":"PDF","sizeLabel":"1,1 MB"}]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-11-28T14:20:00Z'::TIMESTAMPTZ),

  -- Project 2 (Kintamani -> 55%)
  ('60000000-0000-0000-0000-000000000004'::UUID,'40000000-0000-0000-0000-000000000002'::UUID,'Pengukuran Ulang Trase & Mobilisasi Alat Berat','Perencanaan',12.00,'Pengukuran ulang STA 0+000 s.d. STA 4+100 dan penyiapan area staging alat berat selesai.','Staging alat berat','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-03-10T08:30:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000005'::UUID,'40000000-0000-0000-0000-000000000002'::UUID,'Pelebaran Bahu Jalan & Pemasangan Bronjong','Pelaksanaan',35.00,'Pelebaran bahu jalan sepanjang 2,0 km dan pemasangan bronjong pengaman lereng selesai.','Bronjong tebing Kintamani','[{"id":"p2-2","url":"/assets/images/project-road-bali.jpg","caption":"Pelebaran bahu jalan Kintamani","date":"19 Agu 2026","phaseLabel":"Progres 35%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-08-19T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000006'::UUID,'40000000-0000-0000-0000-000000000002'::UUID,'Penguatan Dinding Penahan Tanah & Persiapan Hotmix','Pelaksanaan',55.00,'Dinding penahan tanah selesai 2,3 km; penghamparan hotmix lanjutan terkendala curah hujan tinggi.','Penahan lereng STA 2+300','[{"id":"p2-3","url":"/assets/images/project-road-bali.jpg","caption":"Penguatan lereng koridor Penelokan","date":"27 Nov 2026","phaseLabel":"Progres 55%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-11-27T11:30:00Z'::TIMESTAMPTZ),

  -- Project 3 (Jembatan Sangsit -> 71%)
  ('60000000-0000-0000-0000-000000000007'::UUID,'40000000-0000-0000-0000-000000000003'::UUID,'Pembangunan Jembatan Darurat & Pembongkaran Lama','Perencanaan',18.00,'Jalur jembatan darurat beroperasi dan struktur lantai jembatan lama selesai dibongkar.','Jembatan darurat','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-03-12T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000008'::UUID,'40000000-0000-0000-0000-000000000003'::UUID,'Pengecoran Abutment Barat & Timur','Pelaksanaan',46.00,'Struktur abutment kedua sisi selesai dicor dengan penguatan bore pile tambahan.','Abutment jembatan','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-07-22T13:15:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000009'::UUID,'40000000-0000-0000-0000-000000000003'::UUID,'Pemasangan Gelagar Baja & Evaluasi Adendum','Pelaksanaan',71.00,'Pemasangan gelagar baja rampung; penyesuaian abutment memerlukan evaluasi adendum waktu dan biaya.','Gelagar baja Sangsit','[{"id":"p3-3","url":"/assets/images/project-road-bali.jpg","caption":"Gelagar baja terpasang di Jembatan Sangsit","date":"26 Nov 2026","phaseLabel":"Progres 71%"}]'::JSONB,'[{"id":"d3-3","title":"Berita Acara Evaluasi Teknis Adendum","fileType":"PDF","sizeLabel":"960 KB"}]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-11-26T15:10:00Z'::TIMESTAMPTZ),

  -- Project 4 (Seminyak-Kuta -> 76%)
  ('60000000-0000-0000-0000-000000000010'::UUID,'40000000-0000-0000-0000-000000000004'::UUID,'Sosialisasi Koridor & Penggalian Ducting','Perencanaan',15.00,'Koordinasi dengan pelaku usaha sepanjang koridor Seminyak dan galian ducting segmen 1 dimulai.','Galian ducting','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-05-10T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000011'::UUID,'40000000-0000-0000-0000-000000000004'::UUID,'Penyelesaian Ducting Utilitas Bawah Tanah','Pelaksanaan',50.00,'Pekerjaan ducting utilitas bawah tanah segmen Seminyak rampung dan mulai penarikan kabel.','Ducting selesai','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-09-10T08:45:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000012'::UUID,'40000000-0000-0000-0000-000000000004'::UUID,'Pemasangan Batu Paras & Ubin Pemandu Disabilitas','Pelaksanaan',76.00,'Pemasangan batu paras dan ubin pemandu disabilitas pada koridor utama mencapai 76% sesuai target.','Trotoar batu paras','[{"id":"p4-3","url":"/assets/images/hero-bali-infra.jpg","caption":"Finishing trotoar batu paras Seminyak","date":"29 Nov 2026","phaseLabel":"Progres 76%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-11-29T16:00:00Z'::TIMESTAMPTZ),

  -- Project 5 (Dermaga Sampalan -> 68%)
  ('60000000-0000-0000-0000-000000000013'::UUID,'40000000-0000-0000-0000-000000000005'::UUID,'Pekerjaan Tiang Pancang Dermaga','Pelaksanaan',28.00,'Pemasangan tiang pancang baja dan proteksi korosi dermaga Sampalan rampung.','Tiang pancang','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-07-18T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000014'::UUID,'40000000-0000-0000-0000-000000000005'::UUID,'Struktur Atap Ruang Tunggu Penumpang','Pelaksanaan',52.00,'Pemasangan rangka atap ruang tunggu penumpang dan selasar boarding selesai.','Rangka atap terminal','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-05T11:30:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000015'::UUID,'40000000-0000-0000-0000-000000000005'::UUID,'Pemasangan Fender & Penataan Area Parkir','Pelaksanaan',68.00,'Pemasangan fender pengaman kapal cepat selesai; pengerasan lahan parkir mencapai 68%.','Dermaga Sampalan','[{"id":"p5-3","url":"/assets/images/project-facility-bali.jpg","caption":"Progres terminal penumpang Sampalan","date":"01 Des 2026","phaseLabel":"Progres 68%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-12-01T14:00:00Z'::TIMESTAMPTZ),

  -- Project 6 (Amlapura-Candidasa -> 62%)
  ('60000000-0000-0000-0000-000000000016'::UUID,'40000000-0000-0000-0000-000000000006'::UUID,'Pengamanan Tebing & Bronjong Beton','Pelaksanaan',30.00,'Pemasangan bronjong beton pengaman lereng pada 3 titik rawan longsor selesai.','Bronjong Candidasa','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-08-24T09:30:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000017'::UUID,'40000000-0000-0000-0000-000000000006'::UUID,'Overlay Aspal Hotmix Segmen 1–3','Pelaksanaan',62.00,'Penghamparan hotmix AC-WC selesai 3,2 km dari total 5,2 km sesuai jadwal.','Overlay jalan','[{"id":"p6-2","url":"/assets/images/project-road-bali.jpg","caption":"Penghamparan hotmix koridor Amlapura","date":"02 Des 2026","phaseLabel":"Progres 62%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-12-02T10:20:00Z'::TIMESTAMPTZ),

  -- Project 7 (Subak Ubud -> 58%)
  ('60000000-0000-0000-0000-000000000018'::UUID,'40000000-0000-0000-0000-000000000007'::UUID,'Pembersihan Sedimentasi & Lining Awal','Pelaksanaan',26.00,'Pembersihan saluran primer sepanjang 1,5 km selesai dilakukan bersama pekaseh subak setempat.','Saluran subak','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-09-02T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000019'::UUID,'40000000-0000-0000-0000-000000000007'::UUID,'Pemasangan Pintu Air & Lining Beton','Pelaksanaan',58.00,'Lima dari delapan pintu pengatur debit terpasang; lining beton saluran mencapai 2,1 km.','Pintu air subak','[{"id":"p7-2","url":"/assets/images/project-drainage-bali.jpg","caption":"Pemasangan pintu pengatur debit subak Ubud","date":"03 Des 2026","phaseLabel":"Progres 58%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-12-03T11:10:00Z'::TIMESTAMPTZ),

  -- Project 8 (SPAM Selemadeg -> 100%)
  ('60000000-0000-0000-0000-000000000020'::UUID,'40000000-0000-0000-0000-000000000008'::UUID,'Konstruksi Reservoir 300 m3','Pelaksanaan',45.00,'Struktur beton bertulang reservoir utama Selemadeg selesai dicor dan lolos uji kedap.','Reservoir Selemadeg','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-05-20T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000021'::UUID,'40000000-0000-0000-0000-000000000008'::UUID,'Pemasangan Pipa HDPE & Uji Tekanan','Pelaksanaan',85.00,'Pipa distribusi sepanjang 11,2 km terpasang dan lolos uji tekanan hidrostatis.','Pipa HDPE','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-09-12T11:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000022'::UUID,'40000000-0000-0000-0000-000000000008'::UUID,'Serah Terima Pertama (PHO) & Aktivasi 100%','Penyelesaian',100.00,'Serah terima pertama (PHO) selesai 100%; aliran air bersih aktif melayani 1.450 sambungan rumah.','PHO SPAM Selemadeg','[{"id":"p8-3","url":"/assets/images/project-drainage-bali.jpg","caption":"Reservoir utama SPAM Selemadeg beroperasi 100%","date":"28 Okt 2026","phaseLabel":"Selesai 100%"}]'::JSONB,'[{"id":"d8-3","title":"Berita Acara Serah Terima Pertama (PHO)","fileType":"PDF","sizeLabel":"820 KB"}]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-28T13:00:00Z'::TIMESTAMPTZ),

  -- Project 9 (Renon-Sanur -> 100%)
  ('60000000-0000-0000-0000-000000000023'::UUID,'40000000-0000-0000-0000-000000000009'::UUID,'Pekerjaan Sub-Base & Kanstin Trotoar','Pelaksanaan',40.00,'Pemasangan kanstin dan lantai kerja trotoar segmen Renon selesai.','Kanstin trotoar','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-04-28T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000024'::UUID,'40000000-0000-0000-0000-000000000009'::UUID,'Pemasangan Jalur Sepeda & PJU','Pelaksanaan',80.00,'Marka jalur sepeda dan 85% tiang penerangan jalan terpasang.','Jalur sepeda','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-08-10T14:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000025'::UUID,'40000000-0000-0000-0000-000000000009'::UUID,'Penyelesaian & Serah Terima Koridor 100%','Penyelesaian',100.00,'Seluruh koridor pedestrian dan jalur sepeda Renon — Sanur dibuka untuk umum.','Koridor Renon-Sanur','[{"id":"p9-3","url":"/assets/images/hero-bali-infra.jpg","caption":"Trotoar dan jalur sepeda Renon — Sanur rampung","date":"28 Sep 2026","phaseLabel":"Selesai 100%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-09-28T15:30:00Z'::TIMESTAMPTZ),

  -- Project 10 (Pengambengan -> 100%)
  ('60000000-0000-0000-0000-000000000026'::UUID,'40000000-0000-0000-0000-000000000010'::UUID,'Pemasangan Geotextile & Batu Inti','Pelaksanaan',48.00,'Lapisan geotextile dan batu inti tanggul pantai selesai 800 meter.','Tanggul Pengambengan','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-05-15T10:30:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000027'::UUID,'40000000-0000-0000-0000-000000000010'::UUID,'Penyelesaian Revetment & Jalan Inspeksi 100%','Penyelesaian',100.00,'Revetment 1,6 km dan jalan inspeksi nelayan selesai 100% serta lulus inspeksi akhir.','Revetment selesai','[{"id":"p10-2","url":"/assets/images/project-drainage-bali.jpg","caption":"Revetment pengaman abrasi Pengambengan selesai","date":"14 Okt 2026","phaseLabel":"Selesai 100%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-14T13:00:00Z'::TIMESTAMPTZ),

  -- Project 13 (Shortcut Canggu -> 70%)
  ('60000000-0000-0000-0000-000000000028'::UUID,'40000000-0000-0000-0000-000000000013'::UUID,'Pelebaran Badan Jalan Segmen 1','Pelaksanaan',38.00,'Pelebaran badan jalan dan pemasangan box culvert sisi utara selesai.','Shortcut Canggu','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000002'::UUID,'2026-08-10T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000029'::UUID,'40000000-0000-0000-0000-000000000013'::UUID,'Pengaspalan Lapis Pertama & APILL','Pelaksanaan',70.00,'Pengaspalan lapis pertama selesai 1,3 km dan tiang APILL simpang Berawa terpasang.','Aspal Canggu','[{"id":"p13-2","url":"/assets/images/project-road-bali.jpg","caption":"Pelebaran ruas Canggu — Berawa","date":"01 Des 2026","phaseLabel":"Progres 70%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000002'::UUID,'2026-12-01T14:00:00Z'::TIMESTAMPTZ),

  -- Project 14 (Drainase Singaraja -> 74%)
  ('60000000-0000-0000-0000-000000000030'::UUID,'40000000-0000-0000-0000-000000000014'::UUID,'Pemasangan Gorong-Gorong Segmen Barat','Pelaksanaan',45.00,'Pemasangan gorong-gorong baru segmen barat Jl. Ahmad Yani selesai.','Gorong-gorong Singaraja','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000003'::UUID,'2026-07-05T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000031'::UUID,'40000000-0000-0000-0000-000000000014'::UUID,'Pemasangan Flap Gate & Penyelesaian Segmen Timur','Pelaksanaan',74.00,'Flap gate penahan pasang laut terpasang; penyelesaian trotoar melewati tenggat awal 10 hari.','Flap gate Singaraja','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000003'::UUID,'2026-11-29T15:00:00Z'::TIMESTAMPTZ),

  -- Project 15 (Puskesmas Sukawati -> 100%)
  ('60000000-0000-0000-0000-000000000032'::UUID,'40000000-0000-0000-0000-000000000015'::UUID,'Pekerjaan Struktur & Atap Gedung IGD','Pelaksanaan',55.00,'Struktur bangunan IGD baru dan instalasi pipa gas medis selesai.','Struktur Puskesmas','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-06-18T09:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000033'::UUID,'40000000-0000-0000-0000-000000000015'::UUID,'Uji Fungsi IPAL & Serah Terima 100%','Penyelesaian',100.00,'Gedung IGD 24 jam dan ruang rawat inap resmi beroperasi melayani warga Sukawati.','Puskesmas rampung','[{"id":"p15-2","url":"/assets/images/project-facility-bali.jpg","caption":"Gedung IGD Puskesmas Sukawati I selesai 100%","date":"19 Okt 2026","phaseLabel":"Selesai 100%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-19T11:30:00Z'::TIMESTAMPTZ),

  -- Project 16 (Alun-Alun Bangli -> 56%)
  ('60000000-0000-0000-0000-000000000034'::UUID,'40000000-0000-0000-0000-000000000016'::UUID,'Penataan Lahan & Drainase Taman','Pelaksanaan',25.00,'Perataan lahan dan pemasangan sumur resapan kawasan Alun-Alun Bangli selesai.','Lahan Alun-Alun','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-08-30T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000035'::UUID,'40000000-0000-0000-0000-000000000016'::UUID,'Konstruksi Amphitheater & Lintasan Joging','Pelaksanaan',56.00,'Struktur amphitheater seni selesai dicor dan pelapisan lintasan joging dimulai.','Amphitheater Bangli','[{"id":"p16-2","url":"/assets/images/project-facility-bali.jpg","caption":"Progres amphitheater Alun-Alun Bangli","date":"01 Des 2026","phaseLabel":"Progres 56%"}]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-12-01T13:00:00Z'::TIMESTAMPTZ),

  -- Extra interim updates to exceed 40+ total rows across active projects
  ('60000000-0000-0000-0000-000000000036'::UUID,'40000000-0000-0000-0000-000000000004'::UUID,'Pemasangan Tiang PJU LED Pintar Segmen Kuta','Pelaksanaan',64.00,'65 dari 110 titik lampu PJU hemat energi terpasang dan lulus uji nyala.','PJU Seminyak','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-22T15:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000037'::UUID,'40000000-0000-0000-0000-000000000005'::UUID,'Pemasangan Drainase Kawasan Pelabuhan','Pelaksanaan',40.00,'Saluran drainase area parkir Pelabuhan Sampalan rampung.','Drainase Sampalan','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-08-29T10:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000038'::UUID,'40000000-0000-0000-0000-000000000006'::UUID,'Pemasangan Guardrail Tikungan Bukit Asah','Pelaksanaan',46.00,'Pagar pengaman jalan sepanjang 900 meter terpasang pada segmen tebing curam.','Guardrail Karangasem','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-12T09:15:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000039'::UUID,'40000000-0000-0000-0000-000000000007'::UUID,'Pembangunan Talud Pengaman Tebing Sungai','Pelaksanaan',42.00,'Dua titik talud pengaman tebing sungai kawasan Peliatan selesai dicor.','Talud Ubud','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-25T11:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000040'::UUID,'40000000-0000-0000-0000-000000000001'::UUID,'Rapat Koordinasi Relokasi Utilitas Segmen Timur','Pelaksanaan',33.00,'Koordinasi lapangan bersama penyedia jaringan utilitas untuk mempercepat segmen timur.','Koordinasi utilitas','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-09-20T10:30:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000041'::UUID,'40000000-0000-0000-0000-000000000002'::UUID,'Penyiapan Lapis Fondasi Agregat Kelas A','Pelaksanaan',45.00,'Pemadatan agregat kelas A sepanjang 1,8 km selesai dan siap hotmix.','Agregat Kintamani','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000001'::UUID,'2026-10-08T11:00:00Z'::TIMESTAMPTZ),
  ('60000000-0000-0000-0000-000000000042'::UUID,'40000000-0000-0000-0000-000000000013'::UUID,'Pemasangan Drainase Tertutup Sisi Selatan','Pelaksanaan',54.00,'Box culvert sisi selatan selesai dipasang untuk mencegah genangan simpang Berawa.','Drainase Berawa','[]'::JSONB,'[]'::JSONB,'50000000-0000-0000-0000-000000000002'::UUID,'2026-10-14T13:30:00Z'::TIMESTAMPTZ)
) AS v(id, project_id, title, stage_label, progress, notes, evidence_caption, photos, documents, updated_by, created_at)
WHERE NOT EXISTS (SELECT 1 FROM public.project_updates existing WHERE existing.id = v.id)
ORDER BY v.project_id, v.progress ASC;

-- Now update projects.progress to latest value (GREATEST ensures idempotent non-decreasing update)
UPDATE public.projects p
SET progress = GREATEST(p.progress, sub.max_progress)
FROM (
  SELECT project_id, MAX(progress) AS max_progress
  FROM public.project_updates
  GROUP BY project_id
) sub
WHERE p.id = sub.project_id;

-- ============================================================================
-- 7. Project Media (26 Rows: Field Photos + PDF Docs)
-- ============================================================================
INSERT INTO public.project_media (id, project_id, file_path, file_type, caption) VALUES
  ('61000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','/assets/images/project-drainage-bali.jpg','image/jpeg','Pemasangan U-ditch segmen barat Jl. Imam Bonjol'),
  ('61000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000001','project-media/proposal-kak-drainase-imam-bonjol.pdf','application/pdf','Proposal Teknis & KAK Drainase Imam Bonjol'),
  ('61000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000002','/assets/images/project-road-bali.jpg','image/jpeg','Penguatan lereng koridor Kintamani — Penelokan'),
  ('61000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000002','project-media/proposal-jalan-kintamani-2026.pdf','application/pdf','Proposal & Kajian Geoteknik Kintamani'),
  ('61000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000003','/assets/images/project-road-bali.jpg','image/jpeg','Gelagar baja terpasang di Jembatan Sangsit'),
  ('61000000-0000-0000-0000-000000000006','40000000-0000-0000-0000-000000000003','project-media/proposal-jembatan-sangsit-2026.pdf','application/pdf','Proposal Rehabilitasi Jembatan Sangsit'),
  ('61000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000004','/assets/images/hero-bali-infra.jpg','image/jpeg','Penataan trotoar batu paras Seminyak — Kuta'),
  ('61000000-0000-0000-0000-000000000008','40000000-0000-0000-0000-000000000004','project-media/proposal-pedestrian-seminyak-2026.pdf','application/pdf','Proposal Penataan Pedestrian Seminyak'),
  ('61000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000005','/assets/images/project-facility-bali.jpg','image/jpeg','Terminal penumpang Pelabuhan Sampalan Nusa Penida'),
  ('61000000-0000-0000-0000-000000000010','40000000-0000-0000-0000-000000000005','project-media/proposal-dermaga-sampalan-2026.pdf','application/pdf','Proposal Dermaga Sampalan'),
  ('61000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000006','/assets/images/project-road-bali.jpg','image/jpeg','Overlay hotmix koridor Amlapura — Candidasa'),
  ('61000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000006','project-media/ded-jalan-amlapura-candidasa.pdf','application/pdf','DED Preservasi Jalan Amlapura — Candidasa'),
  ('61000000-0000-0000-0000-000000000013','40000000-0000-0000-0000-000000000007','/assets/images/project-drainage-bali.jpg','image/jpeg','Rehabilitasi saluran primer Subak Ubud'),
  ('61000000-0000-0000-0000-000000000014','40000000-0000-0000-0000-000000000008','/assets/images/project-drainage-bali.jpg','image/jpeg','Reservoir utama SPAM Selemadeg 100%'),
  ('61000000-0000-0000-0000-000000000015','40000000-0000-0000-0000-000000000009','/assets/images/hero-bali-infra.jpg','image/jpeg','Trotoar dan jalur sepeda Renon — Sanur'),
  ('61000000-0000-0000-0000-000000000016','40000000-0000-0000-0000-000000000010','/assets/images/project-drainage-bali.jpg','image/jpeg','Revetment pengaman abrasi Pengambengan'),
  ('61000000-0000-0000-0000-000000000017','40000000-0000-0000-0000-000000000011','/assets/images/project-drainage-bali.jpg','image/jpeg','Lokasi rencana Embung Irigasi Negara'),
  ('61000000-0000-0000-0000-000000000018','40000000-0000-0000-0000-000000000011','project-media/proposal-fs-embung-negara-2027.pdf','application/pdf','Studi Kelayakan Embung Negara'),
  ('61000000-0000-0000-0000-000000000019','40000000-0000-0000-0000-000000000012','/assets/images/project-drainage-bali.jpg','image/jpeg','Rencana jaringan SPAM Abang Karangasem'),
  ('61000000-0000-0000-0000-000000000020','40000000-0000-0000-0000-000000000012','project-media/proposal-spam-abang-2027.pdf','application/pdf','Proposal SPAM Regional Bali Timur'),
  ('61000000-0000-0000-0000-000000000021','40000000-0000-0000-0000-000000000013','/assets/images/project-road-bali.jpg','image/jpeg','Pelebaran Shortcut Canggu — Berawa'),
  ('61000000-0000-0000-0000-000000000022','40000000-0000-0000-0000-000000000014','/assets/images/project-drainage-bali.jpg','image/jpeg','Drainase Jl. Ahmad Yani Singaraja'),
  ('61000000-0000-0000-0000-000000000023','40000000-0000-0000-0000-000000000015','/assets/images/project-facility-bali.jpg','image/jpeg','Gedung IGD Puskesmas Sukawati I'),
  ('61000000-0000-0000-0000-000000000024','40000000-0000-0000-0000-000000000016','/assets/images/project-facility-bali.jpg','image/jpeg','Revitalisasi Alun-Alun Kota Bangli'),
  ('61000000-0000-0000-0000-000000000025','40000000-0000-0000-0000-000000000017','/assets/images/project-road-bali.jpg','image/jpeg','Lokasi rencana Underpass Simpang Jimbaran'),
  ('61000000-0000-0000-0000-000000000026','40000000-0000-0000-0000-000000000018','/assets/images/project-facility-bali.jpg','image/jpeg','Rencana Gedung Labkesda & Gudang Farmasi Gianyar')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 8. Reports (16 Rows: 12 on Dinas PUPR Provinsi Bali + 4 on Other Agencies)
-- ============================================================================
INSERT INTO public.reports (
  id, project_id, user_id, title, description, location,
  category, priority, status, moderation_status, created_at, updated_at
) VALUES
  -- 12 Reports on Dinas PUPR Provinsi Bali projects
  ('70000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000005','Galian drainase terbuka tanpa rambu pengaman malam hari','Pada segmen depan pertokoan Jl. Imam Bonjol KM 3, lubang galian U-ditch sedalam 1,5 meter belum dipasangi lampu peringatan maupun pembatas kokoh sehingga membahayakan pengendara motor saat hujan malam.','Jl. Imam Bonjol KM 3, Denpasar Barat','Keselamatan Kerja','critical','received','approved','2026-11-30T08:15:00Z','2026-11-30T08:15:00Z'),
  ('70000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000003','50000000-0000-0000-0000-000000000006','Jembatan darurat licin dan belum ada jadwal pembukaan jembatan utama','Tenggat pengerjaan sudah lewat pertengahan November namun jembatan utama masih ditutup. Papan jembatan darurat sangat licin ketika hujan turun.','Desa Sangsit, Kecamatan Sawan, Buleleng','Keterlambatan Jadwal','high','verified','approved','2026-11-27T10:30:00Z','2026-11-28T13:45:00Z'),
  ('70000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000004','50000000-0000-0000-0000-000000000007','Material batu paras menumpuk menutup akses masuk gang warga','Tumpukan palet batu paras di depan Gang Melati menghalangi keluar masuk kendaraan warga sejak 3 hari terakhir.','Jl. Raya Seminyak, Gang Melati, Badung','Akses & Lalu Lintas','medium','in_progress','approved','2026-11-25T07:40:00Z','2026-11-26T15:00:00Z'),
  ('70000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000008','Saluran samping jalan tersumbat material tanah galian','Sisa tanah galian tebing menutup parit samping jalan di dekat tikungan Penelokan sehingga air meluap ke badan jalan aspal.','Koridor Penelokan KM 2, Kintamani, Bangli','Kualitas Pekerjaan','high','received','approved','2026-11-29T12:15:00Z','2026-11-29T12:15:00Z'),
  ('70000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000008','50000000-0000-0000-0000-000000000009','Kebocoran sambungan pipa distribusi di Banjar Megati','Terdapat rembesan air pada sambungan pipa baru di persimpangan Banjar Megati setelah uji alir pertama.','Banjar Megati, Selemadeg, Tabanan','Kualitas Pekerjaan','medium','resolved','approved','2026-11-02T09:00:00Z','2026-11-05T14:30:00Z'),
  ('70000000-0000-0000-0000-000000000006','40000000-0000-0000-0000-000000000005','50000000-0000-0000-0000-000000000010','Antrean penumpang kapal cepat kepanasan saat area tunggu dibongkar','Area tunggu sementara di Pelabuhan Sampalan belum dilengkapi tenda peneduh memadai saat jam puncak keberangkatan pagi.','Pelabuhan Sampalan, Nusa Penida, Klungkung','Akses & Lalu Lintas','high','in_progress','approved','2026-11-24T06:50:00Z','2026-11-26T09:20:00Z'),
  ('70000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000006','50000000-0000-0000-0000-000000000011','Debu pengerjaan aspal mengganggu warung warga di pinggir jalan','Truk pengangkut agregat melintas cukup kencang tanpa penyiraman jalan rutin pada siang hari.','Ruas Amlapura — Candidasa KM 4, Karangasem','Dampak Lingkungan','medium','verified','approved','2026-11-26T11:10:00Z','2026-11-27T16:00:00Z'),
  ('70000000-0000-0000-0000-000000000008','40000000-0000-0000-0000-000000000007','50000000-0000-0000-0000-000000000012','Aliran air irigasi ke petak sawah hilir sempat terhenti 2 hari','Mohon dibuatkan saluran pengalihan sementara selama pengecoran lining beton agar tanaman padi tidak kekeringan.','Subak Peliatan Hilir, Ubud, Gianyar','Dampak Lingkungan','high','in_progress','approved','2026-11-21T07:30:00Z','2026-11-23T10:45:00Z'),
  ('70000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000003','50000000-0000-0000-0000-000000000005','Realisasi anggaran jembatan melebihi pagu awal tanpa papan informasi','Papan informasi proyek di lokasi masih mencantumkan pagu lama, padahal di portal publik serapan sudah di atas 100%. Mohon kejelasan adendum.','Desa Sangsit, Sawan, Buleleng','Kesesuaian Anggaran','critical','received','pending','2026-12-01T09:05:00Z','2026-12-01T09:05:00Z'),
  ('70000000-0000-0000-0000-000000000010','40000000-0000-0000-0000-000000000009','50000000-0000-0000-0000-000000000007','Satu lampu taman di dekat simpang Hang Tuah mati total','Lampu PJU nomor tiang 42 pada jalur sepeda Renon — Sanur padam sejak pekan lalu.','Jl. Hang Tuah, Sanur, Denpasar Selatan','Kualitas Pekerjaan','low','resolved','approved','2026-11-10T18:20:00Z','2026-11-13T14:00:00Z'),
  ('70000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000009','Permintaan pengerukan selokan gang perumahan di luar koridor utama','Mohon saluran kecil di dalam perumahan sebelah timur ikut dikeruk oleh kontraktor proyek.','Perumahan Imam Bonjol Indah, Denpasar Barat','Akses & Lalu Lintas','low','rejected','approved','2026-11-15T10:00:00Z','2026-11-17T11:30:00Z'),
  ('70000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000010','50000000-0000-0000-0000-000000000011','Batu armor bergeser sedikit di ujung timur jalan inspeksi','Setelah gelombang pasang purnama minggu lalu, ada beberapa batu di ujung timur yang perlu dirapikan ulang.','Pesisir Pengambengan Timur, Negara, Jembrana','Kualitas Pekerjaan','medium','verified','flagged','2026-11-28T16:15:00Z','2026-11-29T10:00:00Z'),

  -- 4 Reports on Other Agencies' projects
  ('70000000-0000-0000-0000-000000000013','40000000-0000-0000-0000-000000000013','50000000-0000-0000-0000-000000000006','Kemacetan panjang saat jam pulang kerja di sekitar proyek Canggu','Mohon penambahan petugas pengatur lalu lintas pada pukul 16.30–19.00 WITA.','Simpang Berawa, Kuta Utara, Badung','Akses & Lalu Lintas','high','in_progress','approved','2026-11-28T17:10:00Z','2026-11-29T09:00:00Z'),
  ('70000000-0000-0000-0000-000000000014','40000000-0000-0000-0000-000000000014','50000000-0000-0000-0000-000000000008','Penutup gorong-gorong belum rata dengan aspal jalan','Beberapa titik sambungan penutup beton menonjol 4 cm di Jl. Ahmad Yani Singaraja.','Jl. Ahmad Yani, Singaraja, Buleleng','Keselamatan Kerja','high','received','approved','2026-11-30T14:20:00Z','2026-11-30T14:20:00Z'),
  ('70000000-0000-0000-0000-000000000015','40000000-0000-0000-0000-000000000015','50000000-0000-0000-0000-000000000010','Apresiasi ruang tunggu IGD nyaman namun parkir ambulans perlu marka','Mohon ditambahkan marka larangan parkir mobil pribadi di depan jalur ambulans.','Puskesmas Sukawati I, Gianyar','Akses & Lalu Lintas','low','resolved','approved','2026-11-08T08:45:00Z','2026-11-11T15:00:00Z'),
  ('70000000-0000-0000-0000-000000000016','40000000-0000-0000-0000-000000000016','50000000-0000-0000-0000-000000000012','Pagar seng proyek di sisi utara Alun-Alun miring terkena angin','Pagar pengaman proyek di dekat halte sekolah perlu diperkuat agar tidak roboh.','Alun-Alun Kota Bangli Sisi Utara','Keselamatan Kerja','medium','verified','approved','2026-11-29T07:50:00Z','2026-11-30T11:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 9. Report Media (16 Rows — 1 Photo per Report)
-- ============================================================================
INSERT INTO public.report_media (id, report_id, file_path) VALUES
  ('71000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000002','70000000-0000-0000-0000-000000000002','/assets/images/project-road-bali.jpg'),
  ('71000000-0000-0000-0000-000000000003','70000000-0000-0000-0000-000000000003','/assets/images/hero-bali-infra.jpg'),
  ('71000000-0000-0000-0000-000000000004','70000000-0000-0000-0000-000000000004','/assets/images/project-road-bali.jpg'),
  ('71000000-0000-0000-0000-000000000005','70000000-0000-0000-0000-000000000005','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000006','70000000-0000-0000-0000-000000000006','/assets/images/project-facility-bali.jpg'),
  ('71000000-0000-0000-0000-000000000007','70000000-0000-0000-0000-000000000007','/assets/images/project-road-bali.jpg'),
  ('71000000-0000-0000-0000-000000000008','70000000-0000-0000-0000-000000000008','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000009','70000000-0000-0000-0000-000000000009','/assets/images/project-road-bali.jpg'),
  ('71000000-0000-0000-0000-000000000010','70000000-0000-0000-0000-000000000010','/assets/images/hero-bali-infra.jpg'),
  ('71000000-0000-0000-0000-000000000011','70000000-0000-0000-0000-000000000011','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000012','70000000-0000-0000-0000-000000000012','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000013','70000000-0000-0000-0000-000000000013','/assets/images/project-road-bali.jpg'),
  ('71000000-0000-0000-0000-000000000014','70000000-0000-0000-0000-000000000014','/assets/images/project-drainage-bali.jpg'),
  ('71000000-0000-0000-0000-000000000015','70000000-0000-0000-0000-000000000015','/assets/images/project-facility-bali.jpg'),
  ('71000000-0000-0000-0000-000000000016','70000000-0000-0000-0000-000000000016','/assets/images/project-facility-bali.jpg')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 10. Report Status Histories (36 Chronological Rows)
-- ============================================================================
INSERT INTO public.report_status_histories (
  id, report_id, previous_status, new_status, notes, updated_by, created_at
) VALUES
  ('72000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',NULL,'received','Laporan masuk dari warga beserta foto kondisi galian terbuka.',NULL,'2026-11-30T08:15:00Z'),

  ('72000000-0000-0000-0000-000000000002','70000000-0000-0000-0000-000000000002',NULL,'received','Laporan diterima oleh sistem SOROT.',NULL,'2026-11-27T10:30:00Z'),
  ('72000000-0000-0000-0000-000000000003','70000000-0000-0000-0000-000000000002','received','verified','Terverifikasi tim pengawas; kontraktor diminta menambah plat anti-selip pada jalur darurat.','50000000-0000-0000-0000-000000000001','2026-11-28T13:45:00Z'),

  ('72000000-0000-0000-0000-000000000004','70000000-0000-0000-0000-000000000003',NULL,'received','Laporan diterima dari warga sekitar koridor Seminyak.',NULL,'2026-11-25T07:40:00Z'),
  ('72000000-0000-0000-0000-000000000005','70000000-0000-0000-0000-000000000003','received','verified','Terverifikasi melalui kunjungan pengawas lapangan.','50000000-0000-0000-0000-000000000001','2026-11-25T16:10:00Z'),
  ('72000000-0000-0000-0000-000000000006','70000000-0000-0000-0000-000000000003','verified','in_progress','Tim kontraktor PT Dewata Nusa Karya sedang memindahkan palet batu paras ke area staging utama.','50000000-0000-0000-0000-000000000001','2026-11-26T15:00:00Z'),

  ('72000000-0000-0000-0000-000000000007','70000000-0000-0000-0000-000000000004',NULL,'received','Laporan baru masuk dari masyarakat Kintamani.',NULL,'2026-11-29T12:15:00Z'),

  ('72000000-0000-0000-0000-000000000008','70000000-0000-0000-0000-000000000005',NULL,'received','Laporan masuk dari warga Banjar Megati.',NULL,'2026-11-02T09:00:00Z'),
  ('72000000-0000-0000-0000-000000000009','70000000-0000-0000-0000-000000000005','received','verified','Petugas lapangan mengonfirmasi rembesan pada sambungan pipa distribusi.','50000000-0000-0000-0000-000000000001','2026-11-02T15:00:00Z'),
  ('72000000-0000-0000-0000-000000000010','70000000-0000-0000-0000-000000000005','verified','in_progress','Tim teknis CV Tirta Buana Bali melakukan penggantian seal clamp.','50000000-0000-0000-0000-000000000001','2026-11-03T10:15:00Z'),
  ('72000000-0000-0000-0000-000000000011','70000000-0000-0000-0000-000000000005','in_progress','resolved','Sambungan pipa selesai diperbaiki dan lulus uji tekanan tanpa kebocoran.','50000000-0000-0000-0000-000000000001','2026-11-05T14:30:00Z'),

  ('72000000-0000-0000-0000-000000000012','70000000-0000-0000-0000-000000000006',NULL,'received','Laporan diterima terkait fasilitas tunggu sementara Pelabuhan Sampalan.',NULL,'2026-11-24T06:50:00Z'),
  ('72000000-0000-0000-0000-000000000013','70000000-0000-0000-0000-000000000006','received','verified','Kondisi area tunggu diverifikasi bersama pengelola pelabuhan.','50000000-0000-0000-0000-000000000001','2026-11-25T08:00:00Z'),
  ('72000000-0000-0000-0000-000000000014','70000000-0000-0000-0000-000000000006','verified','in_progress','Kontraktor sedang memasang 4 unit tenda kanopi tambahan dan kursi tunggu sementara.','50000000-0000-0000-0000-000000000001','2026-11-26T09:20:00Z'),

  ('72000000-0000-0000-0000-000000000015','70000000-0000-0000-0000-000000000007',NULL,'received','Laporan warga terkait debu pengerjaan koridor Amlapura — Candidasa.',NULL,'2026-11-26T11:10:00Z'),
  ('72000000-0000-0000-0000-000000000016','70000000-0000-0000-0000-000000000007','received','verified','Kontraktor diinstruksikan menjadwalkan tangki penyiram jalan 2 kali sehari.','50000000-0000-0000-0000-000000000001','2026-11-27T16:00:00Z'),

  ('72000000-0000-0000-0000-000000000017','70000000-0000-0000-0000-000000000008',NULL,'received','Laporan masuk dari petani Subak Peliatan Hilir.',NULL,'2026-11-21T07:30:00Z'),
  ('72000000-0000-0000-0000-000000000018','70000000-0000-0000-0000-000000000008','received','verified','Terverifikasi bersama pekaseh subak setempat.','50000000-0000-0000-0000-000000000001','2026-11-22T08:15:00Z'),
  ('72000000-0000-0000-0000-000000000019','70000000-0000-0000-0000-000000000008','verified','in_progress','Pemasangan pipa bypass pengalihan air sementara sedang dikerjakan agar irigasi tetap mengalir.','50000000-0000-0000-0000-000000000001','2026-11-23T10:45:00Z'),

  ('72000000-0000-0000-0000-000000000020','70000000-0000-0000-0000-000000000009',NULL,'received','Laporan masuk terkait transparansi papan proyek dan adendum anggaran.',NULL,'2026-12-01T09:05:00Z'),

  ('72000000-0000-0000-0000-000000000021','70000000-0000-0000-0000-000000000010',NULL,'received','Laporan lampu PJU padam di Jl. Hang Tuah.',NULL,'2026-11-10T18:20:00Z'),
  ('72000000-0000-0000-0000-000000000022','70000000-0000-0000-0000-000000000010','received','in_progress','Tim pemeliharaan masa garansi memeriksa modul driver LED tiang 42.','50000000-0000-0000-0000-000000000001','2026-11-11T10:00:00Z'),
  ('72000000-0000-0000-0000-000000000023','70000000-0000-0000-0000-000000000010','in_progress','resolved','Modul driver LED diganti dalam masa pemeliharaan dan lampu kembali menyala normal.','50000000-0000-0000-0000-000000000001','2026-11-13T14:00:00Z'),

  ('72000000-0000-0000-0000-000000000024','70000000-0000-0000-0000-000000000011',NULL,'received','Laporan diterima sistem.',NULL,'2026-11-15T10:00:00Z'),
  ('72000000-0000-0000-0000-000000000025','70000000-0000-0000-0000-000000000011','received','rejected','Lokasi gang perumahan berada di luar lingkup kontrak proyek koridor provinsi; telah diteruskan ke kelurahan setempat.','50000000-0000-0000-0000-000000000001','2026-11-17T11:30:00Z'),

  ('72000000-0000-0000-0000-000000000026','70000000-0000-0000-0000-000000000012',NULL,'received','Laporan masuk dari warga pesisir Pengambengan.',NULL,'2026-11-28T16:15:00Z'),
  ('72000000-0000-0000-0000-000000000027','70000000-0000-0000-0000-000000000012','received','verified','Masuk jadwal inspeksi masa pemeliharaan bersama kontraktor PT Barat Nusantara Konstruksi.','50000000-0000-0000-0000-000000000001','2026-11-29T10:00:00Z'),

  ('72000000-0000-0000-0000-000000000028','70000000-0000-0000-0000-000000000013',NULL,'received','Laporan kemacetan proyek Canggu masuk.',NULL,'2026-11-28T17:10:00Z'),
  ('72000000-0000-0000-0000-000000000029','70000000-0000-0000-0000-000000000013','received','verified','Koordinasi dengan Dishub Badung selesai.','50000000-0000-0000-0000-000000000002','2026-11-28T20:00:00Z'),
  ('72000000-0000-0000-0000-000000000030','70000000-0000-0000-0000-000000000013','verified','in_progress','Empat petugas pengatur lalu lintas ditempatkan pada jam sibuk sore.','50000000-0000-0000-0000-000000000002','2026-11-29T09:00:00Z'),

  ('72000000-0000-0000-0000-000000000031','70000000-0000-0000-0000-000000000014',NULL,'received','Laporan penutup gorong-gorong Singaraja masuk.',NULL,'2026-11-30T14:20:00Z'),

  ('72000000-0000-0000-0000-000000000032','70000000-0000-0000-0000-000000000015',NULL,'received','Masukan marka parkir ambulans diterima.',NULL,'2026-11-08T08:45:00Z'),
  ('72000000-0000-0000-0000-000000000033','70000000-0000-0000-0000-000000000015','received','in_progress','Pengecatan marka jalur ambulans dijadwalkan.','50000000-0000-0000-0000-000000000001','2026-11-09T11:00:00Z'),
  ('72000000-0000-0000-0000-000000000034','70000000-0000-0000-0000-000000000015','in_progress','resolved','Marka kuning larangan parkir dan rambu ambulans telah terpasang.','50000000-0000-0000-0000-000000000001','2026-11-11T15:00:00Z'),

  ('72000000-0000-0000-0000-000000000035','70000000-0000-0000-0000-000000000016',NULL,'received','Laporan pagar seng proyek Alun-Alun Bangli masuk.',NULL,'2026-11-29T07:50:00Z'),
  ('72000000-0000-0000-0000-000000000036','70000000-0000-0000-0000-000000000016','received','verified','Kontraktor diminta memperkuat tiang penyangga pagar seng hari ini.','50000000-0000-0000-0000-000000000001','2026-11-30T11:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 11. Feedbacks (18 Rows: 13 on Dinas PUPR Provinsi Bali — 7 replied, 6 open + 5 Other)
-- ============================================================================
INSERT INTO public.feedbacks (
  id, project_id, user_id, content, response, responded_by, created_at, updated_at
) VALUES
  -- 7 Replied on PUPR Provinsi Bali
  ('80000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000004','50000000-0000-0000-0000-000000000010','Penataan trotoar dengan batu paras sudah sangat rapi. Mohon dipastikan ramp kursi roda di setiap persimpangan tidak terhalang tiang.','Terima kasih atas masukannya. Seluruh titik ramp disabilitas masuk dalam daftar pemeriksaan akhir bersama konsultan pengawas.','50000000-0000-0000-0000-000000000001','2026-11-22T09:20:00Z','2026-11-23T11:05:00Z'),
  ('80000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000008','50000000-0000-0000-0000-000000000009','Aliran air bersih SPAM Selemadeg sangat membantu desa kami saat kemarau. Terima kasih!','Terima kasih atas apresiasinya. Kami bersama pengelola SPAM desa akan terus menjaga kualitas dan kontinuitas aliran air.','50000000-0000-0000-0000-000000000001','2026-11-04T08:10:00Z','2026-11-05T09:40:00Z'),
  ('80000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000009','50000000-0000-0000-0000-000000000005','Jalur sepeda Renon — Sanur kini jauh lebih aman untuk pesepeda pagi.','Terima kasih, mohon bersama-sama menjaga jalur sepeda agar bebas dari parkir liar.','50000000-0000-0000-0000-000000000001','2026-10-12T07:30:00Z','2026-10-13T10:00:00Z'),
  ('80000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000005','50000000-0000-0000-0000-000000000006','Apakah dermaga Sampalan baru nanti menyediakan ruang laktasi dan toilet difabel?','Benar, desain gedung terminal baru Pelabuhan Sampalan sudah mencakup ruang laktasi dan 2 unit toilet ramah disabilitas.','50000000-0000-0000-0000-000000000001','2026-11-14T11:00:00Z','2026-11-15T14:20:00Z'),
  ('80000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000006','50000000-0000-0000-0000-000000000011','Pengaspalan di tikungan Candidasa sudah terasa jauh lebih mulus. Mohon cat marka segera dipasang.','Pengecatan marka termoplastik akan dilakukan segera setelah seluruh segmen hotmix rampung bulan depan.','50000000-0000-0000-0000-000000000001','2026-11-19T13:15:00Z','2026-11-20T09:00:00Z'),
  ('80000000-0000-0000-0000-000000000006','40000000-0000-0000-0000-000000000010','50000000-0000-0000-0000-000000000012','Tanggul abrasi Pengambengan membuat pemukiman nelayan kami lebih tenang saat ombak besar.','Syukurlah manfaatnya langsung dirasakan warga. Pengawasan berkala tetap dilakukan selama masa pemeliharaan.','50000000-0000-0000-0000-000000000001','2026-10-24T15:40:00Z','2026-10-25T11:15:00Z'),
  ('80000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000007','50000000-0000-0000-0000-000000000008','Pintu air baru di saluran subak memudahkan pembagian air antar tempek.','Terima kasih atas dukungannya. Pelatihan operasional pintu air juga diberikan kepada pengurus subak.','50000000-0000-0000-0000-000000000001','2026-11-18T09:50:00Z','2026-11-19T10:30:00Z'),

  -- 6 Open (Awaiting Reply) on PUPR Provinsi Bali
  ('80000000-0000-0000-0000-000000000008','40000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000011','Kapan target penyelesaian segmen timur dekat simpang Teuku Umar? Kami berharap selesai sebelum puncak musim hujan Januari.',NULL,NULL,'2026-11-29T16:40:00Z','2026-11-29T16:40:00Z'),
  ('80000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000008','Apakah jalur Kintamani — Penelokan akan ditutup total saat pengaspalan hotmix berlangsung?',NULL,NULL,'2026-11-30T10:15:00Z','2026-11-30T10:15:00Z'),
  ('80000000-0000-0000-0000-000000000010','40000000-0000-0000-0000-000000000003','50000000-0000-0000-0000-000000000006','Mohon diumumkan perkiraan tanggal uji beban dan pembukaan resmi Jembatan Sangsit.',NULL,NULL,'2026-12-01T08:00:00Z','2026-12-01T08:00:00Z'),
  ('80000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000011','50000000-0000-0000-0000-000000000009','Apakah warga desa sekitar Embung Negara akan dilibatkan sebagai tenaga kerja lokal saat konstruksi 2027?',NULL,NULL,'2026-12-01T11:25:00Z','2026-12-01T11:25:00Z'),
  ('80000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000012','50000000-0000-0000-0000-000000000005','Apakah Dusun Yeh Kori masuk dalam daftar 7 desa penerima layanan SPAM Abang 2027?',NULL,NULL,'2026-12-02T09:10:00Z','2026-12-02T09:10:00Z'),
  ('80000000-0000-0000-0000-000000000013','40000000-0000-0000-0000-000000000004','50000000-0000-0000-0000-000000000007','Mohon ditambahkan tempat sampah terpilah di sepanjang trotoar baru Seminyak.',NULL,NULL,'2026-12-02T14:00:00Z','2026-12-02T14:00:00Z'),

  -- 5 Feedbacks on Other Agencies
  ('80000000-0000-0000-0000-000000000014','40000000-0000-0000-0000-000000000013','50000000-0000-0000-0000-000000000007','Semoga pelebaran shortcut Canggu bisa segera mengurangi kemacetan sore.',NULL,NULL,'2026-11-27T18:00:00Z','2026-11-27T18:00:00Z'),
  ('80000000-0000-0000-0000-000000000015','40000000-0000-0000-0000-000000000014','50000000-0000-0000-0000-000000000006','Flap gate di Singaraja sangat diperlukan agar air pasang tidak naik ke jalan.','Terima kasih, uji fungsi flap gate sedang dilakukan minggu ini.','50000000-0000-0000-0000-000000000003','2026-11-25T10:00:00Z','2026-11-26T09:00:00Z'),
  ('80000000-0000-0000-0000-000000000016','40000000-0000-0000-0000-000000000015','50000000-0000-0000-0000-000000000010','Ruang IGD Puskesmas Sukawati I sekarang sangat bersih dan cepat pelayanannya.',NULL,NULL,'2026-11-12T09:30:00Z','2026-11-12T09:30:00Z'),
  ('80000000-0000-0000-0000-000000000017','40000000-0000-0000-0000-000000000016','50000000-0000-0000-0000-000000000012','Kami tidak sabar melihat Alun-Alun Bangli selesai untuk pentas seni lokal.',NULL,NULL,'2026-11-28T15:00:00Z','2026-11-28T15:00:00Z'),
  ('80000000-0000-0000-0000-000000000018','40000000-0000-0000-0000-000000000017','50000000-0000-0000-0000-000000000005','Mohon rencana rekayasa lalu lintas selama pembangunan Underpass Jimbaran disosialisasikan jauh hari.',NULL,NULL,'2026-11-30T11:45:00Z','2026-11-30T11:45:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 12. Activity Logs (20 Realistic Audit Entries)
-- ============================================================================
INSERT INTO public.activity_logs (id, actor_id, action, entity_type, entity_id, metadata, created_at) VALUES
  ('90000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000004','verify_agency','agency','30000000-0000-0000-0000-000000000001','{"agency":"Dinas PUPR Provinsi Bali","status":"verified"}'::JSONB,'2026-01-12T08:05:00Z'),
  ('90000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000004','verify_agency','agency','30000000-0000-0000-0000-000000000002','{"agency":"Dinas PUPR Kabupaten Badung","status":"verified"}'::JSONB,'2026-01-14T08:10:00Z'),
  ('90000000-0000-0000-0000-000000000003','50000000-0000-0000-0000-000000000001','create_project','project','40000000-0000-0000-0000-000000000001','{"code":"BLI-DPS-2026-004"}'::JSONB,'2026-03-01T09:00:00Z'),
  ('90000000-0000-0000-0000-000000000004','50000000-0000-0000-0000-000000000001','create_project','project','40000000-0000-0000-0000-000000000002','{"code":"BLI-BGL-2026-011"}'::JSONB,'2026-02-15T09:00:00Z'),
  ('90000000-0000-0000-0000-000000000005','50000000-0000-0000-0000-000000000001','create_project','project','40000000-0000-0000-0000-000000000003','{"code":"BLI-BLL-2026-019"}'::JSONB,'2026-01-20T09:00:00Z'),
  ('90000000-0000-0000-0000-000000000006','50000000-0000-0000-0000-000000000001','create_project','project','40000000-0000-0000-0000-000000000004','{"code":"BLI-BDG-2026-014"}'::JSONB,'2026-04-01T09:00:00Z'),
  ('90000000-0000-0000-0000-000000000007','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000008','{"progress":100}'::JSONB,'2026-10-28T13:05:00Z'),
  ('90000000-0000-0000-0000-000000000008','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000009','{"progress":100}'::JSONB,'2026-09-28T15:35:00Z'),
  ('90000000-0000-0000-0000-000000000009','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000010','{"progress":100}'::JSONB,'2026-10-14T13:10:00Z'),
  ('90000000-0000-0000-0000-000000000010','50000000-0000-0000-0000-000000000001','update_report_status','report','70000000-0000-0000-0000-000000000005','{"status":"resolved"}'::JSONB,'2026-11-05T14:35:00Z'),
  ('90000000-0000-0000-0000-000000000011','50000000-0000-0000-0000-000000000001','update_report_status','report','70000000-0000-0000-0000-000000000010','{"status":"resolved"}'::JSONB,'2026-11-13T14:05:00Z'),
  ('90000000-0000-0000-0000-000000000012','50000000-0000-0000-0000-000000000001','update_report_status','report','70000000-0000-0000-0000-000000000011','{"status":"rejected"}'::JSONB,'2026-11-17T11:35:00Z'),
  ('90000000-0000-0000-0000-000000000013','50000000-0000-0000-0000-000000000001','reply_feedback','feedback','80000000-0000-0000-0000-000000000001','{"project":"BLI-BDG-2026-014"}'::JSONB,'2026-11-23T11:10:00Z'),
  ('90000000-0000-0000-0000-000000000014','50000000-0000-0000-0000-000000000001','update_budget','project','40000000-0000-0000-0000-000000000003','{"realization":10290000000,"overrun":true}'::JSONB,'2026-11-26T15:15:00Z'),
  ('90000000-0000-0000-0000-000000000015','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000002','{"progress":55}'::JSONB,'2026-11-27T11:35:00Z'),
  ('90000000-0000-0000-0000-000000000016','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000001','{"progress":42}'::JSONB,'2026-11-28T14:25:00Z'),
  ('90000000-0000-0000-0000-000000000017','50000000-0000-0000-0000-000000000001','update_report_status','report','70000000-0000-0000-0000-000000000002','{"status":"verified"}'::JSONB,'2026-11-28T13:50:00Z'),
  ('90000000-0000-0000-0000-000000000018','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000004','{"progress":76}'::JSONB,'2026-11-29T16:05:00Z'),
  ('90000000-0000-0000-0000-000000000019','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000005','{"progress":68}'::JSONB,'2026-12-01T14:05:00Z'),
  ('90000000-0000-0000-0000-000000000020','50000000-0000-0000-0000-000000000001','update_progress','project','40000000-0000-0000-0000-000000000007','{"progress":58}'::JSONB,'2026-12-03T11:15:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 13. System Settings (5 Rows)
-- ============================================================================
INSERT INTO public.system_settings (id, key, value) VALUES
  ('95000000-0000-0000-0000-000000000001','ai_moderation_enabled','{"enabled": true, "fallback_mode": "manual_review", "description": "Aktifkan moderasi awal laporan masyarakat berbasis OpenRouter dengan fallback manual."}'::JSONB),
  ('95000000-0000-0000-0000-000000000002','maintenance_mode','{"enabled": false, "message": "", "description": "Mode pemeliharaan platform SOROT Bali."}'::JSONB),
  ('95000000-0000-0000-0000-000000000003','risk_thresholds','{"behind_schedule_gap": 15, "budget_progress_mismatch": 25, "description": "Ambang batas rumus deteksi risiko keterlambatan dan anomali anggaran."}'::JSONB),
  ('95000000-0000-0000-0000-000000000004','max_upload_size_bytes','{"bytes": 5242880, "description": "Batas maksimum ukuran file unggahan bukti lapangan dan dokumen instansi (5 MB)."}'::JSONB),
  ('95000000-0000-0000-0000-000000000005','demo_mode_notice','{"enabled": true, "region_scope": "Provinsi Bali", "description": "Informasi cakupan wilayah dan ketersediaan akun demo penjurian Techomfest 2026."}'::JSONB)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value;
