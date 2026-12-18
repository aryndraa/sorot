# SOROT — Platform Transparansi & Pengawasan Pembangunan Publik Provinsi Bali

**SOROT** adalah aplikasi web transparansi, akuntabilitas anggaran, dan pengawasan partisipatif pembangunan publik terintegrasi yang menghubungkan **Masyarakat**, **Instansi Pemerintah (OPD Pelaksana)**, dan **Pengawas (Super Admin)** di seluruh **9 Kabupaten/Kota dan 57 Kecamatan Provinsi Bali**.

Dikembangkan secara orisinal untuk **Web Application Competition — TECHCOMFEST 2027** (_UKM Polytechnic Computer Club, Politeknik Negeri Semarang_).

- **Tema Utama:** _"CHAMPIONS OF THE DEEP: Pioneer of Ultimate Tech Core"_
- **Sub-Tema:** **Sub-Tema 1 — Smart Governance & Public Service** (_Web Innovation for Efficient and Transparent Public Services_)
- **Fokus SDGs:** **SDG 16 — Peace, Justice, and Strong Institutions** _(Membangun institusi publik yang efektif, transparan, akuntabel, dan partisipatif)_

### Tautan Pengumpulan Karya

- **Website Live (Hosting):** `[Masukkan URL Live Hosting Vercel Anda di sini]`
- **Video Demonstrasi (Google Drive):** `[Masukkan Tautan Google Drive Viewer Anda di sini]`

---

## 1. Tentang Proyek

Pembangunan infrastruktur daerah mengelola anggaran publik bernilai miliaran hingga triliunan rupiah setiap tahunnya. **SOROT** hadir sebagai ekosistem pengawasan siklus proyek daerah (_closed-loop civic oversight_) — mulai dari tahap **Pra-Konstruksi (Rencana)**, **Pelaksanaan & Pencairan Anggaran**, hingga **Pelaporan Lapangan & Masa Pemeliharaan** — agar masyarakat tidak lagi sekadar menebak-nebak dari balik papan proyek, melainkan dapat mengawal pembangunan berbasis data yang terbuka dan terverifikasi.

---

## 2. Permasalahan (_Problem_)

1. **Kesenjangan Informasi Proyek & Anggaran bagi Masyarakat Awam**
   Di lapangan, warga umumnya hanya melihat papan proyek yang minim informasi. Dokumen anggaran dan kontrak teknis sulit dijangkau masyarakat awam, sehingga warga tidak mengetahui visi proyek sejak awal, rincian penggunaan anggaran maupun adendum/revisi pagu di tengah jalan, serta apakah progres fisik benar-benar berjalan sesuai jadwal rencana.
2. **Laporan Warga Salah Sasaran & Menguap Tanpa Kepastian**
   Ketika pengerjaan proyek mengganggu keselamatan atau kenyamanan warga sekitar (seperti galian terbuka tanpa rambu, material berceceran di jalan, atau proyek melampaui tenggat), masyarakat sering bingung harus melapor ke instansi mana akibat tumpang tindih kewenangan dinas, serta tidak memiliki sarana pelacakan tindak lanjut yang transparan.
3. **Klaim Penyelesaian Sepihak & Minimnya Pemisahan Wewenang Pengawasan**
   Pembaruan progres proyek maupun klaim penyelesaian keluhan warga rawan dilakukan sepihak dari balik meja tanpa bukti perbaikan nyata di lapangan, sementara sistem pengawasan internal membutuhkan pemisahan wewenang (_separation of duties_) agar pengawas dapat memantau anomali lintas instansi tanpa dapat memanipulasi angka teknis milik dinas pelaksana.

---

## 3. Solusi yang Ditawarkan (_Solution_)

