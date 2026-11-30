# Spesifikasi Struktur & Konten Landing Page (`/`) — SOROT

Dokumen ini menjadi panduan konten dan struktur untuk halaman utama publik (**`src/app/(public)/page.tsx`**) menggunakan sistem desain **High-Contrast Editorial Monochrome & Signal Vermilion** (`docs/design.md`) dengan **pendekatan ke publik** — jujur, membumi, mudah dipahami warga Bali, dan bebas dari jargon *AI slop* maupun iklan fintech palsu.

> **Catatan Tata Letak & Tipografi Section:** Jangan menaruh badge/pill kecil (*eyebrow badge*) di atas `h1` atau `h2` setiap section, dan jangan gunakan `uppercase` (`ALL CAPS`) pada label, subjudul, tombol, maupun badge jika tidak dibutuhkan (gunakan *Sentence case* atau *Title Case* wajar). Mulai setiap section langsung dengan judul yang bersih dan tegas.

---

## Ringkasan 7 Pesan Utama Halaman Home

Halaman Home disusun agar warga yang baru membuka website langsung memahami 7 hal penting secara berurutan:

1. **Tentang Website Ini** — Apa itu SOROT dan bagaimana warga bisa memakainya secara gratis tanpa login.
2. **Statistik Pembangunan** — Angka ringkas proyek publik yang terdata di Provinsi Bali.
3. **Pembangunan Terbaru** — Proyek infrastruktur dan fasilitas umum terbaru di berbagai kabupaten/kota.
4. **Upaya Transparansi Penggunaan Alokasi** — Cara nyata SOROT membuka pagu, progres fisik, dan pengawasan publik.
5. **Report Alokasi Dana Bulan Ini** — Laporan ringkas penyerapan anggaran bulan berjalan dan distribusi per sektor.
6. **Peta Pembangunan di Bali** — Sebaran geografis proyek di 9 kabupaten/kota Provinsi Bali.
7. **Berita & Kabar Pembangunan** — Pembaruan lapangan, penyelesaian proyek, dan tindak lanjut laporan warga.

---

## Detail Konten, Copywriting & Layout per Section

### 0 & 1. Inset Dark Hero Container, Navbar Menyatu & Tentang Website Ini (`src/components/shared/navbar.tsx` + `src/components/public/hero-section.tsx`)
- **Tujuan:** Menjelaskan kepada publik fungsi website ini dalam bahasa sehari-hari, tanpa istilah teknis atau slogan startup klise, dengan ritme kontras hitam-putih-merah ala referensi *Stodio*.
- **Inset Hero Container (`p-3 md:p-4 bg-background` → `rounded-3xl bg-surface-dark text-white overflow-hidden relative`):**
  - Foto nyata pembangunan infrastruktur Bali (`public/assets/images/hero-bali-infra.jpg`) dengan *dark atmospheric overlay* (`bg-gradient-to-t from-black/85 via-black/55 to-black/40`).
- **Kanan:** Tautan `Masuk` (`/login`) + **White Pill CTA** `Sampaikan Laporan` + `ArrowUpRight` (`bg-white text-[#0D0D0F] rounded-full`) di atas Hero (atau `bg-primary text-primary-foreground rounded-full` pada navbar sticky halaman lain). Mobile memakai `Sheet` drawer (NFR-09). *(Single Light Theme — tanpa ThemeToggle.)*
  - **Konten Utama Hero (tanpa badge di atas `h1`):**
    - Kiri bawah: **Headline (`Manrope` `font-bold`, `tracking-tight`):** `Ketahui Ke Mana Anggaran Pembangunan Bali Bekerja untuk Warga.` + 3 poin ringkas (`+ Pantau Progres · + Cek Alokasi Dana · + Laporkan Kendala`).
    - Kanan bawah: Deskripsi singkat + **2 Pill CTA sejajar**:
      - `Telusuri Proyek ↗` (**Signal Red Pill `bg-primary text-primary-foreground rounded-full`**) → `/projects`
      - `Laporan Bulan Ini ↗` (**White Pill `bg-white text-[#0D0D0F] rounded-full`**) → `/#alokasi-dana`
  - **Interaksi & Animasi:** Staggered reveal perlahan & mulus (`0.95s`, `staggerChildren: 0.13`, `y: 24 → 0`, easing `[0.16, 1, 0.3, 1]`), foto latar *slow settle* (`scale: 1.06 → 1`, `1.5s`), serta panah `↗` bergeser diagonal halus (`350ms`–`450ms`).
