# Design System — SOROT (`docs/design.md`)

Kontrak desain antarmuka untuk **SOROT — Platform Transparansi Pembangunan Bali** (Techomfest 2026).  
Seluruh panel (**Public Website / Landing Page, User Panel, Government Panel, Admin Panel**) wajib mengikuti sistem desain **High-Contrast Editorial Monochrome & Signal Vermilion** dalam **Single Light Theme (tanpa Dark Mode)**, dengan tipografi modern **`Manrope`** + `JetBrains Mono`.

---

## 1. Arah Visual & Aturan Penggunaan Warna (Proporsi 60–30–10 ala Stodio)

- **Karakter:** Editorial kontras tinggi, tajam, bersih, dan berani — memadukan kanvas **Pure White (`#FFFFFF`)**, blok kontras **Jet Charcoal (`#0D0D0F`)**, gradasi teks **Two-Tone Black & Deep Zinc (`#0D0D0F` + `#52525B`)**, serta aksen tajam **Signal Vermilion Red (`#E62E2D`)**.
- **Aturan Wajib (Single Light Theme & Migration Rules untuk Agen):**
  1. **Single Light Theme — Tanpa Dark Mode:** Aplikasi menggunakan **1 tema tunggal (Light Mode)** dengan kontras editorial hitam-putih. **Hapus seluruh** blok `.dark`, `@custom-variant dark`, `ThemeProvider` (`next-themes`), `theme-toggle.tsx`, `use-theme.ts`, serta seluruh class `dark:*` di semua komponen; kunci `color-scheme: light` pada `:root`. *(Kontras gelap hanya hadir pada blok editorial sengaja seperti Hero inset, section Upaya Transparansi, kartu ringkasan bulanan, dan Footer melalui token `--surface-dark` `#0D0D0F`.)*
  2. **60% Pure White & Soft Neutral Gray (`#FFFFFF` & `#F4F4F6`):** Kanvas utama halaman dan permukaan kartu agar informasi proyek dan anggaran publik tampil bersih, terang, dan nyaman dibaca.
  3. **30% Jet Charcoal (`#0D0D0F` & `#18181B`):** Dipakai pada **Inset Rounded Hero Container** (`rounded-3xl bg-surface-dark text-white` di dalam bingkai putih `p-3 md:p-4`), **Full Dark Section** pada *Upaya Transparansi Anggaran* (`bg-surface-dark-elevated border-white/10`), kartu ringkasan kontras bulanan, **Footer Gelap**, serta **Dark Pill Button** (`bg-foreground text-background`) di atas latar putih.
  4. **10% Signal Vermilion Red (`#E62E2D`) — Surgical Accent:** Hanya dipakai sebagai titik fokus tajam untuk Primary Pill CTA (`bg-primary text-primary-foreground` + `↗`), aksen geometris kecil logo **SOROT**, indikator sorotan pemantauan khusus, dan ring fokus. Dilarang memakai merah sebagai background section penuh.
  5. **Anti-"AI Slop" pada Visual & Konten (Pendekatan Publik):**
     - **Dilarang menaruh badge/pill kecil (*eyebrow badge*) di atas judul (`h1`/`h2`) setiap section** — biarkan judul section tampil langsung, bersih, dan tegas tanpa label pill berulang di atasnya.
     - **Dilarang menggunakan `uppercase` (`ALL CAPS` / `text-xs uppercase tracking-wider`) jika tidak dibutuhkan** pada label, subjudul, tombol, menu navigasi, badge, maupun header tabel. Gunakan *Sentence case* atau *Title Case* wajar; huruf kapital penuh hanya diizinkan untuk singkatan/akronim resmi (**SOROT**, **PUPR**, **API**) dan kode proyek (`BLI-DPS-2026-004`).
     - Dilarang memakai gradasi neon ungu/biru, shadow hitam kasar, atau emoji di UI (judul, tombol, badge, sidebar). Selalu gunakan ikon `lucide-react` (`strokeWidth={1.75}`, ukuran `16px`–`20px`).
     - Dilarang memakai jargon marketing startup/SaaS klise (*"Solusi Cerdas All-in-One"*, *"Tingkatkan Efisiensi 10x"*, atau badge tiga kata klise *"Cepat · Aman · Modern"*).
     - Dilarang membuat *floating popup* notifikasi palsu bergaya iklan fintech atau menampilkan kartu testimoni avatar stok fiktif.
     - Gunakan bahasa layanan publik yang jujur, membumi, dan dekat dengan warga Bali.
  6. **Aksesibilitas (NFR-05 s.d. NFR-07):** Status proyek, tingkat risiko, dan status laporan wajib memadukan warna + label teks + ikon `lucide-react`. Dilarang hardcode warna hex di dalam file komponen TSX — selalu gunakan semantic CSS variables dari `globals.css`.

