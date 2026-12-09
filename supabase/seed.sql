-- ============================================================================
-- SOROT — Platform Transparansi Pembangunan Bali (Techomfest 2026)
-- Seed Data: Bali Regions, Categories, Agencies, Projects, Updates & Settings
-- Safe to re-run (idempotent via ON CONFLICT DO NOTHING / WHERE NOT EXISTS)
-- ============================================================================

-- 1. Regions: Provinsi Bali + 9 Kabupaten/Kota + Representative Kecamatan
INSERT INTO public.regions (id, name, code, type, parent_id) VALUES
  -- Province
  ('10000000-0000-0000-0000-000000000001', 'Provinsi Bali', '51', 'province', NULL),

  -- 8 Regencies + 1 City (Exact 9 Bali administrative divisions)
  ('10000000-0000-0000-0000-000000000011', 'Kabupaten Jembrana', '51.01', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000012', 'Kabupaten Tabanan', '51.02', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000013', 'Kabupaten Badung', '51.03', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000014', 'Kabupaten Gianyar', '51.04', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000015', 'Kabupaten Klungkung', '51.05', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000016', 'Kabupaten Bangli', '51.06', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000017', 'Kabupaten Karangasem', '51.07', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000018', 'Kabupaten Buleleng', '51.08', 'regency', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000019', 'Kota Denpasar', '51.71', 'city', '10000000-0000-0000-0000-000000000001'),

  -- Representative Districts (Kecamatan)
  ('10000000-0000-0000-0000-000000000101', 'Kecamatan Negara', '51.01.01', 'district', '10000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000102', 'Kecamatan Selemadeg', '51.02.01', 'district', '10000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000103', 'Kecamatan Kuta', '51.03.01', 'district', '10000000-0000-0000-0000-000000000013'),
  ('10000000-0000-0000-0000-000000000104', 'Kecamatan Ubud', '51.04.05', 'district', '10000000-0000-0000-0000-000000000014'),
  ('10000000-0000-0000-0000-000000000105', 'Kecamatan Nusa Penida', '51.05.01', 'district', '10000000-0000-0000-0000-000000000015'),
  ('10000000-0000-0000-0000-000000000106', 'Kecamatan Kintamani', '51.06.04', 'district', '10000000-0000-0000-0000-000000000016'),
  ('10000000-0000-0000-0000-000000000107', 'Kecamatan Karangasem', '51.07.04', 'district', '10000000-0000-0000-0000-000000000017'),
  ('10000000-0000-0000-0000-000000000108', 'Kecamatan Sawan', '51.08.07', 'district', '10000000-0000-0000-0000-000000000018'),
  ('10000000-0000-0000-0000-000000000109', 'Kecamatan Denpasar Barat', '51.71.03', 'district', '10000000-0000-0000-0000-000000000019')
ON CONFLICT (code) DO NOTHING;

-- 2. Project Categories (6 Categories)
INSERT INTO public.project_categories (id, name, description) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Jalan & Jembatan', 'Pembangunan, pelebaran, preservasi ruas jalan, dan rehabilitasi jembatan penghubung daerah.'),
  ('20000000-0000-0000-0000-000000000002', 'Drainase', 'Normalisasi saluran perkotaan, gorong-gorong, dan infrastruktur pengendalian banjir.'),
  ('20000000-0000-0000-0000-000000000003', 'Fasilitas Umum', 'Pedestrian ramah disabilitas, taman publik, pelabuhan rakyat, dan ruang terbuka masyarakat.'),
  ('20000000-0000-0000-0000-000000000004', 'Pendidikan & Kesehatan', 'Renovasi ruang kelas sekolah negeri, puskesmas pembantu, dan fasilitas layanan kesehatan.'),
  ('20000000-0000-0000-0000-000000000005', 'Air Bersih & Sanitasi', 'Jaringan perpipaan SPAM pedesaan, reservoir air baku, dan pengelolaan sanitasi komunal.'),
  ('20000000-0000-0000-0000-000000000006', 'Irigasi & Sumber Daya Air', 'Pembangunan embung, jaringan irigasi subak, dan penguatan tebing sungai.')
ON CONFLICT (name) DO NOTHING;