| Permasalahan                                               | Solusi Inti pada SOROT                                                                                                                                                                                                                                                                                                                                                                                                               |
| :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Informasi proyek & anggaran sulit dipahami awam**        | **Portal Publik Tanpa Login & Peta Interaktif 2 Mode:** Menyajikan statistik serapan anggaran se-Bali, peta titik koordinat proyek & peta _choropleth_ sebaran pagu dari kabupaten/kota hingga kecamatan, ringkasan pos belanja + dokumen resmi (**RAB, DPA, Laporan Realisasi, Adendum**), linimasa foto tahapan, serta **Asisten AI Proyek** untuk membantu warga memahami detail proyek.                                          |
| **Sulit menilai proyek tepat waktu atau bermasalah**       | **Deteksi Anomali Objektif (`calculateProjectRisk`):** Membandingkan **Progres Fisik Aktual vs Target Jadwal** dan **Serapan Dana vs Progres Fisik** secara matematis untuk mendeteksi 4 indikator risiko (_terlambat dari jadwal ≥15%_, _serapan timpang terhadap fisik ≥25%_, _melewati tenggat_, dan _realisasi melebihi pagu_).                                                                                                  |
| **Laporan salah meja dinas & tanpa tindak lanjut jelas**   | **Pelaporan Terikat Proyek & Bukti Foto _Before–After_:** Laporan warga langsung terikat pada lokasi proyek terkait sehingga otomatis masuk ke antrean dinas pemilik kontrak. Warga memperoleh **Pelacakan Tiket Transparan**, dan petugas dinas **wajib mengunggah foto bukti perbaikan lapangan** untuk mengubah status laporan menjadi _Selesai_.                                                                                 |
| **Potensi manipulasi progres & akun instansi tidak valid** | **Proteksi Anti-Manipulasi, Verifikasi SK Privat & _AI Risk Oversight_ Read-Only:** Trigger PostgreSQL mencegah penurunan angka progres aktif secara sepihak. Super Admin memverifikasi dokumen **SK resmi** instansi baru dari bucket privat, memonitor pengguna & memoderasi spam, serta memantau proyek berisiko se-Bali dengan **AI Risk Oversight** dalam mode **100% Read-Only** yang dikunci oleh _Row-Level Security (RLS)_. |

---

## 4. Akun Demo Penjurian

Dewan Juri dapat langsung menguji ketiga peran terautentikasi hanya dalam **1 klik** menggunakan fitur **Pemilih Akun Demo** pada halaman `/login` (maupun tombol akses demo pada gerbang `/government` dan `/admin`), atau masuk secara manual menggunakan kredensial berikut:

| Peran Pengguna                      | Identitas Akun Demo      | Email                    | Kata Sandi          | Halaman Tujuan             |
| :---------------------------------- | :----------------------- | :----------------------- | :------------------ | :------------------------- |
| **Masyarakat Umum (Public)**        | Pengunjung Publik        | _Tanpa Login_            | _Tanpa Login_       | `/` · `/map` · `/projects` |
| **Warga Terdaftar (User)**          | Warga Bali               | `warga.demo@sorot.id`    | `DemoUser2026!`     | `/user/dashboard`          |
| **Instansi Pelaksana (Government)** | Dinas PUPR Provinsi Bali | `instansi.demo@sorot.id` | `DemoInstansi2026!` | `/government/dashboard`    |
| **Pengawas (Super Admin)**          | Super Admin SOROT Bali   | `admin.demo@sorot.id`    | `DemoAdmin2026!`    | `/admin/dashboard`         |

---

## 5. Panduan Alur Demo (_Userflow_) per Peran

### A. Alur Masyarakat Umum (_Public — Tanpa Login_)

