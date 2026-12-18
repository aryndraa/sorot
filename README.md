# SOROT — Platform Transparansi & Pengawasan Pembangunan Publik Provinsi Bali

**SOROT** adalah aplikasi web transparansi, akuntabilitas anggaran, dan pengawasan partisipatif pembangunan publik terintegrasi yang menghubungkan **Masyarakat**, **Instansi Pemerintah (OPD Pelaksana)**, dan **Pengawas (Super Admin)** di seluruh **9 Kabupaten/Kota dan 57 Kecamatan Provinsi Bali**.

Dikembangkan secara orisinal untuk **Web Application Competition — TECHCOMFEST 2027** (*UKM Polytechnic Computer Club, Politeknik Negeri Semarang*).

- **Tema Utama:** *"CHAMPIONS OF THE DEEP: Pioneer of Ultimate Tech Core"*
- **Sub-Tema:** **Sub-Tema 1 — Smart Governance & Public Service** (*Web Innovation for Efficient and Transparent Public Services*)
- **Fokus SDGs:** **SDG 16 — Peace, Justice, and Strong Institutions** *(Membangun institusi publik yang efektif, transparan, akuntabel, dan partisipatif)*

### Tautan Pengumpulan Karya
- **Website Live (Hosting):** `[Masukkan URL Live Hosting Vercel Anda di sini]`
- **Video Demonstrasi (Google Drive):** `[Masukkan Tautan Google Drive Viewer Anda di sini]`

---

## 1. Tentang Proyek

Pembangunan infrastruktur daerah mengelola anggaran publik bernilai miliaran hingga triliunan rupiah setiap tahunnya. **SOROT** hadir sebagai ekosistem pengawasan siklus proyek daerah (*closed-loop civic oversight*) — mulai dari tahap **Pra-Konstruksi (Rencana)**, **Pelaksanaan & Pencairan Anggaran**, hingga **Pelaporan Lapangan & Masa Pemeliharaan** — agar masyarakat tidak lagi sekadar menebak-nebak dari balik papan proyek, melainkan dapat mengawal pembangunan berbasis data yang terbuka dan terverifikasi.

---

## 2. Permasalahan (*Problem*)

1. **Kesenjangan Informasi Proyek & Anggaran bagi Masyarakat Awam**
   Di lapangan, warga umumnya hanya melihat papan proyek yang minim informasi. Dokumen anggaran dan kontrak teknis sulit dijangkau masyarakat awam, sehingga warga tidak mengetahui visi proyek sejak awal, rincian penggunaan anggaran maupun adendum/revisi pagu di tengah jalan, serta apakah progres fisik benar-benar berjalan sesuai jadwal rencana.
2. **Laporan Warga Salah Sasaran & Menguap Tanpa Kepastian**
   Ketika pengerjaan proyek mengganggu keselamatan atau kenyamanan warga sekitar (seperti galian terbuka tanpa rambu, material berceceran di jalan, atau proyek melampaui tenggat), masyarakat sering bingung harus melapor ke instansi mana akibat tumpang tindih kewenangan dinas, serta tidak memiliki sarana pelacakan tindak lanjut yang transparan.
3. **Klaim Penyelesaian Sepihak & Minimnya Pemisahan Wewenang Pengawasan**
   Pembaruan progres proyek maupun klaim penyelesaian keluhan warga rawan dilakukan sepihak dari balik meja tanpa bukti perbaikan nyata di lapangan, sementara sistem pengawasan internal membutuhkan pemisahan wewenang (*separation of duties*) agar pengawas dapat memantau anomali lintas instansi tanpa dapat memanipulasi angka teknis milik dinas pelaksana.

---

## 3. Solusi yang Ditawarkan (*Solution*)

