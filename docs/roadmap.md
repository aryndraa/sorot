# Roadmap & Pembagian Tugas — SOROT (Techomfest 2026)

Tim 3 orang:
- **Arya (Dev 1):** Government Panel, Admin Panel, Database & RLS.
- **Sanjaya (Dev 2):** Public Website, Auth, User Panel, Shared UI.
- **Ryan (QA):** Test Plan, Uji RLS & Keamanan, Integrasi End-to-End, Audit 20 NFR & Ketahanan Demo.

---

## Fase 0 — Fondasi & Kontrak Vibe Coding (Wajib Sebelum Coding Fitur)
- [ ] **[Fondasi Bersama — Arya + Sanjaya]** Inisialisasi repo Next.js App Router, TypeScript, Tailwind, `shadcn/ui`, ESLint/Prettier, dan kerangka folder standar.
- [ ] **[Fondasi Bersama — Arya + Sanjaya]** Review & finalisasi `AGENTS.md`, `CONTRIBUTING.md`, dan `docs/design.md`.
- [ ] **[Gov & Admin — Arya]** Setup Supabase: migrasi 13 tabel + PostGIS, `seed.sql` wilayah Bali & data demo, commit `src/types/database.types.ts`.
- [ ] **[Fondasi Bersama — Arya + Sanjaya]** Definisikan kontrak API (`src/types/api.types.ts`), konstanta status (`src/lib/constants/`), dan skema Zod inti (`src/lib/validations/`).
- [ ] **[QA — Ryan]** Susun Test Plan (`docs/qa-test-plan.md`) & matriks uji dari User Stories (P0–P2) dan 20 NFR.

## Fase 1 — Core Auth, RLS & Shared UI
- [ ] **[Public & User — Sanjaya]** Implementasi Auth (`/login`, `/register`, `/forgot-password`, `/reset-password`), `middleware.ts`, dan helper `get-user.ts` / `require-role.ts`.
- [ ] **[Gov & Admin — Arya]** Implementasi Supabase RLS policies (3 role) dan Storage buckets (`project-media`, `report-media`, `agency-docs`).
- [ ] **[Public & User — Sanjaya]** Bangun Shared UI Components (`navbar`, `footer`, `data-table`, `status-badge`, `search-input`, `pagination`, `file-upload`, `confirm-dialog`).
- [ ] **[QA — Ryan]** Verifikasi auth flow, isolasi akses antar-role (NFR-16), dan proteksi secret key (NFR-17).

## Fase 2 — Pengembangan MVP Paralel (Prioritas P0)
- [ ] **[Gov & Admin — Arya]** Panel Admin: Verifikasi & pengelolaan instansi (`/admin/agencies/*`) [US-ADM-01..02].
- [ ] **[Gov & Admin — Arya]** Panel Instansi: CRUD proyek, update progres & realisasi anggaran (`/government/projects/*`) [US-GOV-01..06].
- [ ] **[Gov & Admin — Arya]** Panel Instansi: Antrean laporan masyarakat & tindak lanjut (`/government/reports/*`) [US-GOV-07..08].
- [ ] **[Public & User — Sanjaya]** Public Website: Beranda, Jelajah Proyek (search/filter/pagination), Detail Proyek (`/`, `/projects`, `/projects/[id]`) [US-PUB-01..06].
- [ ] **[Public & User — Sanjaya]** User Panel: Dashboard warga, buat laporan & lacak status (`/user/dashboard`, `/user/reports/*`) [US-USER-01..04].
- [ ] **[QA — Ryan]** Uji integrasi end-to-end alur utama MVP lintas 3 role + cek konsistensi UI antar-panel.

## Fase 3 — Fitur Nilai Tambah (P1) & Integrasi Peta + AI (P2)
- [ ] **[Public & User — Sanjaya]** Peta interaktif Bali (`/map` Leaflet), `/planned`, perbandingan proyek, upload foto bukti, masukan warga, profil & pengaturan [US-PUB-07..09, US-USER-05..09].
- [ ] **[Gov & Admin — Arya]** Dashboard statistik (`recharts`), Pengawasan Risiko/Anomali (`/admin/oversight`), moderasi laporan, manajemen user/wilayah/kategori & log aktivitas [US-GOV-09..12, US-ADM-03..12].
- [ ] **[Fondasi Bersama — Arya + Sanjaya]** Integrasi AI OpenRouter (`public-assistant`, `report-assistant`) dengan *graceful fallback* (NFR-12) [US-PUB-10, US-GOV-13].

## Fase 4 — Audit NFR, Ketahanan Demo & Finalisasi Lomba
- [ ] **[QA — Ryan]** Audit 20 NFR: responsivitas (NFR-08–09), konsistensi tema & tipografi (NFR-10–11), aksesibilitas (NFR-05–07), akun demo 3 role, & simulasi AI down (NFR-12–15).
- [ ] **[Fondasi Bersama — Arya + Sanjaya]** Deploy Vercel, audit performa (≤3s NFR-01), zero TS/ESLint error, & dry-run presentasi demo lomba.
