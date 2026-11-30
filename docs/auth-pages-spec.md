# Spesifikasi Halaman Autentikasi (`/login`, `/register`, `/forgot-password`) — SOROT

Dokumen ini menjadi panduan desain, alur, validasi, dan pemetaan file untuk halaman autentikasi di **`src/app/(auth)/`** menggunakan sistem desain **High-Contrast Editorial Monochrome & Signal Vermilion** (`docs/design.md`) — **Single Light Theme**, font **`Manrope`** (`font-medium` body pekat `#0D0D0F`/`#3F3F46`, `font-bold` heading), tanpa *eyebrow badge* di atas judul, dan tanpa `uppercase` yang tidak dibutuhkan.

---

## 1. Arsitektur Layout Autentikasi (`src/app/(auth)/layout.tsx`)

Menggunakan komposisi **Split Inset Editorial** yang konsisten dengan Hero Landing Page:

- **Desktop (`min-h-screen bg-background p-3 md:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4`):**
  - **Kolom Kiri (`lg:col-span-5`) — Inset Dark Editorial Panel (`src/components/auth/auth-visual-panel.tsx`):**
    - Container: `hidden lg:flex rounded-3xl bg-surface-dark text-white p-8 xl:p-10 flex-col justify-between relative overflow-hidden`
    - Latar belakang foto dokumentasi infrastruktur Bali (`public/assets/images/hero-bali-infra.jpg`) dengan *dark atmospheric overlay* (`bg-gradient-to-t from-black/90 via-black/70 to-black/45`).
    - **Baris Atas:** Logo **SOROT Bali** (mark geometris kecil aksen merah `--primary` + teks putih `font-bold`) di kiri + tombol pill `← Kembali ke Beranda` (`rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-white hover:bg-white/20 transition`) di kanan.
    - **Bagian Bawah (tanpa badge di atas judul):**
      - Headline `Manrope font-bold` putih tegas (`text-3xl xl:text-4xl tracking-tight leading-tight`):
        `Partisipasi Warga Menjaga Pembangunan Bali Tetap Terbuka.`
      - Subjudul `text-sm xl:text-base font-medium text-zinc-200 leading-relaxed`:
        `Laporkan kendala proyek infrastruktur di wilayah Anda dan pantau tindak lanjut dari instansi berwenang secara transparan.`
      - 3 poin nilai publik (`text-sm font-medium text-zinc-200`, tanpa ikon warna-warni):
        - `+ Kirim laporan lengkap dengan lokasi dan foto lapangan`
        - `+ Pantau status verifikasi hingga penanganan selesai`
        - `+ Beri masukan langsung pada proyek pembangunan daerah`
  - **Kolom Kanan (`lg:col-span-7`) — Clean White Form Canvas:**
    - Area form lega di atas kanvas putih murni (`flex flex-col justify-between px-4 py-6 sm:px-8 md:px-12 bg-background`), dengan wrapper tengah `w-full max-w-[440px] mx-auto my-auto space-y-6`.
- **Mobile (`< lg`):**
  - Panel foto gelap kiri disembunyikan dan diganti **Mobile Auth Header** ringkas di atas form (`flex lg:hidden items-center justify-between pb-6 border-b border-border`): Brand **SOROT Bali** + tautan pill `← Beranda` (`rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground`), agar pengguna langsung melihat judul dan input form tanpa scroll panjang (NFR-08, NFR-09).

---

## 2. Halaman Masuk (`/login` — `src/app/(auth)/login/page.tsx` & `login-form.tsx`)

### A. Header Form (tanpa badge di atas `h1`, tanpa `uppercase`)
- **`h1` (`text-2xl sm:text-3xl font-bold tracking-tight text-foreground`):** `Masuk ke Akun SOROT`
- **Subjudul (`text-sm sm:text-base font-medium text-muted-foreground`):** `Masuk sebagai warga terdaftar atau petugas instansi terverifikasi untuk melanjutkan.`

### B. Field Input (`react-hook-form` + `zod`)
1. **Alamat Email:**
   - Label (`text-sm font-semibold text-foreground`): `Alamat email`
   - Placeholder: `nama@email.com` (`type="email"`, `autoComplete="email"`)
