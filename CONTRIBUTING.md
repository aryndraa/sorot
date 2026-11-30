# Panduan Kolaborasi & Vibe Coding Tim — SOROT (Techomfest 2026)

Dokumen ini memastikan kode, tampilan UI, dan struktur folder yang dihasilkan oleh seluruh tim (**Arya**, **Sanjaya**, dan **Ryan**) tetap 100% konsisten saat menggunakan agen AI (*vibe coding*).

---

## 1. Pembagian Peran & Area Kerja

| Peran | Anggota | Fokus Halaman & Tugas |
| --- | --- | --- |
| **Developer 1** | **Arya** | Panel Pemerintah (`/government/*`), Panel Super Admin (`/admin/*`), Supabase Migrations & RLS |
| **Developer 2** | **Sanjaya** | Website Publik (`/`–`/planned`), Halaman Auth (`/login`–`/forgot-password`), Panel Warga (`/user/*`), Shared UI |
| **QA Tester** | **Ryan** | Test Plan (`docs/qa-test-plan.md`), Uji Integrasi 3 Role, Keamanan RLS, Responsivitas & Audit Demo |

---

## 2. Setup Awal di Laptop Masing-Masing

```bash
git clone <url-repo-github>
cd sorot
cp .env.example .env.local   # Isi key Supabase/OpenRouter dari grup tim
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

> **Penting untuk Agen AI:** Saat membuka folder `sorot` di **Antigravity**, rule `.agents/rules/sorot-guidelines.md` aktif otomatis. Jika menggunakan **Cursor** atau **VS Code Copilot**, file `.cursorrules` dan `.github/copilot-instructions.md` juga sudah disiapkan untuk mengarahkan agen membaca `AGENTS.md` dan `docs/`.

---

## 3. Aturan Folder & File Terkunci (Anti-Konflik Git)

### A. Batas Folder Pengembangan Paralel
- **Arya (Dev 1)** hanya menulis di: `src/app/government/`, `src/app/admin/`, `src/app/api/government/`, `src/app/api/admin/`, `src/components/government/`, `src/components/admin/`, `src/services/government/`, `src/services/admin/`, `supabase/`.
- **Sanjaya (Dev 2)** hanya menulis di: `src/app/(public)/`, `src/app/(auth)/`, `src/app/user/`, `src/app/api/public/`, `src/app/api/user/`, `src/components/public/`, `src/components/auth/`, `src/components/user/`, `src/services/public/`, `src/services/user/`.
- **Penempatan Komponen Wajib:** Setiap komponen baru masuk ke folder panelnya (`public/`, `auth/`, `user/`, `government/`, `admin/`). Gunakan `src/components/shared/` **hanya** jika dipakai lintas ≥ 2 panel.

### B. File Global Terkunci (Dilarang Diubah Tanpa Koordinasi & PR Review)
Jangan biarkan agen AI kamu mengubah file-file di bawah ini secara sepihak saat mengerjakan fitur:
- `src/app/globals.css` & `src/app/layout.tsx` *(sudah dikunci ke Single Light Theme + `Manrope`)*
- `src/components/ui/*` & `src/components/shared/*`
- `src/lib/*`, `src/types/*`, `src/middleware.ts`
- `AGENTS.md`, `docs/design.md`, `docs/architecture.md`

---

## 4. Template Prompt Wajib Saat Vibe Coding

Setiap kali **Arya** atau **Sanjaya** memulai fitur/halaman baru dengan agen AI, **selalu awali dengan template ini**:

```text
Baca AGENTS.md, docs/design.md, docs/coding-standards.md, dan User Story [tulis ID, mis. US-PUB-02 / US-GOV-04] di docs/prd.md. Bangun [nama halaman/fitur] hanya di folder area saya, gunakan token warna & komponen shared yang sudah ada (tanpa mengubah globals.css, tanpa dark mode, tanpa eyebrow badge di atas judul, tanpa uppercase berlebihan, font Manrope font-medium/font-bold), lalu pastikan npx tsc --noEmit dan npm run lint lulus tanpa error.
```

---

## 5. Alur Branch, Pull Request & Handoff ke Ryan (QA)

1. **Jangan push langsung ke `main`.** Buat branch per fitur:
   - Contoh Arya: `feat/gov-projects-crud`, `feat/admin-agencies`
   - Contoh Sanjaya: `feat/auth-login-register`, `feat/public-projects-list`
2. **Gunakan Conventional Commits:** `feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `test:`, `chore:`.
3. **Wajib lulus sebelum buka Pull Request (PR):**
   ```bash
   npx tsc --noEmit
   npm run lint
   ```
4. **Handoff ke QA:**
   - Buka PR di GitHub (isi template PR yang muncul otomatis).
   - Ubah status tugas di Notion (**Roadmap & Tugas — SOROT**) menjadi **`Siap QA`** dan lampirkan link **Preview Vercel** PR tersebut.
   - **Ryan** menguji sesuai `docs/qa-test-plan.md` di desktop & mobile. Jika lolos, PR di-merge ke `main` dan status diubah ke **`Selesai`**.