---

## 2. Palet Warna & Token CSS (`src/app/globals.css`)

Terapkan tepat token tunggal `:root` dan `@theme inline` berikut pada `src/app/globals.css` (tanpa `.dark` atau `@custom-variant dark`):

### A. Brand & Surface Tokens (`:root`, `color-scheme: light`)
| Token | Nilai Hex | Penggunaan |
| --- | --- | --- |
| `--background` | `#FFFFFF` *(Pure Crisp White)* | Kanvas utama halaman |
| `--foreground` | `#0D0D0F` *(Jet Charcoal Ink)* | Teks utama kontras tinggi |
| `--card` / `--popover` | `#FFFFFF` | Kartu melayang, tabel, dropdown, modal |
| `--card-foreground` | `#0D0D0F` | Teks di atas kartu |
| `--primary` | `#E62E2D` *(Signal Vermilion Red)* | Primary Pill CTA & surgical accent utama |
| `--primary-foreground` | `#FFFFFF` | Teks di atas `--primary` |
| `--surface-dark` | `#0D0D0F` *(Jet Charcoal)* | Inset Hero container, section gelap kontras tinggi, footer |
| `--surface-dark-elevated` | `#18181B` | Kartu di dalam section gelap (`border-white/10`) |
| `--secondary` / `--muted` | `#F4F4F6` *(Soft Neutral Zinc)* | Permukaan kartu Bento, tab non-aktif, frame peta |
| `--secondary-foreground` | `#0D0D0F` | Teks di atas `--secondary` |
| `--muted-foreground` | `#3F3F46` *(Deep Zinc 700 — kontras tinggi untuk body/deskripsi agar Manrope tidak tipis)* | Subjudul, body deskripsi, metadata, keterangan |
| `--editorial-gray` | `#52525B` *(Deep Slate Zinc 600)* | Kata kunci akhir pada heading/statement *two-tone* |
| `--accent` | `#F4F4F6` | Latar hover lembut |
| `--accent-foreground` | `#0D0D0F` | Teks di atas `--accent` |
| `--destructive` | `#DC2626` | Aksi hapus & peringatan kritis |
| `--destructive-foreground` | `#FFFFFF` | Teks di atas `--destructive` |
| `--border` / `--input` | `#E4E4E7` *(Neutral Zinc Hairline)* | Garis pemisah halus, border dashed, & input formulir |
| `--ring` | `#E62E2D` | Indikator fokus keyboard (`focus-visible:ring-2`) |
| `--radius` | `1rem` *(16px base)* | Dasar radius (`rounded-2xl` / `rounded-3xl` untuk bento, `rounded-full` untuk pill) |

> **Mapping `@theme inline` (Tailwind CSS v4):** Daftarkan `--color-surface-dark: var(--surface-dark);`, `--color-surface-dark-elevated: var(--surface-dark-elevated);`, `--color-editorial-gray: var(--editorial-gray);`, serta font `--font-heading: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;`, `--font-sans: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;`, dan `--font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace;`.

### B. Warna & Ikon Semantik Status (NFR-07: Wajib Pill `rounded-full` + Warna + Teks + Ikon)

**Status Proyek (`projects.status`)**
| Value | Label UI | Warna Badge | Ikon (`lucide-react`) |
| --- | --- | --- | --- |
| `planned` | Direncanakan | `bg-zinc-100 text-zinc-700 border-zinc-200` | `CalendarClock` |
| `ongoing` | Berjalan | `bg-zinc-900 text-white border-zinc-900` | `Activity` |
| `completed` | Selesai | `bg-emerald-50 text-emerald-700 border-emerald-200` | `CheckCircle2` |
| `delayed` | Terlambat | `bg-red-50 text-red-700 border-red-200` | `AlertTriangle` |

