# Standar Penulisan Kode & Penamaan Folder — SOROT

Dokumen ini diturunkan langsung dari **Bab 11 (Struktur Folder)** dan **Bab 13 (Standar Penulisan Kode dan Konvensi Penamaan)** pada spesifikasi Notion **Proyek SOROT - Techomfest 2026**, serta disesuaikan untuk kolaborasi 2 Developer + 1 QA dengan *vibe coding*.

---

## 1. Struktur Folder Standar & Kepemilikan Area

```text
sorot/
├── public/
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── illustrations/
│   ├── logos/
│   └── favicon.ico
│
├── docs/                                # Konteks PRD, arsitektur, desain, & standar
│   ├── prd.md
│   ├── architecture.md
│   ├── design.md
│   ├── coding-standards.md
│   ├── auth-pages-spec.md
│   ├── landing-page-spec.md
│   ├── qa-test-plan.md
│   └── roadmap.md
│
├── src/
│   ├── app/
│   │   ├── (public)/                    # [Dev 2 — Sanjaya] Website publik tanpa login
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── map/page.tsx
│   │   │   └── planned/page.tsx
│   │   │
│   │   ├── (auth)/                      # [Dev 2 — Sanjaya] Autentikasi
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   │
│   │   ├── user/                        # [Dev 2 — Sanjaya] Panel Warga (role: citizen)
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── create/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── feedbacks/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   ├── government/                  # [Dev 1 — Arya] Panel Instansi (role: government)
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── create/page.tsx
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── edit/page.tsx
│   │   │   │       ├── progress/page.tsx
│   │   │   │       └── budget/page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── feedbacks/page.tsx
│   │   │   ├── planned/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   ├── admin/                       # [Dev 1 — Arya] Panel Super Admin (role: admin)
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── agencies/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── create/page.tsx
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx
│   │   │   │       └── edit/page.tsx
│   │   │   ├── users/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   └── moderation/page.tsx
│   │   │   ├── oversight/page.tsx
│   │   │   ├── regions/page.tsx
│   │   │   ├── categories/page.tsx
│   │   │   ├── activity-logs/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── public/                  # [Dev 2 — Sanjaya] projects, regions, categories
│   │   │   ├── user/                    # [Dev 2 — Sanjaya] reports, feedbacks, profile
│   │   │   ├── government/              # [Dev 1 — Arya] projects (+progress/budget), reports, feedbacks, profile
│   │   │   ├── admin/                   # [Dev 1 — Arya] agencies, users, projects, reports, regions, categories, oversight, activity-logs, settings
│   │   │   ├── ai/                      # [Bersama] report-assistant, public-assistant
│   │   │   └── webhooks/
│   │   │
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── loading.tsx
│   │
│   ├── components/
│   │   ├── ui/                          # [Bersama] Komponen dasar shadcn/ui
│   │   ├── shared/                      # [Bersama] Komponen lintas >= 2 panel (navbar, footer, data-table, status-badge, dll.)
│   │   ├── public/                      # [Dev 2 — Sanjaya] Komponen khusus Website Publik (app/(public)/*)
│   │   ├── auth/                        # [Dev 2 — Sanjaya] Komponen khusus Autentikasi (app/(auth)/*)
│   │   ├── user/                        # [Dev 2 — Sanjaya] Komponen khusus Panel Warga (app/user/*)
│   │   ├── government/                  # [Dev 1 — Arya] Komponen khusus Panel Instansi (app/government/*)
│   │   └── admin/                       # [Dev 1 — Arya] Komponen khusus Panel Super Admin (app/admin/*)
│   │
│   ├── services/                        # Business logic & akses data (terpisah dari UI)
│   │   ├── public/                      # [Dev 2 — Sanjaya]
│   │   ├── user/                        # [Dev 2 — Sanjaya]
│   │   ├── government/                  # [Dev 1 — Arya]
│   │   ├── admin/                       # [Dev 1 — Arya]
│   │   └── ai/                          # [Bersama]
│   │
│   ├── lib/                             # [Bersama]
│   │   ├── supabase/                    # client.ts, server.ts, middleware.ts, admin.ts
│   │   ├── openrouter/                  # client.ts
│   │   ├── auth/                        # get-user.ts, require-role.ts, permissions.ts
│   │   ├── validations/                 # project.schema.ts, report.schema.ts, agency.schema.ts, user.schema.ts
│   │   ├── constants/                   # roles.ts, project-status.ts, report-status.ts
│   │   ├── helpers/                     # project-risk.ts, format-currency.ts, format-date.ts
│   │   └── utils.ts
│   │
│   ├── hooks/                           # [Bersama] use-user.ts, use-debounce.ts
│   ├── types/                           # [Bersama] database.types.ts, project.types.ts, report.types.ts, agency.types.ts, user.types.ts, api.types.ts
│   └── middleware.ts                    # [Bersama]
│
└── supabase/                            # [Dev 1 — Arya]
    ├── migrations/
    ├── seed.sql
    └── config.toml
```

