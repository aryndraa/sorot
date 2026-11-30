# AGENTS.md — Proyek SOROT (Techomfest 2026)

Dokumen ini adalah aturan wajib bagi seluruh developer dan agen AI (*vibe coding*) pada repositori **SOROT — Platform Transparansi Pembangunan Bali**.

## 1. Wajib Dibaca Sebelum Menulis Kode

Sebelum membuat atau mengubah fitur apa pun, baca dokumen relevan di folder `docs/`:
- `docs/prd.md` — Tujuan produk, cakupan Bali, User Stories (P0–P2), dan 20 NFR.
- `docs/architecture.md` — Tech stack, 13 tabel database, nilai enum resmi, rumus risiko/anomali, aturan RLS, struktur folder, dan format API.
- `docs/design.md` — Design system (High-Contrast Editorial Monochrome & Signal Vermilion, Single Light Theme tanpa Dark Mode, tipografi `Manrope`, tanpa `uppercase` yang tidak dibutuhkan), badge status + ikon, layout 4 panel, dan state UI wajib.
- `docs/coding-standards.md` — Struktur folder lengkap, konvensi penamaan file/kode/DB, standar API, Conventional Commits, & checklist kualitas kode (Bab 11 & 13).
- `docs/landing-page-spec.md` — Struktur konten & komponen Landing Page (`/`).
- `docs/auth-pages-spec.md` — Spesifikasi layout, form, validasi Zod, dan mode akun demo untuk halaman `/login`, `/register`, dan `/forgot-password`.
- `docs/qa-test-plan.md` — Panduan & matriks pengujian end-to-end, keamanan RLS, responsivitas, dan ketahanan demo untuk **Ryan (QA)**.
- `docs/roadmap.md` — Pembagian tugas 5 fase untuk **Arya (Dev 1)**, **Sanjaya (Dev 2)**, dan **Ryan (QA Tester)**.
- `CONTRIBUTING.md` — Panduan onboarding Git, file terkunci, dan template prompt standar tim.

## 2. Batas Kepemilikan Folder (Anti-Konflik Git 2 Developer)

Jangan mengubah file di luar area tanggung jawabmu tanpa koordinasi / PR review:

