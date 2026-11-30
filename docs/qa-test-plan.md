# QA Test Plan & Matriks Pengujian — SOROT (Techomfest 2026)

**QA Tester:** **Ryan**  
**Referensi Utama:** `docs/prd.md` (User Stories P0–P2 & 20 NFR), `docs/design.md`, dan `docs/architecture.md`.

Dokumen ini menjadi panduan pengujian bagi **Ryan** setiap kali ada Pull Request berstatus **`Siap QA`** dari **Arya (Dev 1)** maupun **Sanjaya (Dev 2)** hingga audit final sebelum lomba.

---

## 1. Alur Kerja Pengujian per PR

1. Buka tugas berstatus **`Siap QA`** di Notion (**Roadmap & Tugas — SOROT**) dan klik link **Preview Vercel** dari PR terkait.
2. Jalankan checklist konsistensi desain & responsivitas (Bagian 2) serta skenario fungsional sesuai fitur PR (Bagian 3–5).
3. Jika **lolos semua**: beri komentar *LGTM / Approved* di PR GitHub dan kabari developer untuk merge.
4. Jika **ada bug**: laporkan memakai format standar (Bagian 6) agar developer langsung memperbaikinya di branch yang sama.

---

## 2. Checklist Konsistensi Desain & Responsivitas (Wajib Setiap PR)

- [ ] **Single Light Theme:** Tidak ada sisa tombol Dark Mode (`ThemeToggle`), warna gelap nyasar, atau kontras rusak.
- [ ] **Palet Warna Konsisten:** Background putih bersih (`#FFFFFF`), kartu abu-abu lembut (`#F4F4F6`), blok kontras gelap (`#0D0D0F`), dan aksen merah (`#E62E2D`) hanya pada tombol CTA/sorotan penting.
- [ ] **Tipografi `Manrope`:** Heading memakai `font-bold` tajam, body text memakai `font-medium` dengan warna pekat (tidak pucat/tipis susah dibaca), angka anggaran & persentase sejajar (`tabular-nums`).
- [ ] **Aturan Anti-AI-Slop:** Tidak ada badge/pill kecil di atas judul section, tidak ada `uppercase` yang tidak dibutuhkan, dan tidak ada emoji di UI (semua ikon `lucide-react`).
- [ ] **Status & Risiko (NFR-07):** Setiap badge status proyek/laporan menampilkan kombinasi **warna + label teks + ikon** (bukan warna saja).
- [ ] **Responsivitas (NFR-08, NFR-09):** Uji di layar desktop (`1280px+`), tablet (`768px`), dan HP (`360px`–`390px` via Chrome DevTools) — pastikan **nol horizontal overflow** dan sidebar panel berubah jadi drawer di mobile.
- [ ] **3 State UI Wajib:** Halaman data menampilkan `Skeleton` saat loading, pesan jelas saat data kosong (*Empty State*), dan alert + tombol *"Coba Lagi"* jika fetch gagal.

---

## 3. Matriks Uji Keamanan Auth & RLS (Fase 1 — NFR-16, NFR-17)

| ID Uji | Skenario | Hasil yang Diharapkan | Status |
| --- | --- | --- | --- |
| QA-SEC-01 | Pengunjung belum login membuka `/user/dashboard`, `/government/dashboard`, atau `/admin/dashboard` | Otomatis diarahkan ke `/login?next=...` | [ ] |
| QA-SEC-02 | Akun **Warga (`citizen`)** mengakses `/government/*` atau `/admin/*` | Ditolak (`403` / redirect ke dashboard warga) | [ ] |
| QA-SEC-03 | Akun **Instansi (`government`)** berstatus `pending` / belum diverifikasi mencoba login atau akses `/government/*` | Ditolak dengan pesan status verifikasi menunggu persetujuan | [ ] |
| QA-SEC-04 | Instansi A mencoba mengubah proyek milik Instansi B lewat API | Ditolak oleh server + Supabase RLS | [ ] |
| QA-SEC-05 | Cek tab Network / Sources / JS bundle di browser DevTools | Tidak ada `SUPABASE_SERVICE_ROLE_KEY` atau `OPENROUTER_API_KEY` yang bocor ke client (NFR-17) | [ ] |