- **Blok Pengantar Publik Putih di Bawah Hero (`bg-background py-12`):**
  - Label teks polos (bukan badge): `Tentang Website Ini`
  - Statement *two-tone* (`text-foreground` + `text-editorial-gray`): **`SOROT dibangun agar informasi proyek publik di Bali tidak lagi tersebar dan sulit ditelusuri.`** `Warga dapat memeriksa nilai pagu, membandingkan progres fisik dengan target waktu, serta mengirim laporan berfoto tanpa wajib login untuk melihat data.`
  - **Pill Search Bar (`rounded-full bg-muted p-1.5 border border-border`):**
    - Placeholder: `"Cari nama jalan, sekolah, drainase, atau kabupaten (mis. Badung, Gianyar)..."`
    - Tombol pill: `Cari Proyek` (`rounded-full bg-foreground text-background`)

---

### 2. Statistik Pembangunan Bali (`src/components/public/project-statistics.tsx`)
- **Gaya:** Strip angka tajam di atas kanvas putih bersih (`py-12`), tanpa kotak berat. Setiap angka besar dipisahkan dari judulnya oleh **garis putus-putus (`border-t border-dashed border-border pt-3`)**.
- **Judul Ringkas di Atas:** `Ringkasan Data Pembangunan Publik Provinsi Bali · Tahun Anggaran 2026`
- **4 Item Statistik (`tabular-nums`, `text-4xl md:text-5xl font-bold tracking-tight`):**
  1. `128` — **Proyek Publik Terdata** (`Tersebar di 8 kabupaten & 1 kota`)
  2. `74` — **Sedang Dikerjakan** (`Dalam tahap konstruksi aktif`)
  3. `41` — **Telah Rampung 100%** (`Siap dimanfaatkan masyarakat`)
  4. `13` *(aksen `text-primary`)* — **Dalam Pemantauan Khusus** (`Mengalami keterlambatan atau deviasi serapan`)
- **Interaksi & Animasi:** Angka melakukan *count-up* perlahan (`1.6s`–`2.0s` ease-out-expo, `once: true`) dengan `tabular-nums` sehingga lebar kolom tidak bergeser.

---

### 3. Pembangunan Terbaru (`src/components/public/latest-projects-section.tsx` & `project-card.tsx`)
- **Header Split (tanpa badge di atas judul):**
  - Kiri: Judul `Pembangunan Terbaru` + subjudul singkat `Proyek infrastruktur & fasilitas umum terkini di Provinsi Bali.`
  - Kanan: Pill filter kategori kebutuhan warga (`Semua`, `Jalan & Jembatan`, `Drainase & Air Bersih`, `Sekolah & Kesehatan`, `Fasilitas Umum`) — aktif `bg-foreground text-background rounded-full`, non-aktif `bg-muted text-foreground/80 rounded-full`.
- **Grid 3 Kolom Kartu Proyek Soft Bento (`rounded-3xl bg-muted p-2.5`):**
  - Foto proyek `16:10` (`rounded-2xl`) + `StatusBadge` pill di pojok kiri atas (`Berjalan`, `Selesai`, `Terlambat`).
  - Body kartu putih (`rounded-2xl bg-card p-4 space-y-3`):
    - Baris metadata: `Kota Denpasar · Dinas PUPR` + kode proyek monospace (`BLI-DPS-2026-004`)
    - Judul proyek (maksimal 2 baris)
    - **Dual Progress Bar:** `Progres Fisik 68%` (bar `bg-foreground` normal, `bg-emerald-600` selesai, atau `bg-primary` merah jika terlambat) vs `Target Jadwal 70%`
    - Baris bawah: `Pagu Rp 12,4 M` · `Serapan 61%` + tombol ikon bundar `↗` ke `/projects/[id]`