| Permasalahan | Solusi Inti pada SOROT |
| :--- | :--- |
| **Informasi proyek & anggaran sulit dipahami awam** | **Portal Publik Tanpa Login & Peta Interaktif 2 Mode:** Menyajikan statistik serapan anggaran se-Bali, peta titik koordinat proyek & peta *choropleth* sebaran pagu dari kabupaten/kota hingga kecamatan, ringkasan pos belanja + dokumen resmi (**RAB, DPA, Laporan Realisasi, Adendum**), linimasa foto tahapan, serta **Asisten AI Proyek** untuk membantu warga memahami detail proyek. |
| **Sulit menilai proyek tepat waktu atau bermasalah** | **Deteksi Anomali Objektif (`calculateProjectRisk`):** Membandingkan **Progres Fisik Aktual vs Target Jadwal** dan **Serapan Dana vs Progres Fisik** secara matematis untuk mendeteksi 4 indikator risiko (*terlambat dari jadwal ≥15%*, *serapan timpang terhadap fisik ≥25%*, *melewati tenggat*, dan *realisasi melebihi pagu*). |
| **Laporan salah meja dinas & tanpa tindak lanjut jelas** | **Pelaporan Terikat Proyek & Bukti Foto *Before–After*:** Laporan warga langsung terikat pada lokasi proyek terkait sehingga otomatis masuk ke antrean dinas pemilik kontrak. Warga memperoleh **Pelacakan Tiket Transparan**, dan petugas dinas **wajib mengunggah foto bukti perbaikan lapangan** untuk mengubah status laporan menjadi *Selesai*. |
| **Potensi manipulasi progres & akun instansi tidak valid** | **Proteksi Anti-Manipulasi, Verifikasi SK Privat & *AI Risk Oversight* Read-Only:** Trigger PostgreSQL mencegah penurunan angka progres aktif secara sepihak. Super Admin memverifikasi dokumen **SK resmi** instansi baru dari bucket privat, memonitor pengguna & memoderasi spam, serta memantau proyek berisiko se-Bali dengan **AI Risk Oversight** dalam mode **100% Read-Only** yang dikunci oleh *Row-Level Security (RLS)*. |

---

## 4. Akun Demo Penjurian

Dewan Juri dapat langsung menguji ketiga peran terautentikasi hanya dalam **1 klik** menggunakan fitur **Pemilih Akun Demo** pada halaman `/login` (maupun tombol akses demo pada gerbang `/government` dan `/admin`), atau masuk secara manual menggunakan kredensial berikut:

| Peran Pengguna | Identitas Akun Demo | Email | Kata Sandi | Halaman Tujuan |
| :--- | :--- | :--- | :--- | :--- |
| **Masyarakat Umum (Public)** | Pengunjung Publik | *Tanpa Login* | *Tanpa Login* | `/` · `/map` · `/projects` |
| **Warga Terdaftar (User)** | Warga Bali | `warga.demo@sorot.id` | `DemoUser2026!` | `/user/dashboard` |
| **Instansi Pelaksana (Government)** | Dinas PUPR Provinsi Bali | `instansi.demo@sorot.id` | `DemoInstansi2026!` | `/government/dashboard` |
| **Pengawas (Super Admin)** | Super Admin SOROT Bali | `admin.demo@sorot.id` | `DemoAdmin2026!` | `/admin/dashboard` |

---

## 5. Daftar Halaman per Panel

### A. Halaman Publik (*Tanpa Login*)

| Halaman | Rute | Isi Halaman |
| :--- | :--- | :--- |
| **Beranda** | `/` | Pengantar SOROT, statistik pembangunan Bali (total proyek, berjalan, selesai, berisiko), laporan alokasi & serapan anggaran, proyek terbaru, cuplikan peta, dan berita terkini. |
| **Daftar Proyek** | `/projects` | Katalog proyek berjalan/selesai dengan pencarian serta filter wilayah, kategori, dan status. |
| **Detail Proyek** | `/projects/[kode]` | Identitas & kontrak proyek, progres aktual vs target jadwal, indikator anomali, tab **Ringkasan**, **Anggaran** (kategori belanja, pencairan termin, revisi/adendum, dokumen RAB/DPA), **Linimasa** (foto tahapan), **Masukan**, tombol **Laporkan Kendala**, serta **Asisten AI Proyek**. |
| **Rencana Proyek** | `/planned` | Katalog proyek tahap pra-konstruksi beserta estimasi pagu dan tahun anggaran. |
| **Peta Proyek** | `/map` | Peta interaktif 2 mode: **Titik Proyek** (pin koordinat) dan **Sebaran Anggaran** (*choropleth* kabupaten/kota hingga kecamatan). |
| **Berita** | `/news`, `/news/[slug]` | Daftar dan detail artikel perkembangan pembangunan daerah dengan filter kategori & wilayah. |

