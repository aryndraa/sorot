## Ringkasan Perubahan
<!-- Jelaskan singkat halaman/fitur yang dikerjakan dan ID User Story terkait (mis. US-PUB-02 / US-GOV-04) -->
- **User Story / Tugas Notion:** 
- **Area / Panel:** `[ ] Public  [ ] Auth  [ ] User  [ ] Government  [ ] Admin`
- **Link Preview Vercel (untuk Ryan — QA):** 

## Checklist Konsistensi (Wajib Dicek Developer)
- [ ] Folder & komponen ditempatkan di panel yang benar (`src/components/<panel>/`) dan tidak melanggar batas area Dev 1 / Dev 2.
- [ ] Tidak mengubah file global terkunci (`globals.css`, `layout.tsx`, `shared/*`) tanpa koordinasi.
- [ ] Desain sesuai `docs/design.md`: Single Light Theme (`#FFFFFF` / `#0D0D0F` / `#F4F4F6` / `#E62E2D`), tanpa Dark Mode, font `Manrope` (`font-medium` body pekat, `font-bold` heading).
- [ ] Tidak ada *eyebrow badge* di atas judul section dan tidak ada `uppercase` yang tidak dibutuhkan.
- [ ] Sudah dicek responsif di layar mobile (`360px`) & desktop tanpa horizontal overflow.
- [ ] `npx tsc --noEmit` dan `npm run lint` lulus dengan 0 error.

## Catatan Pengujian untuk QA (Ryan)
<!-- Tuliskan langkah singkat atau akun demo yang perlu dicoba oleh QA -->
1. 
2. 