- **Aksi Bawah:** Tombol pill `Jelajahi Seluruh Proyek di Bali ↗` (`/projects`).
- **Interaksi & Animasi:** Tab filter memakai *damped spring* (`layoutId`, `stiffness: 240, damping: 28`), pergantian kartu `0.45s`, hover kartu terangkat lembut (`duration-500` expo-out) + foto zoom perlahan (`duration-700`, `scale-[1.04]`), dan Dual Progress Bar terisi via `scaleX` (`1.2s`, `origin-left`).

---

### 4. Upaya Membuat Penggunaan Alokasi yang Transparan (`src/components/public/transparency-efforts-section.tsx`)
- **Latar Section:** **Full Dark Section (`bg-surface-dark text-white py-16`)** untuk menciptakan kontras editorial hitam-putih seperti referensi.
- **Header Split (tanpa badge di atas judul):**
  - Kiri: Judul `Upaya Transparansi Anggaran`
  - Kanan (Statement *Two-Tone* di atas gelap): **`Bagaimana SOROT Menjaga Keterbukaan Penggunaan Dana Publik.`** *`Setiap rupiah pagu anggaran disandingkan dengan jadwal kontrak dan bukti nyata di lapangan.`* (`text-zinc-200 font-medium`)
- **Grid 3 Kartu Gelap (`grid-cols-1 md:grid-cols-3 gap-5`, masing-masing `rounded-2xl bg-surface-dark-elevated border border-white/10 p-6`):**
  1. **01 · Rincian Pagu & Kontrak Terbuka:**
     - Deskripsi: `Setiap proyek wajib mencantumkan nilai pagu, sumber dana, pelaksana konstruksi, dan tenggat kontrak yang dapat diperiksa publik sebelum pekerjaan berjalan.`
     - Label bawah (aksen `--primary` / border halus): `Sumber Data Terverifikasi Instansi`
  2. **02 · Uji Silang Serapan Dana vs Progres Fisik:**
     - Deskripsi: `Sistem secara otomatis menandai proyek apabila pencairan anggaran melampaui progres fisik lebih dari 25% atau pekerjaan tertinggal minimal 15% dari target jadwal.`
     - Label bawah: `Deteksi Anomali Otomatis`
  3. **03 · Pengawasan Bersama Warga & Foto Bukti:**
     - Deskripsi: `Masyarakat di lokasi proyek dapat mengirimkan laporan kendala beserta dokumentasi foto agar ketidaksesuaian lapangan segera ditindaklanjuti instansi terkait.`
     - Label bawah: `Tindak Lanjut Tercatat Terbuka`

---