-- 3. Agencies (5 Verified + 1 Pending for Admin Verification Demo US-ADM-01/02)
INSERT INTO public.agencies (id, name, email, status, verification_document) VALUES
  ('30000000-0000-0000-0000-000000000001', 'Dinas PUPR Kota Denpasar', 'pupr@denpasarkota.go.id', 'verified', 'agency-docs/sk-pupr-denpasar-2026.pdf'),
  ('30000000-0000-0000-0000-000000000002', 'Dinas PUPR Kabupaten Badung', 'pupr@badungkab.go.id', 'verified', 'agency-docs/sk-pupr-badung-2026.pdf'),
  ('30000000-0000-0000-0000-000000000003', 'Dinas PUPR Perkim Kabupaten Bangli', 'pupr@banglikab.go.id', 'verified', 'agency-docs/sk-pupr-bangli-2026.pdf'),
  ('30000000-0000-0000-0000-000000000004', 'Dinas PUTR Kabupaten Buleleng', 'putr@bulelengkab.go.id', 'verified', 'agency-docs/sk-putr-buleleng-2026.pdf'),
  ('30000000-0000-0000-0000-000000000005', 'Dinas Kesehatan Kabupaten Gianyar', 'dinkes@gianyarkab.go.id', 'verified', 'agency-docs/sk-dinkes-gianyar-2026.pdf'),
  ('30000000-0000-0000-0000-000000000006', 'Dinas Perhubungan Kabupaten Klungkung', 'dishub@klungkungkab.go.id', 'pending', 'agency-docs/permohonan-dishub-klungkung-2026.pdf')
ON CONFLICT (email) DO NOTHING;