**Tingkat Risiko (`riskLevel`)**
| Value | Label UI | Warna Badge | Ikon (`lucide-react`) |
| --- | --- | --- | --- |
| `low` | Risiko Rendah | `bg-emerald-50 text-emerald-700 border-emerald-200` | `ShieldCheck` |
| `medium` | Perlu Perhatian | `bg-amber-50 text-amber-800 border-amber-200` | `AlertCircle` |
| `high` | Risiko Tinggi | `bg-red-50 text-red-700 border-red-200` | `ShieldAlert` |

**Status Laporan Warga (`reports.status`)**
- `received` (Diterima): `bg-zinc-100 text-zinc-700 border-zinc-200` + `Inbox`
- `verified` (Diverifikasi): `bg-zinc-900 text-white border-zinc-900` + `BadgeCheck`
- `in_progress` (Ditindaklanjuti): `bg-amber-50 text-amber-800 border-amber-200` + `Wrench`
- `resolved` (Selesai): `bg-emerald-50 text-emerald-700 border-emerald-200` + `CheckCircle2`
- `rejected` (Ditolak): `bg-red-50 text-red-700 border-red-200` + `XCircle`

---

## 3. Tipografi Modern (`Manrope`: Body Medium + Heading Bold) & Pola Visual Khas Stodio

- **Display, Heading & Body (`Manrope` via `next/font/google`, `--font-manrope`):**
  - Muat weight `500`, `600`, `700`, `800`. Karena karakter `Manrope` cukup ramping, **terapkan ketebalan minimum `font-medium` (`500`) untuk seluruh body text** dan **`font-bold` (`700`) untuk seluruh heading (`h1`–`h6`) serta angka besar KPI**.
  - Atur langsung di `@layer base` `src/app/globals.css`:
    - `body { @apply bg-background text-foreground font-sans font-medium antialiased; }`
    - `h1, h2, h3, h4, h5, h6 { @apply font-heading font-bold tracking-tight; }`
  - Tracking rapat untuk heading: `tracking-tight` (`-0.025em` s.d. `-0.035em`), ukuran Hero `text-4xl sm:text-5xl lg:text-[56px] leading-[1.06]`; body menggunakan `leading-relaxed`.
- **Aturan Warna & Kontras Teks (Anti-Pucat untuk `Manrope`):**
  - **Dilarang memakai warna abu-abu terlalu terang/pucat pada body text** (misalnya `text-zinc-400`, `text-zinc-500`, atau `opacity` rendah di atas latar putih).
  - Paragraf utama wajib memakai `text-foreground` (`#0D0D0F`) atau `text-zinc-800`; teks deskripsi sekunder di atas putih memakai `text-muted-foreground` (`#3F3F46` — pekat dan mudah dibaca).
  - Pada permukaan gelap (`bg-surface-dark`), teks deskripsi wajib memakai `text-zinc-200` atau `text-zinc-300` (jangan `text-zinc-400`/`text-zinc-500`).
- **Aturan Kapitalisasi (Tanpa `uppercase` Berlebihan):**
  - **Dilarang menggunakan utility class `uppercase` atau teks `ALL CAPS`** pada label, kategori, metadata, tombol, navigasi, badge status, dan header tabel jika tidak dibutuhkan. Gunakan *Sentence case* atau *Title Case* normal agar tampilan tetap ramah publik dan natural (kapital penuh hanya untuk singkatan resmi seperti **SOROT**, **PUPR**, atau kode proyek `BLI-BDG-2026-014`).
- **Data, Angka & Kode (`JetBrains Mono` + `tabular-nums`, `--font-jetbrains-mono`):**
  - Wajib untuk nilai Rupiah (`Rp 428,6 M`, `Rp 1.250.000.000`), persentase progres (`64,2%`), angka besar statistik (`128`, `74`, `41`, `13`), dan kode proyek (`BLI-BDG-2026-014`).
- **Two-Tone Display Statement:**
  - Kalimat inti menggunakan `text-foreground font-bold` disambung kata kunci/kalimat penjelas menggunakan `text-editorial-gray font-semibold` (`#52525B`) dalam font `Manrope`.