### 5. Report Alokasi Dana Bulan Ini (`src/components/public/monthly-budget-report.tsx`)
- **Anchor ID:** `id="alokasi-dana"`
- **Header Section (tanpa badge di atas judul):** Judul `Report Alokasi & Penyerapan Dana — November 2026` + subjudul ringkas `Rekapitulasi penggunaan anggaran pembangunan publik di Provinsi Bali pada bulan berjalan.`
- **Layout Bento 2 Kolom (`grid-cols-1 lg:grid-cols-12 gap-5`):**
  - **Panel Kiri (`lg:col-span-5`, Kartu Kontras `rounded-3xl bg-surface-dark text-white p-6 md:p-7 space-y-4`):**
    - Periode: `Periode 1 – 30 November 2026`
    - **Total Pagu Terpantau (2026):** `Rp 428,6 M`
    - **Realisasi Dana Bulan Ini:** `Rp 38,4 M`
    - **Serapan Kumulatif vs Progres Fisik (`tabular-nums`):** Serapan `67,8%` berbanding rata-rata progres fisik `64,2%` (selisih `+3,6%` dalam batas wajar).
    - **Catatan Pengawasan Bulan Ini (aksen dot merah `--primary`):** `5 proyek memerlukan peninjauan khusus (3 terlambat jadwal, 2 deviasi serapan).`
  - **Panel Kanan (`lg:col-span-7`, `rounded-3xl bg-muted p-6 md:p-7 flex flex-col justify-between space-y-5`):**
    - Judul kecil: `Distribusi Alokasi Dana Bulan Ini per Sektor Publik`
    - **4 Baris Proporsi Sektor (bar tegas `bg-foreground` & aksen `bg-primary` pada sektor prioritas + angka Rupiah & % `tabular-nums`):**
      1. `Jalan & Jembatan` — `Rp 182,5 M` (`42,6%`) · 46 proyek
      2. `Drainase & Pengendalian Banjir` — `Rp 98,2 M` (`22,9%`) · 28 proyek
      3. `Sekolah & Fasilitas Kesehatan` — `Rp 89,4 M` (`20,9%`) · 31 proyek
      4. `Air Bersih & Fasilitas Umum` — `Rp 58,5 M` (`13,6%`) · 23 proyek
    - Footer panel: Tautan pill `Lihat Daftar Proyek per Sektor ↗` (`/projects`) & keterangan `Data diperbarui berkala oleh instansi pemerintah terverifikasi.`
- **Interaksi & Animasi:** Angka pagu/realisasi *count-up* perlahan saat masuk viewport (`1.8s` ease-out-expo, `once: true`) dan 4 bar proporsi sektor mengisi halus dari kiri menggunakan `scaleX` (`1.2s`, easing `[0.16, 1, 0.3, 1]`).

---

### 6. Peta Pembangunan di Bali (`src/components/public/bali-map-preview.tsx`)
- **Header Split (tanpa badge di atas judul):**
  - Kiri: Judul `Peta Pembangunan di Bali` + subjudul `Pilih kabupaten/kota untuk melihat titik lokasi proyek dan status pengerjaannya.`
  - Kanan: Tombol pill `Buka Peta Layar Penuh ↗` (`/map`)
- **Frame Bento (`rounded-3xl bg-muted p-3 md:p-4 space-y-3`):**
  - Bar filter pill wilayah cepat monokrom: `Semua Wilayah`, `Denpasar`, `Badung`, `Gianyar`, `Tabanan`, `Buleleng`, `Klungkung`, `Bangli`, `Karangasem`, `Jembrana`.
  - Peta interaktif Leaflet (`rounded-2xl overflow-hidden h-[380px] md:h-[440px]`, pusat Bali `[-8.4095, 115.1889]`, zoom `9`).
  - Legenda mengambang putih bersih (`rounded-2xl bg-card p-3 shadow-sm border border-border`): `Berjalan` (charcoal), `Selesai` (emerald), `Terlambat / Berisiko` (red), `Direncanakan` (zinc).
- **Interaksi & Animasi:** Klik pill kabupaten/kota memicu animasi kamera Leaflet `map.flyTo(..., { duration: 1.2, easeLinearity: 0.25 })` secara perlahan tanpa reload.

---