---

## 2. Konvensi Penamaan File & Folder

| Jenis | Konvensi | Contoh Benar |
| --- | --- | --- |
| Folder | `kebab-case` | `project-management/`, `activity-logs/` |
| React Component | `kebab-case` | `project-card.tsx`, `status-badge.tsx` |
| Page & Layout | `page.tsx`, `layout.tsx` | `projects/page.tsx`, `admin/layout.tsx` |
| API Route | `route.ts` | `api/admin/projects/route.ts` |
| Service | `kebab-case` + `.service.ts` | `project.service.ts`, `report-moderation.service.ts` |
| Custom Hook | `use-` + `kebab-case` | `use-projects.ts`, `use-debounce.ts` |
| Type Definition | `kebab-case` + `.types.ts` | `project.types.ts`, `api.types.ts` |
| Validation Schema | `kebab-case` + `.schema.ts` | `project.schema.ts`, `report.schema.ts` |
| Utility / Helper | `kebab-case` | `format-currency.ts`, `project-risk.ts` |
| Constant | `kebab-case` | `project-status.ts`, `roles.ts` |
| Middleware | `middleware.ts` | `src/middleware.ts` |

**Aturan Tambahan:**
- Gunakan huruf kecil dan **bahasa Inggris** untuk seluruh nama folder, file, dan kode.
- Jangan gunakan spasi atau karakter khusus di nama file/folder.
- Hindari nama terlalu umum seperti `data.ts`, `helper.ts`, atau `main.ts` tanpa konteks jelas.

---

## 3. Konvensi Penamaan Kode (TypeScript & React)

| Elemen | Konvensi | Contoh |
| --- | --- | --- |
| Variable & Function | `camelCase` (fungsi pakai kata kerja) | `const totalBudget = 500000000;`, `function getProjectDetail()` |
| Boolean | Awalan `is`, `has`, atau `can` | `isProjectCompleted`, `hasReport`, `canEditProject` |
| React Component & Class | `PascalCase` | `export function ProjectCard() {}` |
| Constant Global | `UPPER_SNAKE_CASE` | `MAX_UPLOAD_SIZE`, `PROJECT_STATUS` |
| Type & Interface | `PascalCase` **tanpa** awalan `I` atau `T` | `interface Project {}`, `type ProjectStatus = ...` |
| Custom Hook | `use` + `camelCase` | `useProjects()`, `useProjectDetail(projectId)` |
| Service Function | `camelCase` (operasi jelas) | `getProjects()`, `createProject()`, `updateProjectProgress()` |
| Database Table & Column | `snake_case` (nama tabel plural) | `project_updates`, `actual_progress`, `agency_id` |

- Gunakan `interface` untuk bentuk objek yang dapat diperluas; gunakan `type` untuk union, intersection, dan alias.

---

## 4. Standar Component, API, Validasi & Database

### A. React Components
1. Satu component = satu tanggung jawab utama; pecah komponen yang terlalu besar.
2. **Wajib organisir folder berdasarkan panel:** Setiap komponen baru harus masuk ke folder panel asalnya (`public/`, `auth/`, `user/`, `government/`, atau `admin/`). Gunakan subfolder fitur di dalam folder panel jika jumlah komponen bertambah banyak (mis. `src/components/admin/agencies/`). Dilarang menaruh file komponen langsung di root `src/components/`.
3. Gunakan `src/components/shared/` **hanya** jika komponen dipakai di 2 panel atau lebih, dan `src/components/ui/` khusus untuk komponen dasar `shadcn/ui`.
4. Pisahkan business logic ke `src/services/` — jangan tulis query/logika bisnis kompleks di dalam komponen UI.
5. Gunakan **Server Component secara default**; tambahkan `"use client"` hanya jika membutuhkan state, event handler, atau browser API (mis. Leaflet, form interaktif).