- **Format Lokalisasi Indonesia:** Rupiah (`Rp 1.250.000.000` / `Rp 12,4 M`) dan tanggal `date-fns` locale `id` (`29 Nov 2026`).
- **Pola Komponen Khas Referensi:**
  - **Clean Direct Headings (Tanpa Badge di Atas Title):** Setiap section langsung dibuka dengan `h1`/`h2` bersih (`font-heading`), **tanpa** badge/pill kecil di atasnya.
  - **Dashed Stat Dividers:** Pada strip statistik, setiap angka besar `tabular-nums` dipisahkan dari judul dan keterangannya oleh garis putus-putus tipis `border-t border-dashed border-border pt-3`.
  - **Primary Signal Red Pill Button:** `inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium transition hover:opacity-90` + `ArrowUpRight` (`h-4 w-4`).
  - **Contrast White Pill Button (di atas permukaan gelap):** `inline-flex items-center gap-2 rounded-full bg-white text-[#0D0D0F] px-6 py-2.5 text-sm font-medium hover:bg-zinc-100`.
  - **Contrast Dark Pill Button (di atas permukaan putih):** `inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-2.5 text-sm font-medium hover:opacity-90`.
  - **Spacing & Container:** Container publik `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`; jarak vertikal antar-section `py-14 md:py-20`.

---

## 4. Sistem Animasi & Micro-Interactions (Ringan, 60fps, Fokus Landing Page)

Animasi dirancang agar Landing Page terasa hidup, responsif, dan interaktif saat dieksplorasi publik tanpa membebani perangkat maupun waktu muat awal (**NFR-01 ≤ 3 detik**).

### A. Prinsip Performa & Kehalusan Animasi (Wajib Dipatuhi)
1. **Kurva Easing Standar (*Buttery-Smooth Editorial*):** Wajib gunakan kurva **Expo-Out `[0.16, 1, 0.3, 1]`** (di CSS Tailwind: `ease-[cubic-bezier(0.16,1,0.3,1)]`) agar gerakan meluncur lembut dan mendarat perlahan tanpa berhenti mendadak (*no abrupt stop*).
2. **Hanya Properti GPU (`transform` & `opacity`):** Dilarang menganimasikan `width`, `height`, `top`, `left`, `margin`, atau `blur` besar saat scroll agar bebas *layout thrashing*. Untuk mengisi progress bar dan bar sektor anggaran, wajib gunakan `transform: scaleX(...)` dengan `origin-left`.
3. **CSS Murni + `motion/react` di Client Island Kecil:** Gunakan transisi CSS murni untuk *hover/active micro-interactions*, dan gunakan paket ringan `motion` (`motion/react`) **hanya** pada wrapper/komponen interaktif kecil (`"use client"`) agar halaman utama (`page.tsx`) tetap cepat sebagai Server Component.
4. **One-Shot Scroll Reveal Perlahan (`once: true`):** Seluruh animasi masuk saat scroll wajib memakai `viewport={{ once: true, amount: 0.15 }}` dengan durasi anggun **`0.85s`–`1.05s`**, easing `[0.16, 1, 0.3, 1]`, dan perpindahan lembut (`y: 24 → 0`) agar tidak terasa terburu-buru maupun berulang saat scroll naik-turun.
5. **Dilarang *Scroll-Jacking* & Efek Berat:** Dilarang membajak *native browser scroll*, memakai partikel/canvas/WebGL berat, atau menunda visibilitas konten Hero di atas `150ms`.
6. **Hormati `prefers-reduced-motion` (NFR-05):** Gunakan `useReducedMotion()` (dan `@media (prefers-reduced-motion: reduce)`) untuk menonaktifkan translasi/count-up bagi pengguna yang sensitif terhadap gerakan.