1. **Eksplorasi Makro & Peta (`/`, `/map`):** Tinjau statistik pembangunan dan laporan serapan anggaran Bali di Beranda, lalu buka **Peta Proyek** untuk berpindah antara **Mode Titik Proyek** dan **Mode Sebaran Anggaran** (klik salah satu kabupaten/kota untuk melihat rincian hingga tingkat kecamatan).
2. **Audit Detail Proyek (`/projects`, `/projects/[kode]`):** Buka salah satu proyek (mis. `BLI-DPS-2026-004`), amati perbandingan **Progres Aktual vs Target Jadwal** dan indikator anomali, buka tab **Anggaran** (rincian kategori belanja, riwayat pencairan termin, riwayat adendum pagu, serta dokumen RAB/DPA), tab **Linimasa**, tab **Masukan**, atau gunakan **Asisten AI Proyek** untuk bertanya seputar data proyek tersebut.
3. **Katalog Pra-Konstruksi & Berita (`/planned`, `/news`):** Pantau daftar rencana proyek sebelum tahap konstruksi serta baca kabar perkembangan pembangunan daerah.

### B. Alur Warga Terdaftar (_User — `/user/*`_)

1. **Masuk Akun Warga:** Buka `/login` dan pilih akun demo **Warga Bali** (`warga.demo@sorot.id`).
2. **Kirim Masukan atau Laporan Kendala:** Dari halaman detail proyek aktif (`/projects/[kode]`), gunakan **Berikan Masukan** untuk diskusi/pertanyaan terbuka, atau klik **Laporkan Kendala Proyek** (`/user/reports/create`) — lokasi dan peta proyek otomatis terkunci presisi ke proyek terpilih, lalu pilih kategori resmi, isi kronologi, dan unggah foto kondisi awal.
3. **Pantau Tiket & Bukti Penanganan (`/user/reports`, `/user/reports/[id]`):** Lacak tahapan penanganan dinas secara kronologis dan bandingkan **Dokumentasi Foto Pelapor** dengan **Dokumentasi Tindak Lanjut Instansi**.

### C. Alur Instansi Pemerintah (_Government — `/government/*`_)

1. **Masuk Panel Instansi:** Masuk dengan akun demo **Dinas PUPR** (`instansi.demo@sorot.id`) _(perwakilan OPD baru juga dapat mengajukan pendaftaran mandiri beserta unggah PDF SK melalui `/register/agency`)_.
2. **Tindak Lanjuti Laporan & Masukan Warga (`/government/reports`, `/government/feedbacks`):** Buka laporan warga yang masuk, perbarui prioritas & status penanganan, tulis tanggapan resmi, dan **unggah foto bukti perbaikan lapangan** saat menandai laporan menjadi _Selesai_. Perubahan langsung tersinkron ke halaman Warga.
3. **Manajemen Proyek, Anggaran & Progres (`/government/projects`):** Kelola proyek yang menjadi kewenangan instansi (kode proyek unik otomatis & penentuan lokasi berbasis peta alamat), catat **Pencairan Termin** yang otomatis mengakumulasi realisasi anggaran beserta unggah PDF **RAB/DPA** (`/budget`), dan tambahkan **Update Progres Fisik** bertahap yang dikunci _anti-manipulasi_ (`/progress`).

### D. Alur Pengawas (_Super Admin — `/admin/*`_)

1. **Masuk Panel Super Admin:** Masuk dengan akun demo **Super Admin** (`admin.demo@sorot.id`).
2. **Verifikasi SK & Pemantauan Kinerja Instansi (`/admin/agencies/verification`, `/admin/agencies`):** Periksa dokumen SK pengajuan instansi baru melalui _Signed URL_ penyimpanan privat untuk diverifikasi/ditolak, serta pantau metrik kinerja, serapan anggaran, dan kepatuhan seluruh dinas terdaftar.
3. **Pengawasan Anomali Proyek & _AI Risk Oversight_ (`/admin/oversight`, `/admin/projects`):** Pantau proyek berisiko tertinggi lintas kabupaten/kota dengan dukungan analisis risiko AI. Sesuai prinsip pemisahan wewenang, akses proyek bagi Admin bersifat **100% Read-Only** (dikunci oleh RLS database).
4. **Monitoring Pengguna, Moderasi & Jejak Audit (`/admin/users`, `/admin/reports`, `/admin/news`, `/admin/activity-logs`):** Kelola status akun warga/petugas instansi, moderasi laporan spam (`hidden` otomatis disembunyikan dari antrean dinas), publikasikan artikel berita melalui _Rich Markdown Editor_, dan tinjau seluruh rekaman tindakan pada **Log Aktivitas**.

