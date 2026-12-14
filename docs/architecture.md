# Architecture & Technical Contract — SOROT

## 1. Tech Stack

- **Framework:** Next.js (`next@latest`, App Router) + React terbaru + TypeScript
- **UI & Styling:** Tailwind CSS terbaru (`tailwindcss@latest`, v4 CSS-first `@theme`), `shadcn/ui` terbaru (`shadcn@latest`), `lucide-react`, `recharts`, `@tanstack/react-table`
- **Form & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Database, Auth & Storage:** Supabase (PostgreSQL + PostGIS, Supabase Auth, RLS, Supabase Storage, `@supabase/supabase-js`, `@supabase/ssr`)
- **Map:** `leaflet` + `react-leaflet` + GeoJSON
- **AI Integration:** OpenRouter API (`@openrouter/sdk`)
- **Utilities & Hosting:** `date-fns`, Vercel, GitHub

---

## 2. Model Data (13 Tabel PostgreSQL — `snake_case`)

| Tabel | Kolom Utama | Fungsi |
| --- | --- | --- |
| `profiles` | `id`, `full_name`, `email`, `role`, `status`, `agency_id`, `created_at`, `updated_at` | Profil pengguna & role |
| `agencies` | `id`, `name`, `email`, `status`, `verification_document`, `created_at`, `updated_at` | Instansi pemerintah daerah |
| `regions` | `id`, `name`, `code`, `type`, `parent_id`, `boundary` | Hierarki wilayah Bali (Provinsi → Kab/Kota → Kecamatan → Desa/Kelurahan) |
| `project_categories` | `id`, `name`, `description` | Kategori proyek & laporan |
| `projects` | `id`, `code`, `name`, `category_id`, `region_id`, `agency_id`, `budget_ceiling`, `realization`, `progress`, `status`, `contractor`, `start_date`, `end_date`, `latitude`, `longitude`, `funding_source`, `description`, `is_planned`, `created_at`, `updated_at` | Data proyek pembangunan |
| `project_updates` | `id`, `project_id`, `progress`, `notes`, `updated_by`, `created_at` | Riwayat pembaruan progres |
| `project_media` | `id`, `project_id`, `file_path`, `file_type`, `caption`, `created_at` | Foto & dokumen proyek |
| `reports` | `id`, `project_id`, `user_id`, `title`, `description`, `location`, `category`, `priority`, `status`, `moderation_status`, `created_at`, `updated_at` | Laporan permasalahan warga |
| `report_media` | `id`, `report_id`, `file_path`, `created_at` | Foto bukti laporan warga |
| `report_status_histories` | `id`, `report_id`, `previous_status`, `new_status`, `notes`, `updated_by`, `created_at` | Timeline perubahan status laporan |
| `feedbacks` | `id`, `project_id`, `user_id`, `content`, `response`, `responded_by`, `created_at`, `updated_at` | Masukan warga & tanggapan instansi |
| `activity_logs` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `metadata`, `created_at` | Audit trail aktivitas sistem |
| `system_settings` | `id`, `key`, `value`, `updated_at` | Konfigurasi platform |

### Nilai Enum Resmi (Exact Strings)

| Kolom | Nilai yang Diizinkan |
| --- | --- |
| `profiles.role` | `citizen`, `government`, `admin` |
| `profiles.status` | `active`, `suspended` |
| `agencies.status` | `pending`, `verified`, `rejected`, `suspended` |
| `regions.type` | `province`, `regency`, `city`, `district`, `village` |
| `projects.status` | `planned`, `ongoing`, `completed`, `delayed` |
| `reports.status` | `received`, `verified`, `in_progress`, `resolved`, `rejected` |
| `reports.moderation_status` | `pending`, `approved`, `flagged`, `hidden` |
| `reports.priority` | `low`, `medium`, `high`, `critical` |

---

## 3. Rumus Indikator Risiko & Anomali (Single Source of Truth)

Implementasikan fungsi pure di `src/lib/helpers/project-risk.ts` agar konsisten di seluruh panel:

- **Target Progres Jadwal (`targetProgress`):**
  `clamp(0, 100, ((today - start_date) / (end_date - start_date)) * 100)`
- **Selisih Progres (`progressGap`):** `actual_progress - targetProgress`
- **4 Indikator Anomali:**
  1. `budget_overrun`: `realization > budget_ceiling`
  2. `behind_schedule`: `targetProgress - actual_progress >= 15`
  3. `budget_progress_mismatch`: `((realization / budget_ceiling) * 100) - actual_progress >= 25`
  4. `past_deadline`: `today > end_date && actual_progress < 100`
- **Level Risiko (`riskLevel`):**
  - `high`: ≥ 2 indikator aktif, **atau** `budget_overrun` / `past_deadline` aktif.
  - `medium`: tepat 1 indikator aktif (`behind_schedule` atau `budget_progress_mismatch`).
  - `low`: 0 indikator aktif.