### B. 6 Pola Interaksi & Animasi Utama di Landing Page (`/`)
1. **Hero Staggered Reveal (Cinematic Slow Settle):** Headline `Manrope`, 3 poin ringkas, dan 2 Pill CTA muncul berurutan halus (**durasi `0.95s`**, `staggerChildren: 0.13`, `y: 24 → 0`, easing `[0.16, 1, 0.3, 1]`), sementara foto infrastruktur Bali melakukan *slow subtle settle* (**`scale: 1.06 → 1` selama `1.5s`**).
2. **Smooth Pill CTA & Panah `ArrowUpRight` (`↗`) Hover (CSS Murni):** Pada tombol pill dan tombol ikon bundar `↗`, gunakan transisi lebih perlahan (**`duration-300` s.d. `duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`**) agar pergeseran diagonal panah (`group-hover:translate-x-0.5 group-hover:-translate-y-0.5`) terasa mulus tanpa kesan patah, serta feedback tekan `active:scale-[0.98]`.
3. **Slow Smooth Count-Up Angka Statistik & Ringkasan Dana (`tabular-nums`):** Angka besar pada *Statistik Pembangunan Bali* dan *Report Alokasi Dana Bulan Ini* berhitung naik perlahan (**`1.6s`–`2.0s`**, kurva *ease-out-expo*, sekali saat masuk layar) dengan `tabular-nums` sehingga angka melambat lembut mendekati nilai akhir tanpa menggeser lebar kolom.
4. **Smooth GPU Bar Fill (`scaleX`):** Dual Progress Bar kartu proyek dan 4 bar sektor di *Report Alokasi Dana Bulan Ini* terisi perlahan dari kiri (**`scaleX: 0 → 1`, `origin-left`, durasi `1.15s`–`1.3s`, `delay: 0.15s`**, easing `[0.16, 1, 0.3, 1]`) saat masuk viewport.
5. **Damped Spring Filter Pill & Smooth Card Hover (`Pembangunan Terbaru` & `Berita`):** Tab filter kategori memakai *damped spring* lembut (`layoutId`, `transition={{ type: "spring", stiffness: 240, damping: 28, mass: 0.9 }}`), pergantian daftar kartu memakai fade + lift halus (**`0.45s`**), dan hover kartu mengangkat lembut (`hover:-translate-y-1 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`) sambil zoom foto perlahan (`group-hover:scale-[1.04] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`) serta transisi tombol bundar `↗` menjadi merah `bg-primary text-white`.
6. **Gentle Map `flyTo` per Kabupaten/Kota:** Mengklik pill wilayah di *Peta Pembangunan di Bali* menggerakkan kamera Leaflet secara halus (**`map.flyTo(..., { duration: 1.2, easeLinearity: 0.25 })`**) ke kabupaten/kota tujuan tanpa reload.

### C. Batas Animasi di Dashboard 4 Panel (`/user`, `/government`, `/admin`)
Di halaman operasional/dashboard, batasi animasi hanya pada *micro-interactions* cepat (`150ms`–`200ms` transisi hover tabel, modal, `Sheet` drawer, dan `Skeleton`) tanpa *scroll-reveal* agar pekerjaan petugas dan admin tetap instan.

---

## 5. Blueprint Landing Page (`/`) — Pendekatan Publik 7 Pesan Utama (Stodio Monochrome × Signal Red)

Susun Landing Page (`src/app/(public)/page.tsx`) mengikuti ritme warna kontras **Pure White (`#FFFFFF`) ↔ Jet Charcoal (`#0D0D0F`) ↔ Signal Red (`#E62E2D`)**, dengan **7 pesan pendekatan publik** yang mengalir natural:

1. **Inset Dark Hero Container & Navbar Menyatu (`src/components/shared/navbar.tsx` + `src/components/public/hero-section.tsx`) — Pesan 1: Tentang Website Ini:**
   - **Bingkai Luar Putih (`p-3 md:p-4 bg-background`):** Membungkus **Hero Container Gelap (`rounded-3xl bg-surface-dark text-white overflow-hidden relative`)** dengan foto dokumentasi infrastruktur Bali berlapis *dark atmospheric overlay* (`bg-gradient-to-t from-black/85 via-black/55 to-black/40`).
   - **Navbar di Atas Hero (atau Sticky Bar di halaman lain):** Kiri logo **SOROT Bali** (mark geometris kecil aksen merah `--primary` + teks putih); tengah link bersih (`Beranda`, `Proyek`, `Alokasi Dana`, `Peta Bali`, `Berita`); kanan `Masuk` dan **White Pill CTA** `Sampaikan Laporan ↗` (`bg-white text-[#0D0D0F] rounded-full`). Mobile memakai `Sheet` drawer rapi (NFR-09). *(Tanpa ThemeToggle.)*
   - **Area Hero (Tanpa badge di atas `h1`):**
     - Kiri bawah: Headline `Manrope` putih tegas (*"Ketahui Ke Mana Anggaran Pembangunan Bali Bekerja untuk Warga."*), serta 3 poin ringkas di bawahnya (`+ Pantau Progres · + Cek Alokasi Dana · + Laporkan Kendala`).
     - Kanan bawah: Deskripsi singkat + **2 Pill CTA sejajar**: `Telusuri Proyek ↗` (**Signal Red Pill `bg-primary text-primary-foreground`**) dan `Laporan Bulan Ini ↗` (**White Pill `bg-white text-[#0D0D0F]`**).
   - **Blok Pengantar Publik Putih di Bawah Hero (`bg-background`):** Statement *two-tone* `Manrope` (`text-foreground` + `text-editorial-gray`) yang menjelaskan fungsi **SOROT** secara membumi tanpa login + *Pill Search Bar* bersih (`rounded-full bg-muted p-1.5 border border-border`) untuk langsung mencari nama jalan/proyek/kabupaten.