---

## 6. Teknologi yang Digunakan (_Tech Stack_)

- **Framework & Bahasa:** Next.js (App Router, Server Components & Server Actions), React, TypeScript (`strict`)
- **Styling & Sistem Desain Orisinal:** Tailwind CSS v4 (`@theme inline`), komponen primitif `shadcn/ui`, ikon `lucide-react`, animasi `motion`
  - **Identitas Visual:** _High-Contrast Editorial Monochrome & Signal Vermilion_ (`#FFFFFF`, `#F4F4F6`, `#0D0D0F`, `#E62E2D`) dalam **Single Light Theme** dengan tipografi `Manrope` dan `JetBrains Mono` (`tabular-nums`) — dirancang khusus dari nol **tanpa menggunakan template dashboard atau website builder**
- **Peta Geospasial & Visualisasi Data:** `Leaflet` & `React Leaflet` (dengan poligon GeoJSON resmi 9 Kabupaten/Kota dan 57 Kecamatan Provinsi Bali), `Recharts`, `@tanstack/react-table`
- **Database, Autentikasi, Keamanan & Penyimpanan:** **Supabase**
  - **PostgreSQL** (14+ tabel terelasi, 8 file migrasi terstruktur `0001`–`0008`, _database triggers_ validasi progres non-decreasing)
  - **Supabase Auth (`@supabase/ssr`)** dengan verifikasi sesi server `getClaims()` & _Role-Based Access Gate_
  - **Row-Level Security (RLS)** aktif pada seluruh tabel untuk mengisolasi data antar-warga, antar-instansi, dan mengunci hak _read-only_ pengawas
  - **Supabase Storage** (bucket publik `project-media`, `report-media`, `news-media` serta bucket privat `agency-docs` berbasis _Signed URL_ berbatas waktu)
- **Validasi & Kecerdasan Buatan (AI):** `Zod`, `React Hook Form`, `date-fns`, serta **Google Gemini API** (`gemini-3.5-flash-lite`) untuk _AI Project Risk Oversight_ dan _Asisten AI Proyek Publik_ (dilengkapi mekanisme _graceful fallback_ sehingga aplikasi tetap berjalan penuh apabila kuota/kunci AI tidak diaktifkan)

---

## 7. Kepatuhan Ketentuan Rulebook TECHCOMFEST 2027

1. **Orisinalitas & Larangan Template (Bab G.1, G.3, G.5):** Seluruh antarmuka, arsitektur layanan, skema database, dan sistem visual SOROT dirancang serta dikembangkan secara orisinal menggunakan Next.js dan Tailwind CSS tanpa _website builder_ (Wix/WordPress) maupun _template_ siap pakai.
2. **Keamanan Data & Pertanggungjawaban Penggunaan AI (Bab G.6):**
   - Seluruh akses data tunduk pada kebijakan **Row-Level Security (RLS)** PostgreSQL menggunakan sesi pengguna terautentikasi; aplikasi **tidak pernah** mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke sisi klien, menyembunyikan email pribadi warga pada diskusi publik, dan menyimpan dokumen SK instansi di bucket privat.
   - Pemanfaatan fitur AI di dalam produk maupun asisten pengembangan kode dipahami, diaudit, dan dapat dijelaskan serta dipertanggungjawabkan sepenuhnya pada tingkat kode sumber oleh seluruh anggota tim.
3. **Etika Data Simulasi (Bab G.5):** Data proyek, rincian nilai pagu/realisasi, dan nama perusahaan penyedia jasa kontraktor (`PT/CV`) pada berkas `supabase/seed.sql` merupakan simulasi realistis untuk keperluan demonstrasi kompetisi **TECHCOMFEST 2027**, bebas dari unsur SARA, pornografi, promosi komersial, maupun pelanggaran hukum.