-- 4. Realistic Bali Public Projects (9 Projects: 3 Delayed/Anomalous, 3 Ongoing, 2 Completed, 1 Planned)
INSERT INTO public.projects (
  id, code, name, category_id, region_id, agency_id,
  budget_ceiling, realization, progress, status,
  contractor, start_date, end_date, latitude, longitude,
  funding_source, description, is_planned
) VALUES
  -- Delayed #1: Behind Schedule + Budget-Progress Mismatch (Denpasar)
  (
    '40000000-0000-0000-0000-000000000001',
    'BLI-DPS-2026-004',
    'Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol',
    '20000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000019',
    '30000000-0000-0000-0000-000000000001',
    12400000000.00, 8556000000.00, 42.00, 'delayed',
    'PT Bali Karya Infrastruktur',
    '2026-03-01', '2027-01-31', -8.6785, 115.1965,
    'APBD Kota Denpasar 2026',
    'Normalisasi dan peningkatan kapasitas saluran drainase utama sepanjang 2,4 km pada koridor Jl. Imam Bonjol untuk mengurangi genangan musiman.',
    FALSE
  ),
  -- Delayed #2: Behind Schedule (Bangli)
  (
    '40000000-0000-0000-0000-000000000002',
    'BLI-BGL-2026-011',
    'Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan',
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000016',
    '30000000-0000-0000-0000-000000000003',
    18750000000.00, 11625000000.00, 55.00, 'delayed',
    'PT Surya Mandiri Konstruksi',
    '2026-02-15', '2027-01-15', -8.2822, 115.3638,
    'DAK Fisik & APBD Kabupaten Bangli 2026',
    'Pelebaran bahu jalan, pengaspalan ulang hotmix, dan penguatan tebing pengaman sepanjang 4,1 km jalur wisata dan distribusi pertanian Kintamani.',
    FALSE
  ),
  -- Delayed #3: Budget Overrun + Past Deadline (Buleleng)
  (
    '40000000-0000-0000-0000-000000000003',
    'BLI-BLL-2026-019',
    'Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan',
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000018',
    '30000000-0000-0000-0000-000000000004',
    9800000000.00, 10150000000.00, 71.00, 'delayed',
    'CV Singaraja Bangun Persada',
    '2026-01-20', '2026-11-15', -8.0894, 115.1342,
    'APBD Kabupaten Buleleng 2026',
    'Penggantian struktur gelagar jembatan dan penguatan abutment sungai untuk memperlancar arus logistik Bali Utara.',
    FALSE
  ),
  -- Ongoing #1 (Badung)
  (
    '40000000-0000-0000-0000-000000000004',
    'BLI-BDG-2026-014',
    'Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta',
    '20000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000013',
    '30000000-0000-0000-0000-000000000002',
    24500000000.00, 17885000000.00, 76.00, 'ongoing',
    'PT Dewata Nusa Karya',
    '2026-04-01', '2027-02-28', -8.6913, 115.1682,
    'APBD Kabupaten Badung 2026',
    'Pembangunan jalur pejalan kaki ramah disabilitas, ducting utilitas bawah tanah, serta penerangan jalan hemat energi.',
    FALSE
  ),
  -- Ongoing #2 (Gianyar)
  (
    '40000000-0000-0000-0000-000000000005',
    'BLI-GYR-2026-007',
    'Revitalisasi Puskesmas Pembantu & Ruang Layanan Ibu Anak Ubud',
    '20000000-0000-0000-0000-000000000004',
    '10000000-0000-0000-0000-000000000014',
    '30000000-0000-0000-0000-000000000005',
    6900000000.00, 5244000000.00, 81.00, 'ongoing',
    'PT Griya Medika Konstruksi',
    '2026-04-15', '2027-01-30', -8.5069, 115.2625,
    'DAK Kesehatan & APBD Gianyar 2026',
    'Renovasi gedung layanan rawat jalan, instalasi pengolahan limbah medis, dan penambahan ruang bersalin standar nasional.',
    FALSE
  ),
  -- Completed #1 (Tabanan)
  (
    '40000000-0000-0000-0000-000000000006',
    'BLI-TAB-2026-009',
    'Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg',
    '20000000-0000-0000-0000-000000000005',
    '10000000-0000-0000-0000-000000000012',
    '30000000-0000-0000-0000-000000000002',
    8200000000.00, 8036000000.00, 100.00, 'completed',
    'CV Tirta Buana Bali',
    '2026-01-10', '2026-10-30', -8.5094, 115.0086,
    'APBD Kabupaten Tabanan 2026',
    'Pemasangan jaringan distribusi air bersih sepanjang 11,2 km dan reservoir berkapasitas 300 m3 untuk 1.450 sambungan rumah.',
    FALSE
  ),
  -- Completed #2 (Karangasem)
  (
    '40000000-0000-0000-0000-000000000007',
    'BLI-KRS-2026-015',
    'Rehabilitasi Gedung Ruang Kelas Baru SDN 3 Amlapura',
    '20000000-0000-0000-0000-000000000004',
    '10000000-0000-0000-0000-000000000017',
    '30000000-0000-0000-0000-000000000005',
    4650000000.00, 4510500000.00, 100.00, 'completed',
    'PT Agung Pratama Sejahtera',
    '2026-02-01', '2026-10-15', -8.4488, 115.6126,
    'DAK Pendidikan 2026',
    'Pembangunan 6 ruang kelas baru tahan gempa, perpustakaan sekolah, dan fasilitas sanitasi siswa yang layak.',
    FALSE
  ),
  -- Ongoing #3 (Klungkung)
  (
    '40000000-0000-0000-0000-000000000008',
    'BLI-KLK-2026-006',
    'Peningkatan Dermaga Rakyat & Ruang Tunggu Pelabuhan Sampalan',
    '20000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000015',
    '30000000-0000-0000-0000-000000000001',
    15300000000.00, 9945000000.00, 68.00, 'ongoing',
    'PT Nusantara Maritim Konstruksi',
    '2026-05-01', '2027-03-31', -8.6742, 115.5614,
    'APBD Provinsi Bali & Klungkung 2026',
    'Penguatan struktur tambatan kapal cepat, pembangunan ruang tunggu penumpang, dan akses jalan pelabuhan Nusa Penida.',
    FALSE
  ),
  -- Planned #1 (Jembrana)
  (
    '40000000-0000-0000-0000-000000000009',
    'BLI-JMB-2026-022',
    'Pembangunan Embung & Saluran Irigasi Sekunder Negara',
    '20000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000011',
    '30000000-0000-0000-0000-000000000002',
    11100000000.00, 0.00, 0.00, 'planned',
    'Dalam Proses Tender',
    '2027-02-01', '2027-11-30', -8.3568, 114.6336,
    'APBD Kabupaten Jembrana 2027',
    'Pembangunan embung penampung air baku pertanian dan peningkatan saluran irigasi sekunder guna mendukung ketahanan pangan Bali Barat.',
    TRUE
  )
ON CONFLICT (code) DO NOTHING;