2. **Pesan 2 — Statistik Pembangunan Bali (`src/components/public/project-statistics.tsx`, Latar Putih `#FFFFFF`):**
   - Strip 4 angka besar hitam tajam (`font-heading text-4xl md:text-5xl font-bold tracking-tight tabular-nums`) tanpa kotak berat, masing-masing dipisahkan oleh **garis putus-putus (`border-t border-dashed border-border pt-3`)** sebelum judul (`font-bold`) dan deskripsi 1 baris (`font-medium text-muted-foreground`):
     - **Proyek Publik Terdata** · **Sedang Dikerjakan** · **Telah Rampung 100%** · **Dalam Pemantauan Khusus** (angka ke-4 memakai aksen `text-primary`).

3. **Pesan 3 — Pembangunan Terbaru (`src/components/public/latest-projects-section.tsx`, `project-card.tsx`, Latar Putih + Kartu `#F4F4F6`):**
   - **Header Split (tanpa badge di atas judul):** Kiri `h2` langsung (`font-bold`) + subjudul singkat; kanan pill filter kategori kebutuhan publik (`Semua`, `Jalan & Jembatan`, `Drainase & Air Bersih`, `Sekolah & Kesehatan`, `Fasilitas Umum`) — aktif memakai `bg-foreground text-background rounded-full`, non-aktif `bg-muted text-foreground/80 rounded-full`.
   - **Grid 3 Kolom Kartu Proyek Soft Bento (`rounded-3xl bg-muted p-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md`):**
     - Atas: Foto proyek `16:10` (`rounded-2xl overflow-hidden`) dengan **Floating Pill Badge** (`StatusBadge`) di pojok kiri atas.
     - Bawah: Sub-kontainer putih `rounded-2xl bg-card p-4 space-y-3` berisi wilayah kabupaten/kota · instansi pelaksana, judul proyek, **Dual Progress Bar** (`bg-foreground` untuk progres normal, `bg-emerald-600` untuk selesai, dan `bg-primary` merah untuk terlambat vs garis penanda target jadwal), nilai pagu & serapan (`tabular-nums`), dan tombol ikon bundar `↗` ke `/projects/[id]`.

4. **Pesan 4 — Upaya Membuat Penggunaan Alokasi yang Transparan (`src/components/public/transparency-efforts-section.tsx`, Full Dark Section `bg-surface-dark text-white`):**
   - Blok kontras gelap penuh dengan garis pembagi halus `border-white/10`:
   - **Header Split (tanpa badge di atas judul):** Kiri `h2` putih tegas (`font-bold`, *Upaya Transparansi Anggaran*); kanan statement ringkas `text-zinc-200 font-medium`.
   - **Grid 3 Kartu Gelap (`grid-cols-1 md:grid-cols-3 gap-5`):** Masing-masing memakai `rounded-2xl bg-surface-dark-elevated border border-white/10 p-6` dengan penanda nomor/ikon aksen merah `--primary`:
     1. *Rincian Pagu & Kontrak Terbuka*
     2. *Uji Silang Serapan Dana vs Progres Fisik*
     3. *Pengawasan Bersama Warga & Foto Bukti*