---

## 8. Struktur Proyek & Menjalankan Secara Lokal (_Monorepo_)

Seluruh kode _frontend_, _server actions / API routes_, skema migrasi database, dan _seeder_ tergabung dalam satu repositori terpadu:

```text
sorot/
├── docs/                   # Dokumentasi arsitektur, PRD, standar desain, dan rencana uji QA
├── public/
│   ├── assets/images/      # Aset foto dokumentasi infrastruktur Bali
│   └── data/               # GeoJSON batas administratif 9 Kab/Kota & 57 Kecamatan Bali
├── supabase/
│   ├── migrations/         # Skema SQL berurutan (0001 s.d. 0008: tabel, trigger, RLS, Storage, AI)
│   └── seed.sql            # Data awal komprehensif lintas 9 Kabupaten/Kota Bali
└── src/
    ├── app/                # Next.js App Router: (public), (auth), user, government, admin, api
    ├── components/         # Komponen UI terpisah per panel (public, auth, user, government, admin, shared, ui)
    ├── lib/                # Kalkulator risiko (project-risk), klien Supabase/Gemini, konstanta, skema Zod
    ├── services/           # Logika bisnis & query database terisolasi per domain
    └── types/              # Definisi tipe TypeScript ketat
```

### Langkah Instalasi Lokal

1. **Salin repositori & pasang dependensi:**
   ```bash
   npm install
   ```
2. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env.local`, lalu isi kredensial project Supabase (dan opsional `GEMINI_API_KEY` untuk fitur analisis AI):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://project-ref-anda.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_atau_anon_key_anda
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_atau_anon_key_anda
   GEMINI_API_KEY=opsional_api_key_google_ai_studio
   ```
3. **Terapkan Migrasi & Data Awal Supabase:**
   Jalankan berkas SQL di `supabase/migrations/0001_*.sql` s.d. `0008_*.sql` secara berurutan lalu jalankan `supabase/seed.sql` melalui Supabase SQL Editor (atau `npx supabase db reset` pada Supabase CLI).
4. **Jalankan Server Pengembangan & Verifikasi:**
   ```bash
   npm run dev          # Jalankan di http://localhost:3000
   npm run typecheck    # Verifikasi tipe TypeScript
   npm run lint         # Verifikasi standar kode ESLint
   npm run build        # Verifikasi build produksi
   ```

---

## 9. Tim Pengembang — TECHCOMFEST 2027

**Nama Tim:** `SAMSAM DEPAN KAMPUS`  
**Instansi / Perguruan Tinggi:** `Primakara University`

| Nama Anggota | Peran dalam Tim                                | Tanggung Jawab Utama                                                                                                                                                                                   |
| :----------- | :--------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Arya**     | **Full-Stack & Backend Engineer (Dev 1)**      | Arsitektur Database Supabase (Migrasi SQL `0001`–`0008`, Trigger & Kebijakan RLS/Storage), Pengembangan **Government Panel** (`/government/*`), serta **Super Admin Panel** (`/admin/*`).              |
| **Sanjaya**  | **Frontend & Full-Stack Engineer (Dev 2)**     | Sistem Desain Editorial, **Public Website & Peta Interaktif 2 Mode** (`/`–`/news`), **Sistem Autentikasi** (`/login`–`/register/agency`), **User Panel** (`/user/*`), serta Integrasi Fitur AI Gemini. |
| **Ryan**     | **Quality Assurance & Security Engineer (QA)** | Penyusunan Rencana Uji (`docs/qa-test-plan.md`), Pengujian End-to-End Lintas 4 Panel, Audit Keamanan Batas Peran & RLS, serta Verifikasi Responsivitas & Kelayakan Demo.                               |
| .            |