2. **Kata Sandi:**
   - Baris label split (`flex items-center justify-between`): kiri `Kata sandi` (`text-sm font-semibold text-foreground`), kanan tautan `Lupa kata sandi?` (`text-xs font-semibold text-foreground underline underline-offset-4 hover:text-primary`, arahkan ke `/forgot-password`).
   - Menggunakan komponen **`PasswordInput`** (`src/components/auth/password-input.tsx`) dengan tombol ikon `Eye` / `EyeOff` (`aria-label="Tampilkan kata sandi"` / `"Sembunyikan kata sandi"`, `focus-visible:ring-2`).

### C. Standar Input, Error State & Tombol CTA
- **Style Input:** `h-11 rounded-xl border border-border bg-muted/60 px-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/80 focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring transition-colors`
- **Error Validasi Field:** `text-xs font-medium text-destructive mt-1.5`
- **Error Banner Umum (kredensial salah / akun ditangguhkan):** `rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800 flex items-start gap-2.5` + ikon `AlertCircle` (`h-4 w-4 shrink-0 mt-0.5`).
- **Primary Submit Button:** **Signal Red Pill** (`w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]`) bertuliskan `Masuk Sekarang` + ikon `ArrowUpRight` (berubah menjadi `Loader2 animate-spin` + `Memproses...` saat loading).
- **Redirect Pasca-Login:** Mendukung query parameter `?next=...`; jika tidak ada, arahkan berdasarkan role (`citizen` → `/user/dashboard`, `government` → `/government/dashboard`, `admin` → `/admin/dashboard`).
- **Tautan ke Register:** `Belum memiliki akun warga?` + tautan `Daftar akun baru` (`/register`, `font-bold text-foreground underline underline-offset-4 hover:text-primary`).

### D. Akses Cepat Akun Demo Penjurian (`src/components/auth/demo-account-picker.tsx` — NFR-15)
Ditempatkan rapi di bagian bawah form dengan pemisah garis putus-putus `border-t border-dashed border-border pt-5`:
- Container: `rounded-2xl bg-muted p-4 space-y-3`
- Judul (`text-xs font-bold text-foreground`): `Mode Penjurian & Uji Coba — Isi Otomatis Akun Demo`
- Deskripsi (`text-xs font-medium text-muted-foreground`): `Pilih salah satu peran di bawah untuk mengisi email dan kata sandi uji coba secara otomatis:`
- **3 Tombol Pill Interaktif (`rounded-full bg-card border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-foreground hover:bg-background transition`):**
  1. `Warga Bali` (`warga.demo@sorot.id`) — peran `citizen`
  2. `Dinas PUPR` (`instansi.demo@sorot.id`) — peran `government`
  3. `Super Admin` (`admin.demo@sorot.id`) — peran `admin`

> **Catatan Keamanan (NFR-17):** Data akun demo hanya mengisi form secara lokal untuk kemudahan demonstrasi/penjurian (`src/lib/constants/demo-accounts.ts`); jangan menaruh kredensial admin produksi atau secret key di client code.

---

## 3. Halaman Daftar Akun Warga (`/register` — `src/app/(auth)/register/page.tsx` & `register-form.tsx`)

### A. Header Form (tanpa badge di atas `h1`, tanpa `uppercase`)
- **`h1` (`text-2xl sm:text-3xl font-bold tracking-tight text-foreground`):** `Daftar Akun Warga`
- **Subjudul (`text-sm sm:text-base font-medium text-muted-foreground`):** `Buat akun untuk mengirim laporan kondisi proyek publik, melampirkan foto lapangan, dan memantau tindak lanjut instansi.`

### B. Field Input (`react-hook-form` + `zod`)
1. **Nama Lengkap:** Label `Nama lengkap`, placeholder `Contoh: I Made Pratama`, minimal 3 karakter.
2. **Alamat Email:** Label `Alamat email`, placeholder `nama@email.com`.
3. **Kata Sandi & Konfirmasi Kata Sandi** (`grid grid-cols-1 sm:grid-cols-2 gap-4`):
   - `Kata sandi`: minimal 8 karakter, wajib kombinasi huruf dan angka (gunakan `PasswordInput`).
   - `Konfirmasi kata sandi`: wajib sama persis dengan kata sandi (gunakan `PasswordInput`).
4. **Persetujuan Ketentuan Partisipasi Publik (Checkbox aksesibel):**
   - `Saya menyatakan akan menyampaikan laporan berdasarkan kondisi lapangan yang sebenarnya sebagai bahan verifikasi instansi.`

