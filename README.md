# SOROT — Platform Transparansi Pembangunan Bali

**SOROT** adalah platform digital terpusat untuk memantau progres fisik, realisasi anggaran, indikator risiko keterlambatan, serta menyampaikan dan melacak tindak lanjut laporan pembangunan publik di seluruh Provinsi Bali (8 kabupaten dan 1 kota).

Dikembangkan untuk ajang **Techomfest 2026**.

---

## Fitur Utama

- **Website Publik Tanpa Login (`/`):**
  - Pengantar publik **SOROT** dan daftar proyek infrastruktur & fasilitas umum terbaru.
  - Statistik pembangunan Provinsi Bali lengkap dengan proporsi status.
  - Upaya transparansi alokasi anggaran dan **Report Alokasi & Penyerapan Dana Bulanan**.
  - Peta interaktif sebaran proyek di 9 kabupaten/kota Bali (`Leaflet` + `React Leaflet`).
  - Berita & kabar pembangunan serta tindak lanjut laporan warga.
- **Panel Warga (`/user/*`):** Kirim laporan kendala lapangan dengan foto bukti, beri masukan, dan pantau timeline penanganan.
- **Panel Instansi Pemerintah (`/government/*`):** Kelola proyek instansi terverifikasi, perbarui progres fisik & realisasi anggaran, serta tindak lanjuti laporan warga.
- **Panel Super Admin (`/admin/*`):** Verifikasi instansi, moderasi laporan, pengawasan risiko/anomali lintas instansi, manajemen pengguna/wilayah/kategori, dan log aktivitas.

---

## Tech Stack & Design System

- **Framework:** Next.js (App Router), React, TypeScript (`strict`)
- **Styling & UI:** Tailwind CSS v4 (CSS-first `@theme inline`), `shadcn/ui`, `lucide-react`
- **Visual System:** *High-Contrast Editorial Monochrome & Signal Vermilion* (`#FFFFFF`, `#F4F4F6`, `#0D0D0F`, `#E62E2D`) dalam **Single Light Theme** (tanpa Dark Mode)
- **Tipografi:** `Manrope` (display, heading, & body) dan `JetBrains Mono` (`tabular-nums`)
- **Data, Peta & Validasi:** Supabase (PostgreSQL + PostGIS, Auth, RLS, Storage), `leaflet` + `react-leaflet`, `recharts`, `@tanstack/react-table`, `zod`, `react-hook-form`, `date-fns`, `@openrouter/sdk`

---

## Menjalankan Proyek Secara Lokal

```bash
# 1. Install dependensi
npm install

# 2. Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### Perintah Verifikasi

```bash
# Typecheck TypeScript
npx tsc --noEmit

# Linting ESLint
npm run lint

# Build produksi
npm run build
```

---

## Struktur Folder Utama

```text
sorot/
├── docs/                   # PRD, Architecture, Design System, Coding Standards, Roadmap
├── public/assets/images/   # Foto dokumentasi infrastruktur Bali
└── src/
    ├── app/                # Next.js App Router ((public), (auth), user, government, admin, api)
    ├── components/         # Diorganisir per panel (public, auth, user, government, admin, shared, ui)
    ├── lib/                # Helpers (project-risk, format-currency, format-date), constants, validations
    ├── services/           # Business logic & akses data terpisah dari UI
    └── types/              # Definisi tipe TypeScript
```

---

## Tim Pengembang (Techomfest 2026)

| Peran | Nama | Tanggung Jawab Utama |
| --- | --- | --- |
| **Developer 1** | **Arya** | Government Panel (`/government/*`), Admin Panel (`/admin/*`), Supabase DB/Migrations & RLS |
| **Developer 2** | **Sanjaya** | Public Website (`/`–`/planned`), Auth (`/login`–`/forgot-password`), User Panel (`/user/*`), Shared UI |
| **QA Tester** | **Ryan** | Test Plan (`docs/qa-test-plan.md`), Uji Integrasi & Keamanan RLS, Audit Responsivitas & Ketahanan Demo |

---

## Dokumentasi & Panduan Tim

- [Panduan Kolaborasi & Vibe Coding Tim (`CONTRIBUTING.md`)](CONTRIBUTING.md)
- [Aturan Agen AI (`AGENTS.md`)](AGENTS.md)
- [PRD (`docs/prd.md`)](docs/prd.md)
- [Architecture & Technical Contract (`docs/architecture.md`)](docs/architecture.md)
- [Design System (`docs/design.md`)](docs/design.md)
- [Landing Page Specification (`docs/landing-page-spec.md`)](docs/landing-page-spec.md)
- [Auth Pages Specification (`docs/auth-pages-spec.md`)](docs/auth-pages-spec.md)
- [Coding Standards (`docs/coding-standards.md`)](docs/coding-standards.md)
- [QA Test Plan (`docs/qa-test-plan.md`)](docs/qa-test-plan.md)
- [Roadmap (`docs/roadmap.md`)](docs/roadmap.md)