### B. Halaman Autentikasi

| Halaman | Rute | Isi Halaman |
| :--- | :--- | :--- |
| **Masuk** | `/login` | Form login email/kata sandi, login Google, dan **Pemilih Akun Demo 1-Klik**. |
| **Daftar Warga** | `/register` | Pendaftaran akun warga baru. |
| **Pengajuan Instansi** | `/register/agency` | Form pendaftaran OPD/Dinas beserta profil instansi dan unggah dokumen **SK Penunjukan** untuk diverifikasi Admin. |
| **Lupa & Atur Ulang Sandi** | `/forgot-password`, `/reset-password` | Pemulihan kata sandi melalui email. |

### C. Panel Warga (`/user/*`)

| Halaman | Rute | Isi Halaman |
| :--- | :--- | :--- |
| **Dashboard** | `/user/dashboard` | Ringkasan partisipasi: jumlah laporan per status, masukan terjawab, dan aktivitas terbaru. |
| **Laporan Saya** | `/user/reports` | Daftar seluruh laporan warga beserta status penanganannya. |
| **Buat Laporan** | `/user/reports/create` | Form laporan kendala: pilih proyek (lokasi & peta otomatis terkunci), kategori resmi, tanggal, kronologi, dan foto bukti. |
| **Detail Laporan** | `/user/reports/[id]` | Tracker tahapan penanganan, tanggapan resmi dinas, pratinjau peta lokasi, serta foto pelapor vs foto tindak lanjut instansi (*before–after*). |
| **Masukan Saya** | `/user/feedbacks` | Riwayat masukan/pertanyaan ke proyek beserta balasan dinas dan form kirim masukan baru. |
| **Profil** | `/user/profile` | Data akun warga (nama, email, peran) dan pengaturan profil. |

### D. Panel Instansi (`/government/*`)

| Halaman | Rute | Isi Halaman |
| :--- | :--- | :--- |
| **Dashboard** | `/government/dashboard` | Ringkasan proyek milik dinas, total pagu & serapan, proyek berisiko, antrean laporan baru, dan masukan yang belum dibalas. |
| **Daftar Proyek** | `/government/projects` | Seluruh proyek milik instansi beserta status, progres, dan indikator risiko. |
| **Tambah / Edit Proyek** | `/government/projects/create`, `/government/projects/[id]/edit` | Form proyek: kode unik otomatis, kategori, wilayah, alamat + peta lokasi, kontrak, jadwal, foto sampul, dan dokumen pendukung. |
| **Detail Proyek** | `/government/projects/[id]` | Ringkasan proyek, perbandingan progres, linimasa, dokumen, serta pintasan ke anggaran & progres. |
| **Kelola Anggaran** | `/government/projects/[id]/budget` | Pagu, kategori anggaran manual, pencatatan **pencairan termin** (realisasi otomatis), riwayat revisi, dan unggah dokumen RAB/DPA. |
| **Update Progres** | `/government/projects/[id]/progress` | Penambahan progres fisik bertahap (anti-penurunan) dengan foto dan dokumen lapangan. |
| **Rencana Proyek** | `/government/planned` | Daftar proyek tahap pra-konstruksi milik instansi. |
| **Laporan Warga** | `/government/reports`, `/government/reports/[id]` | Antrean laporan yang lolos moderasi, ubah status & prioritas, tanggapan resmi, dan unggah foto bukti penanganan. |
| **Masukan Warga** | `/government/feedbacks` | Daftar masukan warga pada proyek instansi beserta form balasan. |
| **Profil Instansi** | `/government/profile` | Profil lengkap OPD (tingkat, wilayah kerja, pejabat/NIP, kontak, jam layanan) dan dokumen SK. |

### E. Panel Super Admin (`/admin/*`)