-- 5. Initial Project Progress Updates (Idempotent & Compliant with Progress Trigger)
INSERT INTO public.project_updates (id, project_id, progress, notes, updated_by)
SELECT v.id, v.project_id, v.progress, v.notes, NULL
FROM (
  VALUES
    (
      '50000000-0000-0000-0000-000000000001'::UUID,
      '40000000-0000-0000-0000-000000000001'::UUID,
      42.00::NUMERIC(5,2),
      'Pemasangan U-ditch segmen barat selesai 1,1 km; pengerjaan segmen timur tertunda karena relokasi utilitas kabel.'
    ),
    (
      '50000000-0000-0000-0000-000000000002'::UUID,
      '40000000-0000-0000-0000-000000000002'::UUID,
      55.00::NUMERIC(5,2),
      'Penguatan dinding penahan tanah selesai 2,3 km; pengaspalan lanjutan menunggu cuaca cerah di koridor Penelokan.'
    ),
    (
      '50000000-0000-0000-0000-000000000003'::UUID,
      '40000000-0000-0000-0000-000000000003'::UUID,
      71.00::NUMERIC(5,2),
      'Pemasangan gelagar baja rampung; penyesuaian struktur abutment memerlukan adendum waktu dan evaluasi biaya.'
    ),
    (
      '50000000-0000-0000-0000-000000000004'::UUID,
      '40000000-0000-0000-0000-000000000004'::UUID,
      76.00::NUMERIC(5,2),
      'Pemasangan batu paras dan ubin pemandu disabilitas pada koridor utama Seminyak mencapai 76% sesuai target.'
    ),
    (
      '50000000-0000-0000-0000-000000000005'::UUID,
      '40000000-0000-0000-0000-000000000005'::UUID,
      81.00::NUMERIC(5,2),
      'Finishing interior ruang layanan ibu dan anak serta instalasi IPAL medis memasuki tahap uji fungsi.'
    ),
    (
      '50000000-0000-0000-0000-000000000006'::UUID,
      '40000000-0000-0000-0000-000000000006'::UUID,
      100.00::NUMERIC(5,2),
      'Serah terima pertama (PHO) selesai 100%; aliran air bersih aktif melayani 1.450 sambungan rumah.'
    )
) AS v(id, project_id, progress, notes)
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_updates pu WHERE pu.id = v.id
);

-- 6. Initial System Settings
INSERT INTO public.system_settings (key, value) VALUES
  ('ai_moderation_enabled', '{"enabled": true, "provider": "openrouter"}'::JSONB),
  ('maintenance_mode', '{"enabled": false, "message": ""}'::JSONB),
  ('notifications', '{"email_enabled": true, "notify_on_risk_anomaly": true}'::JSONB),
  ('upload_limits', '{"max_file_size_bytes": 5242880, "max_files_per_report": 5}'::JSONB)
ON CONFLICT (key) DO NOTHING;

-- ============================================================================
-- 7. PANDUAN MEMASANGKAN 3 AKUN DEMO PENJURIAN (NFR-15)
-- ============================================================================
-- Langkah:
-- 1. Buat 3 user berikut melalui Supabase Dashboard -> Authentication -> Users
--    (centang "Auto Confirm User"):
--      a) warga.demo@sorot.id     | Password: DemoUser2026!
--      b) instansi.demo@sorot.id  | Password: DemoInstansi2026!
--      c) admin.demo@sorot.id     | Password: DemoAdmin2026!
--
-- 2. Trigger `on_auth_user_created` akan otomatis membuat baris di `public.profiles`
--    dengan role `'citizen'`. Setelah ketiga user terbuat, jalankan blok SQL di bawah
--    ini di SQL Editor untuk menetapkan role & instansi resminya:
--
-- UPDATE public.profiles
-- SET full_name = 'I Made Pratama (Warga Demo)', role = 'citizen', status = 'active'
-- WHERE email = 'warga.demo@sorot.id';
--
-- UPDATE public.profiles
-- SET full_name = 'Petugas Dinas PUPR Denpasar', role = 'government', status = 'active',
--     agency_id = '30000000-0000-0000-0000-000000000001'
-- WHERE email = 'instansi.demo@sorot.id';
--
-- UPDATE public.profiles
-- SET full_name = 'Super Admin SOROT Bali', role = 'admin', status = 'active', agency_id = NULL
-- WHERE email = 'admin.demo@sorot.id';
-- ============================================================================