---

## 4. Uji Integrasi End-to-End MVP (Fase 2 — P0 Wajib)

Jalankan alur lengkap lintas 3 role ini untuk memastikan bagian **Arya** dan **Sanjaya** nyambung sempurna:

1. **Verifikasi Instansi (Super Admin — Arya):** Login sebagai Super Admin → buka `/admin/agencies` → setujui pendaftaran instansi uji coba (`status: verified`).
2. **Buat Proyek & Update Progres/Anggaran (Instansi — Arya):** Login sebagai petugas instansi → buat proyek baru di `/government/projects/create` → isi pagu, tanggal mulai/selesai → perbarui progres fisik & realisasi anggaran → pastikan progres tidak bisa diturunkan lebih kecil dari nilai sebelumnya.
3. **Verifikasi Tampilan Publik (Publik — Sanjaya):** Buka `/` dan `/projects` tanpa login → cari proyek yang baru dibuat → buka `/projects/[id]` → pastikan progres aktual, target jadwal otomatis, pagu, dan riwayat pembaruan sama persis dengan input instansi.
4. **Kirim Laporan Warga (Warga — Sanjaya):** Login sebagai warga → buka `/user/reports/create` → pilih proyek tersebut → kirim laporan kendala (+ foto bukti jika P1 aktif) → cek muncul di `/user/reports`.
5. **Tindak Lanjut & Timeline (Instansi → Warga):** Login kembali sebagai petugas instansi → buka `/government/reports` → ubah status laporan (`Diverifikasi` → `Ditindaklanjuti` → `Selesai`) + isi tanggapan → login sebagai warga dan pastikan timeline status + tanggapan tampil akurat di `/user/reports/[id]`.

---

## 5. Audit Ketahanan Demo Lomba (Fase 4 — NFR-12 s.d. NFR-15 & NFR-20)

- [ ] **Akun Demo Resmi (NFR-15):** Ketiga tombol akun demo di `/login` (*Warga Bali*, *Dinas PUPR*, *Super Admin*) berhasil mengisi form dan login masuk ke dashboard masing-masing.
- [ ] **Data Seed Bali Konsisten (NFR-13):** Peta Bali (`/map` & Home) menampilkan marker di 9 kabupaten/kota dengan koordinat dan status yang akurat; perhitungan anomali (`/admin/oversight`) sesuai rumus `docs/architecture.md`.
- [ ] **Simulasi Layanan AI Gangguan (NFR-12):** Kosongkan/rusak sementara `OPENROUTER_API_KEY` di environment testing → buka fitur Asisten Publik / Bantuan Laporan → pastikan UI menampilkan pesan fallback informatif dan seluruh fitur non-AI tetap berjalan normal tanpa error 500/crash.
- [ ] **Performa & Lintas Browser (NFR-01, NFR-20):** Uji di Chrome, Edge, dan Firefox/Safari; pastikan halaman utama dan dashboard terasa cepat (≤ 3 detik) dan bebas error di Console browser.

---

## 6. Format Laporan Bug Standar (Untuk Dikirim ke Arya / Sanjaya)

```text
[BUG] Judul singkat masalah
- Area / PIC: (Public/User -> Sanjaya | Gov/Admin -> Arya)
- Rute / URL: (mis. /projects/123 atau /government/reports)
- Akun / Peran: (Tamu / Warga / Instansi / Admin)
- Perangkat / Ukuran Layar: (mis. Mobile 375px Chrome / Desktop 1440px)
- Langkah Reproduksi:
  1. ...
  2. ...
- Hasil Aktual: ...
- Hasil yang Diharapkan: ...
- Bukti: (Screenshot / log error Console atau Network)
```