---

## 4. Aturan RLS & Akses Role

- **Publik (Anon):** `SELECT` pada `projects`, `project_updates`, `project_media`, `regions`, `project_categories`, `agencies` (terverifikasi), `feedbacks`.
- **Warga (`citizen`):** Akses publik + `INSERT`/`SELECT` pada `reports` & `report_media` miliknya sendiri, `INSERT` pada `feedbacks`, `UPDATE` pada `profiles` miliknya sendiri.
- **Petugas Instansi (`government` + `agencies.status = 'verified'`):** Kelola `projects`, `project_updates`, `project_media` milik `agency_id` sendiri; balas `feedbacks` dan update `reports` + `report_status_histories` pada proyek instansinya.
- **Super Admin (`admin`):** Pengawasan lintas instansi (`SELECT` semua data), verifikasi `agencies`, moderasi `reports`, kelola `profiles`, `regions`, `project_categories`, `activity_logs`, `system_settings`. **Admin tidak mengubah progres/anggaran teknis proyek secara langsung.**

---

## 5. Kontrak API & Struktur Rute

### Format Respons Standar (`src/types/api.types.ts`)
```ts
// Success
{ success: true, message: string, data: T }

// Error
{ success: false, message: string, error: { code: string, details?: unknown } }
```

### Peta Rute Utama
- **Public (`src/app/(public)/`, `src/app/api/public/`):** `/`, `/projects`, `/projects/[id]`, `/map`, `/planned`
- **Auth (`src/app/(auth)/`):** `/login`, `/register`, `/forgot-password`, `/reset-password`
- **User (`src/app/user/`, `src/app/api/user/`):** `/user/dashboard`, `/user/reports`, `/user/reports/create`, `/user/reports/[id]`, `/user/feedbacks`, `/user/profile`, `/user/settings`
- **Government (`src/app/government/`, `src/app/api/government/`):** `/government/dashboard`, `/government/projects/*` (`create`, `[id]`, `edit`, `progress`, `budget`), `/government/reports/*`, `/government/feedbacks`, `/government/planned`, `/government/profile`, `/government/settings`
- **Admin (`src/app/admin/`, `src/app/api/admin/`):** `/admin/dashboard`, `/admin/agencies/*`, `/admin/users/*`, `/admin/projects/*`, `/admin/reports/*`, `/admin/oversight`, `/admin/regions`, `/admin/categories`, `/admin/activity-logs`, `/admin/settings`
- **AI (`src/app/api/ai/`):** `/api/ai/public-assistant`, `/api/ai/report-assistant` (wajib fallback NFR-12)


---

## Aturan Sinkronisasi Antar-Panel

1. **Moderasi Laporan → Panel Government:** Laporan dengan `moderation_status = 'hidden'` disembunyikan dari daftar `/government/reports` dan hitungan badge sidebar. Laporan `flagged` dan `pending` tetap tampil dengan label moderasi masing-masing. Admin hanya mengubah `moderation_status` (+ `updated_at`), tidak pernah mengubah `status` atau `priority`.
2. **Penangguhan Instansi → Panel Government & Public:** Sidebar Government membaca `agencies.status` asli dari database. Jika status bukan `verified`, Panel Government menampilkan banner peringatan penangguhan dan RLS `is_verified_agency_staff()` memblokir penulisan. Di Public (`0005_admin_sync_policies.sql`), policy `agencies_public_select_verified` mengizinkan `SELECT` untuk `status IN ('verified', 'suspended')` agar nama instansi proyek tetap tampil.
3. **Penangguhan Pengguna → Autentikasi:** `signInWithEmail` di `src/services/auth/auth.service.ts` menolak login akun `status = 'suspended'` untuk seluruh peran (`citizen`, `government`, `admin`).
4. **Master Data → Government & Public:** Pilihan wilayah (`regions` tipe `regency`/`city`) dan kategori (`project_categories`) dibaca dinamis dari Supabase, dengan konstanta `BALI_REGIONS`/`PROJECT_CATEGORIES` hanya sebagai cadangan offline.
5. **Rumus Risiko Tunggal:** Admin, Government, dan Public wajib memakai `calculateProjectRisk` (`src/lib/helpers/project-risk.ts`).
6. **Batas Read-Only Admin:** Admin tidak mengubah `projects`, `project_updates`, `project_media`, atau `budget_data`.
7. **Standar Nama Aksi `activity_logs`:** `verify_agency`, `reject_agency`, `suspend_agency`, `reactivate_agency`, `moderate_report`, `delete_feedback`, `suspend_user`, `activate_user`, `assign_government_role`, `revoke_government_role`, `create_region`, `update_region`, `delete_region`, `create_category`, `update_category`, `delete_category`, `update_setting`, serta aksi instansi (`create_project`, `update_project`, `update_progress`, `update_budget`, `update_report_status`, `reply_feedback`, `update_agency_profile`).