| Halaman | Rute | Isi Halaman |
| :--- | :--- | :--- |
| **Dashboard** | `/admin/dashboard` | KPI lintas Bali (instansi menunggu verifikasi, proyek berisiko, laporan menunggu moderasi, total pagu & serapan), grafik status & anggaran per wilayah, daftar perlu tindakan, dan aktivitas terbaru. |
| **Verifikasi Instansi** | `/admin/agencies/verification` | Pengajuan instansi baru (`pending`) dengan pratinjau SK serta aksi **Verifikasi / Tolak**. |
| **Pemantauan Instansi** | `/admin/agencies`, `/admin/agencies/[id]` | Daftar instansi terdaftar beserta metrik kinerja (proyek, risiko, serapan, laporan), detail profil, petugas, dan aksi **Tangguhkan / Aktifkan Kembali**. |
| **Pengawasan Proyek** | `/admin/oversight` | Proyek beranomali se-Bali diurutkan berdasarkan risiko, filter indikator, dan panel **AI Risk Oversight**. |
| **Semua Proyek** | `/admin/projects`, `/admin/projects/[id]` | Daftar & detail seluruh proyek lintas instansi dalam mode **Read-Only**. |
| **Moderasi Laporan** | `/admin/reports`, `/admin/reports/[id]` | Moderasi laporan (**Setujui / Tandai / Sembunyikan**) dan penghapusan masukan tidak pantas. |
| **Kelola Berita** | `/admin/news`, `/admin/news/create`, `/admin/news/[id]/edit` | Daftar artikel serta editor *Rich Markdown* dengan unggah gambar dan pratinjau langsung. |
| **Pengguna** | `/admin/users`, `/admin/users/[id]` | Monitoring akun warga & petugas: tangguhkan/aktifkan akun serta tetapkan/cabut peran petugas instansi. |
| **Wilayah & Kategori** | `/admin/regions`, `/admin/categories` | Master data hierarki wilayah Bali dan kategori proyek. |
| **Log Aktivitas** | `/admin/activity-logs` | Jejak audit seluruh tindakan pengguna dengan filter dan paginasi. |
| **Pengaturan Sistem** | `/admin/settings` | Pengaturan moderasi AI, mode pemeliharaan, notifikasi, dan batas unggah berkas. |

---

## 6. Panduan Alur Demo (*Userflow*) per Peran

### A. Alur Masyarakat Umum (*Public — Tanpa Login*)
1. **Eksplorasi Makro & Peta (`/`, `/map`):** Tinjau statistik pembangunan dan laporan serapan anggaran Bali di Beranda, lalu buka **Peta Proyek** untuk berpindah antara **Mode Titik Proyek** dan **Mode Sebaran Anggaran** (klik salah satu kabupaten/kota untuk melihat rincian hingga tingkat kecamatan).
2. **Audit Detail Proyek (`/projects`, `/projects/[kode]`):** Buka salah satu proyek (mis. `BLI-DPS-2026-004`), amati perbandingan **Progres Aktual vs Target Jadwal** dan indikator anomali, buka tab **Anggaran** (rincian kategori belanja, riwayat pencairan termin, riwayat adendum pagu, serta dokumen RAB/DPA), tab **Linimasa**, tab **Masukan**, atau gunakan **Asisten AI Proyek** untuk bertanya seputar data proyek tersebut.
3. **Katalog Pra-Konstruksi & Berita (`/planned`, `/news`):** Pantau daftar rencana proyek sebelum tahap konstruksi serta baca kabar perkembangan pembangunan daerah.

### B. Alur Warga Terdaftar (*User — `/user/*`*)
1. **Masuk Akun Warga:** Buka `/login` dan pilih akun demo **Warga Bali** (`warga.demo@sorot.id`).
2. **Kirim Masukan atau Laporan Kendala:** Dari halaman detail proyek aktif (`/projects/[kode]`), gunakan **Berikan Masukan** untuk diskusi/pertanyaan terbuka, atau klik **Laporkan Kendala Proyek** (`/user/reports/create`) — lokasi dan peta proyek otomatis terkunci presisi ke proyek terpilih, lalu pilih kategori resmi, isi kronologi, dan unggah foto kondisi awal.
3. **Pantau Tiket & Bukti Penanganan (`/user/reports`, `/user/reports/[id]`):** Lacak tahapan penanganan dinas secara kronologis dan bandingkan **Dokumentasi Foto Pelapor** dengan **Dokumentasi Tindak Lanjut Instansi**.