### 7. Berita & Kabar Pembangunan (`src/components/public/public-news-section.tsx`) + Ajakan Partisipasi + Footer
- **Anchor ID:** `id="berita"`
- **Header Split (tanpa badge di atas judul):** Judul `Berita & Kabar Pembangunan` + subjudul `Informasi terbaru mengenai penyelesaian proyek, respons instansi atas laporan warga, dan agenda pembangunan Bali.`
- **Grid Berita Editorial (`grid-cols-1 lg:grid-cols-12 gap-5`):**
  - **1 Berita Utama (`lg:col-span-6`, `rounded-3xl bg-muted p-2.5`):** Foto `rounded-2xl` + sub-kartu putih `rounded-2xl bg-card p-5` berisi pill kategori (`Penyelesaian Proyek`), tanggal (`28 Nov 2026`), judul (*"Normalisasi Drainase Tukad Badung Tahap II Rampung 100%, Siap Hadapi Musim Hujan"*), dan ringkasan 2–3 baris.
  - **3 Kabar Terbaru (`lg:col-span-6`, stack `space-y-4` kartu `rounded-2xl bg-muted p-5`):**
    1. `Tindak Lanjut Laporan` · `25 Nov 2026` — *"Dinas PUPR Badung Tindak Lanjuti 14 Laporan Warga Soal Penerangan & Bahu Jalan"*
    2. `Laporan Anggaran` · `20 Nov 2026` — *"Evaluasi Serapan Anggaran Infrastruktur Pendidikan dan Puskesmas Triwulan IV Bali"*
    3. `Rencana Pembangunan` · `15 Nov 2026` — *"Daftar 24 Proyek Prioritas Tahun Anggaran Mendatang Dibuka untuk Masukan Publik"*
  - **Interaksi & Animasi:** Scroll reveal perlahan (`0.9s`, easing `[0.16, 1, 0.3, 1]`, `once: true`), kartu berita naik lembut saat hover (`duration-500`), foto zoom `duration-700`, dan ikon panah `↗` bergeser diagonal.
- **Pita Ajakan Partisipasi Ringkas:**
  - Container `rounded-3xl bg-muted p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4`:
  - Kiri: Judul `Melihat Proyek yang Bermasalah atau Terlambat di Wilayah Anda?` + subjudul `Sampaikan laporan dilengkapi lokasi dan foto bukti agar dapat diverifikasi instansi berwenang.`
  - Kanan: **Signal Red Pill CTA** `Sampaikan Laporan Warga ↗` (`/user/reports/create`) + Outline Pill `Daftar Akun Warga` (`/register`).
- **Jet Charcoal Footer (`src/components/shared/footer.tsx`):**
  - `bg-surface-dark text-white`: Identitas **SOROT Bali**, deretan pill tautan navigasi (`border-white/15 rounded-full hover:bg-white/10`), disclaimer verifikasi laporan warga, dan cakupan 9 kabupaten/kota Provinsi Bali.

---

## Pemetaan File Komponen (Sesuai `docs/coding-standards.md`)

| Komponen | Lokasi File |
| --- | --- |
| Halaman Home / Landing Page | `src/app/(public)/page.tsx` |
| Layout Public (Navbar + Footer) | `src/app/(public)/layout.tsx` |
| Navbar & Footer Shared | `src/components/shared/navbar.tsx`, `src/components/shared/footer.tsx` |
| Status & Risk Badge | `src/components/shared/status-badge.tsx` |
| Dual Progress Bar | `src/components/shared/progress-comparison.tsx` |
| 1. Tentang Website Ini (Hero + Intro) | `src/components/public/hero-section.tsx` |
| 2. Statistik Pembangunan | `src/components/public/project-statistics.tsx` |
| 3. Pembangunan Terbaru & Kartu | `src/components/public/latest-projects-section.tsx`, `src/components/public/project-card.tsx` |
| 4. Upaya Transparansi Alokasi | `src/components/public/transparency-efforts-section.tsx` |
| 5. Report Alokasi Dana Bulan Ini | `src/components/public/monthly-budget-report.tsx` |
| 6. Peta Pembangunan Bali | `src/components/public/bali-map-preview.tsx`, `src/components/public/project-map.tsx` |
| 7. Berita & Ajakan Partisipasi | `src/components/public/public-news-section.tsx` |
| Data Mock Awal (Proyek, Alokasi, Berita) | `src/lib/constants/mock-projects.ts` |