### B. Next.js Route Handlers (`/api/*`)
1. Setiap endpoint wajib mengecek autentikasi & otorisasi sesuai role (`require-role.ts`) + validasi input menggunakan **Zod**.
2. Gunakan HTTP method sesuai semantik (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`) dan HTTP status code yang tepat (`200`, `201`, `400`, `401`, `403`, `404`, `500`).
3. Format respons JSON **wajib konsisten**:
```ts
// Sukses
{ success: true, message: "Project retrieved successfully", data: {} }

// Error
{ success: false, message: "Project not found", error: { code: "PROJECT_NOT_FOUND" } }
```
4. Jangan pernah mengekspos stack trace, detail internal server, atau API key/credential ke client.

### C. Database (Supabase PostgreSQL)
- Primary key wajib `UUID`; foreign key berakhiran `_id` (`agency_id`, `project_id`).
- Sertakan kolom audit standar: `created_at`, `updated_at`, serta `created_by`/`updated_by` bila relevan.
- Setiap perubahan struktur tabel wajib melalui file migrasi di `supabase/migrations/` lalu regenerate `src/types/database.types.ts`.

### D. Styling (Tailwind CSS & `shadcn/ui`)
- Utamakan utility class Tailwind + komponen `shadcn/ui`; hindari inline `style={{ ... }}`.
- Gunakan semantic CSS variables dari `docs/design.md` (dilarang hardcode hex warna di komponen).
- Terapkan pendekatan **mobile-first** (`flex-col md:flex-row`).

### E. Komentar & Dokumentasi Kode
- Tulis komentar kode dalam **bahasa Inggris** untuk menjelaskan *alasan* logika kompleks (bukan mengulang baris kode).
- Gunakan JSDoc untuk fungsi helper/service yang dipakai lintas modul (mis. `calculateProjectRisk`).

---

## 5. Standar Git & Conventional Commits

Format commit wajib: `<type>: <description>`

| Type | Kegunaan | Contoh |
| --- | --- | --- |
| `feat` | Menambahkan fitur baru | `feat: add government project progress form` |
| `fix` | Memperbaiki bug | `fix: prevent project progress from decreasing` |
| `refactor` | Merapikan kode tanpa ubah perilaku | `refactor: extract project risk calculation service` |
| `style` | Perubahan format/tampilan kode | `style: align tabular numbers on budget table` |
| `docs` | Perubahan dokumentasi | `docs: add coding standards and folder guide` |
| `test` | Menambah atau memperbaiki pengujian | `test: add zod schema validation tests` |
| `chore` | Konfigurasi, dependency, maintenance | `chore: configure eslint and prettier` |

**Penamaan Branch:** `feat/<panel>-<fitur>` (contoh: `feat/gov-project-crud`, `feat/public-landing-page`, `fix/rls-agency-policy`).

---

## 6. Checklist Kualitas Kode (Wajib Sebelum Merge / Handoff ke QA)

- [ ] Tidak ada error TypeScript (`npx tsc --noEmit`).
- [ ] Tidak ada error ESLint (`npm run lint`).
- [ ] Format kode sudah mengikuti Prettier.
- [ ] Tidak ada credential atau API key yang terekspos di client/repo.
- [ ] Validasi Zod dan otorisasi role/RLS sudah diterapkan di server.
- [ ] Tidak ada duplikasi business logic di komponen UI.
- [ ] Fitur berjalan sesuai User Story & NFR terkait.
- [ ] Tampilan sudah diuji pada desktop & mobile (tanpa horizontal overflow) sesuai Single Light Theme di `docs/design.md`.
- [ ] Perubahan database disertai file migrasi di `supabase/migrations/`.
- [ ] Pesan commit mengikuti Conventional Commits.