| Peran | Folder Milik |
| --- | --- |
| **Dev 1 — Arya (Government & Admin + DB)** | `src/app/government/`, `src/app/admin/`, `src/app/api/government/`, `src/app/api/admin/`, `src/components/government/`, `src/components/admin/`, `src/services/government/`, `src/services/admin/`, `supabase/` |
| **Dev 2 — Sanjaya (Public, Auth & User)** | `src/app/(public)/`, `src/app/(auth)/`, `src/app/user/`, `src/app/api/public/`, `src/app/api/user/`, `src/components/public/`, `src/components/auth/`, `src/components/user/`, `src/services/public/`, `src/services/user/` |
| **Area Bersama (Wajib PR Review)** | `src/components/shared/`, `src/components/ui/`, `src/lib/`, `src/types/`, `src/hooks/`, `src/middleware.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `docs/`, `AGENTS.md` |

## 3. Standar Kode & Arsitektur (Wajib Dipatuhi)

- **Stack (Wajib Versi Terbaru):** Next.js (App Router, `next@latest`), React terbaru, TypeScript strict, Tailwind CSS terbaru (`tailwindcss@latest` / v4 CSS-first `@theme`), `shadcn/ui` terbaru (`shadcn@latest`), Supabase (PostgreSQL, Auth, RLS, Storage, PostGIS), Leaflet + React Leaflet, `@openrouter/sdk`, Zod, React Hook Form, `@tanstack/react-table`, Recharts, `date-fns`, `lucide-react`.
- **Konvensi Penamaan:**
  - Folder, komponen, utility, konstanta: `kebab-case` (`project-card.tsx`, `project-status.ts`).
  - Service: `<nama>.service.ts`; Schema Zod: `<nama>.schema.ts`; Types: `<nama>.types.ts`; Hook: `use-<nama>.ts`.
  - Variabel & fungsi: `camelCase` (boolean diawali `is`, `has`, `can`).
  - React Component, Type, Interface: `PascalCase` (tanpa prefiks `I`/`T`).
  - Konstanta global: `UPPER_SNAKE_CASE`.
  - Tabel & kolom database: `snake_case` plural (`projects`, `project_updates`, `report_status_histories`).
- **Organisasi Folder Komponen Berdasarkan Panel (`src/components/`):**
  - Setiap komponen baru **wajib** ditempatkan di folder sesuai panel tempat komponen tersebut digunakan:
    - `src/components/public/` → Website Publik (`src/app/(public)/*`)
    - `src/components/auth/` → Halaman Autentikasi (`src/app/(auth)/*`)
    - `src/components/user/` → Panel Warga (`src/app/user/*`)
    - `src/components/government/` → Panel Instansi Pemerintah (`src/app/government/*`)
    - `src/components/admin/` → Panel Super Admin (`src/app/admin/*`)
    - `src/components/shared/` → **Hanya** untuk komponen yang dipakai lintas ≥ 2 panel
    - `src/components/ui/` → **Hanya** untuk komponen dasar `shadcn/ui`
  - Jika komponen dalam satu panel semakin banyak, kelompokkan lagi dalam subfolder fitur/halaman (mis. `src/components/public/projects/`, `src/components/government/reports/`). Dilarang menaruh file komponen langsung di root `src/components/`.
- **Component & Logic Separation:**
  - Default gunakan **Server Component**; tambahkan `"use client"` hanya jika butuh state/interaktivitas browser.
  - Jangan taruh business logic kompleks di dalam komponen UI — pisahkan ke `src/services/`.
- **Validasi, Auth & API Response:**
  - Validasi input wajib memakai **Zod** di server (meski sudah divalidasi di client).
  - Setiap Route Handler wajib cek autentikasi dan role (`require-role.ts`) serta mengandalkan Supabase RLS.
  - Format respons JSON wajib konsisten:
    - Sukses: `{ success: true, message: "...", data: ... }`
    - Error: `{ success: false, message: "...", error: { code: "..." } }`
- **Keamanan & Ketahanan Demo (NFR-12 s.d. NFR-17):**
  - Jangan pernah mengekspos Supabase service role key atau OpenRouter API key ke client (`NEXT_PUBLIC_*`).
  - Semua fitur AI (`src/app/api/ai/*`) wajib memiliki *graceful fallback* — jika OpenRouter error/timeout, tampilkan pesan informatif tanpa membuat halaman crash.
  - Jangan pernah menampilkan stack trace mentah ke pengguna.
- **UI & Aksesibilitas (`docs/design.md`):**
  - Gunakan semantic Tailwind/shadcn tokens (dilarang hardcode hex di komponen) dan **Single Light Theme** (tanpa `.dark`, `dark:*`, `next-themes`, atau `theme-toggle`) dengan font `Manrope` (`font-medium` untuk body, `font-bold` untuk heading, serta warna body text pekat `#0D0D0F`/`#3F3F46` — hindari abu-abu terang dan hindari `uppercase` kecuali singkatan resmi).
  - Untuk animasi (fokus Landing Page), ikuti aturan performa di `docs/design.md`: hanya animasikan `transform` & `opacity` (GPU-accelerated, `scaleX` untuk progress bar), pakai `once: true` untuk scroll reveal (`motion/react` di client island kecil), hormati `prefers-reduced-motion`, dan dilarang *scroll-jacking*.
  - Status proyek & risiko wajib memakai kombinasi warna + teks + ikon `lucide-react` (NFR-07).
  - Setiap halaman data wajib punya `Loading` (Skeleton), `Empty State`, dan `Error State`.
- **Git & Kualitas Kode:**
  - Gunakan Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `test:`, `chore:`).
  - Sebelum selesai mengerjakan tugas, pastikan `npx tsc --noEmit` dan `npm run lint` lulus tanpa error.