### C. Tombol CTA, State Sukses & Catatan Instansi (PRD Bab 5.B)
- **Primary Submit Button:** **Signal Red Pill** (`w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm`) bertuliskan `Buat Akun Warga` + `ArrowUpRight`.
- **State Sukses:** Banner `rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800` (*"Akun berhasil dibuat..."*) lalu arahkan ke `/user/dashboard` atau `/login`.
- **Tautan ke Login:** `Sudah memiliki akun?` + `Masuk di sini` (`/login`, `font-bold text-foreground underline underline-offset-4 hover:text-primary`).
- **Info Akun Petugas Instansi (`rounded-2xl bg-muted p-4 flex items-start gap-3`):**
  - Ikon `Building2` (`h-4 w-4 text-foreground shrink-0 mt-0.5`)
  - Teks (`text-xs font-medium text-muted-foreground leading-relaxed`): `Pendaftaran mandiri ini dikhususkan bagi masyarakat umum (Warga). Akun Petugas Instansi Pemerintah diterbitkan melalui proses verifikasi dokumen resmi oleh pengelola platform.`

---

## 4. Halaman Pendukung Lupa Kata Sandi (`/forgot-password`)

Agar tautan `Lupa kata sandi?` di halaman `/login` tidak menghasilkan 404, sediakan halaman ringkas di `src/app/(auth)/forgot-password/page.tsx` + `src/components/auth/forgot-password-form.tsx`:
- **Judul `h1`:** `Pulihkan Kata Sandi` + subjudul `Masukkan alamat email akun Anda untuk menerima tautan pengaturan ulang kata sandi.`
- **Input:** `Alamat email` + tombol pill `Kirim Tautan Pemulihan` + state konfirmasi berhasil + tautan `← Kembali ke halaman masuk` (`/login`).

---

## 5. Skema Validasi Zod (`src/lib/validations/auth.schema.ts`) & Animasi Halus

- **Validasi Zod (Bahasa Indonesia):**
  - `loginSchema`: `email` (`z.string().email("Format email tidak valid")`), `password` (`z.string().min(1, "Kata sandi wajib diisi")`).
  - `registerSchema`: `fullName` (`min(3)`), `email` (`email()`), `password` (`min(8)` + regex huruf & angka), `confirmPassword`, `acceptTerms` (`z.literal(true, { errorMap: () => ({ message: "Anda harus menyetujui pernyataan pelaporan" }) })`), dengan `.refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: "Konfirmasi kata sandi tidak cocok" })`.
  - `forgotPasswordSchema`: `email` (`z.string().email()`).
- **Animasi Halus (Sesuai Section 4 `docs/design.md`):**
  - Panel kiri & kontainer form menggunakan entrance ringan sekali pakai (`opacity: 0 → 1`, `y: 18 → 0`, durasi `0.8s`, easing `[0.16, 1, 0.3, 1]`, `once: true`) dengan dukungan `useReducedMotion()`.

---

## 6. Pemetaan File Ketat (Sesuai `AGENTS.md`)

Seluruh komponen autentikasi wajib berada di `src/components/auth/` (bukan di `shared/` atau root `components/`):

| Peran File | Lokasi File |
| --- | --- |
| Layout Split Inset Auth | `src/app/(auth)/layout.tsx` |
| Halaman Masuk | `src/app/(auth)/login/page.tsx` |
| Halaman Daftar Warga | `src/app/(auth)/register/page.tsx` |
| Halaman Lupa Kata Sandi | `src/app/(auth)/forgot-password/page.tsx` |
| Panel Visual Gelap Kiri | `src/components/auth/auth-visual-panel.tsx` |
| Form Masuk | `src/components/auth/login-form.tsx` |
| Form Daftar Warga | `src/components/auth/register-form.tsx` |
| Form Lupa Kata Sandi | `src/components/auth/forgot-password-form.tsx` |
| Input Sandi + Toggle Mata | `src/components/auth/password-input.tsx` |
| Pemilih Akun Demo (NFR-15) | `src/components/auth/demo-account-picker.tsx` |
| Skema Validasi Zod Auth | `src/lib/validations/auth.schema.ts` |
| Data Akun Demo Penjurian | `src/lib/constants/demo-accounts.ts` |