### C. Alur Instansi Pemerintah (*Government — `/government/*`*)
1. **Masuk Panel Instansi:** Masuk dengan akun demo **Dinas PUPR** (`instansi.demo@sorot.id`) *(perwakilan OPD baru juga dapat mengajukan pendaftaran mandiri beserta unggah PDF SK melalui `/register/agency`)*.
2. **Tindak Lanjuti Laporan & Masukan Warga (`/government/reports`, `/government/feedbacks`):** Buka laporan warga yang masuk, perbarui prioritas & status penanganan, tulis tanggapan resmi, dan **unggah foto bukti perbaikan lapangan** saat menandai laporan menjadi *Selesai*. Perubahan langsung tersinkron ke halaman Warga.
3. **Manajemen Proyek, Anggaran & Progres (`/government/projects`):** Kelola proyek yang menjadi kewenangan instansi (kode proyek unik otomatis & penentuan lokasi berbasis peta alamat), catat **Pencairan Termin** yang otomatis mengakumulasi realisasi anggaran beserta unggah PDF **RAB/DPA** (`/budget`), dan tambahkan **Update Progres Fisik** bertahap yang dikunci *anti-manipulasi* (`/progress`).

### D. Alur Pengawas (*Super Admin — `/admin/*`*)
1. **Masuk Panel Super Admin:** Masuk dengan akun demo **Super Admin** (`admin.demo@sorot.id`).
2. **Verifikasi SK & Pemantauan Kinerja Instansi (`/admin/agencies/verification`, `/admin/agencies`):** Periksa dokumen SK pengajuan instansi baru melalui *Signed URL* penyimpanan privat untuk diverifikasi/ditolak, serta pantau metrik kinerja, serapan anggaran, dan kepatuhan seluruh dinas terdaftar.
3. **Pengawasan Anomali Proyek & *AI Risk Oversight* (`/admin/oversight`, `/admin/projects`):** Pantau proyek berisiko tertinggi lintas kabupaten/kota dengan dukungan analisis risiko AI. Sesuai prinsip pemisahan wewenang, akses proyek bagi Admin bersifat **100% Read-Only** (dikunci oleh RLS database).
4. **Monitoring Pengguna, Moderasi & Jejak Audit (`/admin/users`, `/admin/reports`, `/admin/news`, `/admin/activity-logs`):** Kelola status akun warga/petugas instansi, moderasi laporan spam (`hidden` otomatis disembunyikan dari antrean dinas), publikasikan artikel berita melalui *Rich Markdown Editor*, dan tinjau seluruh rekaman tindakan pada **Log Aktivitas**.

---

## 7. Teknologi yang Digunakan (*Tech Stack*)

- **Framework & Bahasa:** Next.js (App Router, Server Components & Server Actions), React, TypeScript (`strict`)
- **Styling & Sistem Desain Orisinal:** Tailwind CSS v4 (`@theme inline`), komponen primitif `shadcn/ui`, ikon `lucide-react`, animasi `motion`
  - **Identitas Visual:** *High-Contrast Editorial Monochrome & Signal Vermilion* (`#FFFFFF`, `#F4F4F6`, `#0D0D0F`, `#E62E2D`) dalam **Single Light Theme** dengan tipografi `Manrope` dan `JetBrains Mono` (`tabular-nums`) — dirancang khusus dari nol **tanpa menggunakan template dashboard atau website builder**