5. **Pesan 5 — Report Alokasi Dana Bulan Ini (`src/components/public/monthly-budget-report.tsx`, `#alokasi-dana`, Latar Putih `#FFFFFF`):**
   - Header langsung `h2` (*Report Alokasi & Penyerapan Dana — November 2026*) + subjudul ringkas (tanpa badge di atas judul), diikuti Bento 2 kolom (`grid-cols-1 lg:grid-cols-12 gap-5`):
     - **Panel Kiri (`lg:col-span-5`, Kartu Kontras `rounded-3xl bg-surface-dark text-white p-6 md:p-7`):** Ringkasan Alokasi & Serapan Bulan Ini (Total Pagu, Realisasi Bulan Ini, serapan kumulatif vs rata-rata progres fisik `tabular-nums`, dan sorotan proyek perlu peninjauan dengan aksen `--primary`).
     - **Panel Kanan (`lg:col-span-7`, `rounded-3xl bg-muted p-6 md:p-7`):** Distribusi Alokasi per 4 Sektor Publik menggunakan bar proporsi tegas berwarna hitam arang `bg-foreground` & aksen `bg-primary` + tombol pill `Lihat Rincian Proyek & Anggaran ↗` (`/projects`).

6. **Pesan 6 — Peta Pembangunan di Bali (`src/components/public/bali-map-preview.tsx`, Latar Putih + Frame `#F4F4F6`):**
   - Header langsung `h2` ramah warga (*Peta Pembangunan di Bali*, tanpa badge di atas judul), pill filter wilayah cepat monokrom, area peta Leaflet dalam frame Bento `rounded-3xl bg-muted p-3`, legenda status putih bersih (`rounded-2xl bg-card p-3 shadow-sm border border-border`), dan tombol pill `Buka Peta Layar Penuh ↗` (`/map`).

7. **Pesan 7 — Berita & Kabar Pembangunan (`src/components/public/public-news-section.tsx`, `#berita`) + Ajakan Partisipasi + Jet Charcoal Footer (`src/components/shared/footer.tsx`):**
   - **Section Berita & Kabar Pembangunan (Latar Putih):** Header langsung `h2` + subjudul (tanpa badge di atas judul), menampilkan **1 berita utama bergambar** (`rounded-3xl bg-muted p-2.5`) dan **3 kabar terbaru** dalam kartu `rounded-2xl bg-muted p-5`.
   - **Pita Ajakan Partisipasi Ringkas:** Kartu `rounded-3xl bg-muted p-6 md:p-8` (*"Menemukan proyek yang terkendala di lingkungan Anda?"* + **Signal Red Pill CTA** `Sampaikan Laporan Warga ↗` & Outline Pill `Daftar Akun Warga`).
   - **Jet Charcoal Footer (`bg-surface-dark text-white`):** Identitas **SOROT Bali**, pill navigasi cepat (`border-white/15 rounded-full`), disclaimer resmi verifikasi laporan masyarakat, serta cakupan 9 kabupaten/kota Provinsi Bali.

---

## 6. Konsistensi Dashboard 4 Panel (`/user`, `/government`, `/admin`) & 3 State Wajib

- **Dashboard Panels (Single Light Theme):**
  - Mewarisi palet **Pure White (`#FFFFFF`), Neutral Gray (`#F4F4F6`), Jet Charcoal (`#0D0D0F`), Signal Vermilion Red (`#E62E2D`)**, serta font **`Manrope`** + `JetBrains Mono` (tanpa `uppercase` berlebihan pada label/header tabel).
  - Sidebar kiri tetap (`w-64` desktop, `Sheet` drawer mobile — NFR-09) dengan background `bg-card` dan item navigasi aktif berbentuk pill `rounded-full bg-foreground text-background` (atau aksen dot `--primary`).
  - Topbar ringkas (`h-14 border-b border-border`) berisi Breadcrumb, pill badge peran (`Warga`, `Instansi`, `Super Admin`), dan menu profil (tanpa `ThemeToggle`).
  - Kartu KPI dan tabel data memakai `rounded-2xl border border-border bg-card`, tombol utama `rounded-full`, dan angka `tabular-nums`.
- **Komponen Shared Wajib (`src/components/shared/`):**
  `navbar.tsx`, `footer.tsx`, `data-table.tsx`, `status-badge.tsx`, `search-input.tsx`, `pagination.tsx`, `file-upload.tsx`, `confirm-dialog.tsx`, `progress-comparison.tsx`.
- **3 State Wajib di Setiap Halaman Data:**
  1. **Loading State:** `Skeleton` (`rounded-2xl`) mengikuti bentuk kartu bento/tabel.
  2. **Empty State:** Ikon `lucide-react` + teks jelas + tombol pill aksi/reset filter.
  3. **Error / AI Fallback State:** Alert rapi (`rounded-2xl`) + tombol pill *"Coba Lagi"* (NFR-12, NFR-18).