- **Peta Geospasial & Visualisasi Data:** `Leaflet` & `React Leaflet` (dengan poligon GeoJSON resmi 9 Kabupaten/Kota dan 57 Kecamatan Provinsi Bali), `Recharts`, `@tanstack/react-table`
- **Database, Autentikasi, Keamanan & Penyimpanan:** **Supabase**
  - **PostgreSQL** (14+ tabel terelasi, 8 file migrasi terstruktur `0001`–`0008`, *database triggers* validasi progres non-decreasing)
  - **Supabase Auth (`@supabase/ssr`)** dengan verifikasi sesi server `getClaims()` & *Role-Based Access Gate*
  - **Row-Level Security (RLS)** aktif pada seluruh tabel untuk mengisolasi data antar-warga, antar-instansi, dan mengunci hak *read-only* pengawas
  - **Supabase Storage** (bucket publik `project-media`, `report-media`, `news-media` serta bucket privat `agency-docs` berbasis *Signed URL* berbatas waktu)
- **Validasi & Kecerdasan Buatan (AI):** `Zod`, `React Hook Form`, `date-fns`, serta **Google Gemini API** (`gemini-3.5-flash-lite`) untuk *AI Project Risk Oversight* dan *Asisten AI Proyek Publik* (dilengkapi mekanisme *graceful fallback* sehingga aplikasi tetap berjalan penuh apabila kuota/kunci AI tidak diaktifkan)

---

## 8. Kepatuhan Ketentuan Rulebook TECHCOMFEST 2027

1. **Orisinalitas & Larangan Template (Bab G.1, G.3, G.5):** Seluruh antarmuka, arsitektur layanan, skema database, dan sistem visual SOROT dirancang serta dikembangkan secara orisinal menggunakan Next.js dan Tailwind CSS tanpa *website builder* (Wix/WordPress) maupun *template* siap pakai.
2. **Keamanan Data & Pertanggungjawaban Penggunaan AI (Bab G.6):**
   - Seluruh akses data tunduk pada kebijakan **Row-Level Security (RLS)** PostgreSQL menggunakan sesi pengguna terautentikasi; aplikasi **tidak pernah** mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke sisi klien, menyembunyikan email pribadi warga pada diskusi publik, dan menyimpan dokumen SK instansi di bucket privat.
   - Pemanfaatan fitur AI di dalam produk maupun asisten pengembangan kode dipahami, diaudit, dan dapat dijelaskan serta dipertanggungjawabkan sepenuhnya pada tingkat kode sumber oleh seluruh anggota tim.
3. **Etika Data Simulasi (Bab G.5):** Data proyek, rincian nilai pagu/realisasi, dan nama perusahaan penyedia jasa kontraktor (`PT/CV`) pada berkas `supabase/seed.sql` merupakan simulasi realistis untuk keperluan demonstrasi kompetisi **TECHCOMFEST 2027**, bebas dari unsur SARA, pornografi, promosi komersial, maupun pelanggaran hukum.

---

## 9. Struktur Proyek & Menjalankan Secara Lokal (*Monorepo*)

Seluruh kode *frontend*, *server actions / API routes*, skema migrasi database, dan *seeder* tergabung dalam satu repositori terpadu:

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

## 10. Tim Pengembang — TECHCOMFEST 2027

**Nama Tim:** `[Masukkan Nama Tim Anda]`  
**Instansi / Perguruan Tinggi:** `[Masukkan Nama Kampus / Sekolah Anda]`

| Nama Anggota | Peran dalam Tim | Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **Arya** | **Full-Stack & Backend Engineer (Dev 1)** | Arsitektur Database Supabase (Migrasi SQL `0001`–`0008`, Trigger & Kebijakan RLS/Storage), Pengembangan **Government Panel** (`/government/*`), serta **Super Admin Panel** (`/admin/*`). |
| **Sanjaya** | **Frontend & Full-Stack Engineer (Dev 2)** | Sistem Desain Editorial, **Public Website & Peta Interaktif 2 Mode** (`/`–`/news`), **Sistem Autentikasi** (`/login`–`/register/agency`), **User Panel** (`/user/*`), serta Integrasi Fitur AI Gemini. |
| **Ryan** | **Quality Assurance & Security Engineer (QA)** | Penyusunan Rencana Uji (`docs/qa-test-plan.md`), Pengujian End-to-End Lintas 4 Panel, Audit Keamanan Batas Peran & RLS, serta Verifikasi Responsivitas & Kelayakan Demo. |
