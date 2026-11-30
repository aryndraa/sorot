# PRD — SOROT (Platform Transparansi Pembangunan Bali)

**Ajang:** Techomfest 2026  
**Cakupan Geografis:** Provinsi Bali (Kabupaten Badung, Bangli, Buleleng, Gianyar, Jembrana, Karangasem, Klungkung, Tabanan, dan Kota Denpasar)  
**Target Pengguna:** Masyarakat Bali (Tamu & Warga Terdaftar), Instansi Pemerintah Daerah, dan Super Admin.

---

## 1. Ringkasan & Batasan Produk

**SOROT** adalah platform digital terpusat yang menghubungkan masyarakat Bali dengan instansi pemerintah untuk memantau progres fisik, realisasi anggaran, risiko keterlambatan, serta menyampaikan dan melacak tindak lanjut laporan pembangunan publik.

### Cakupan Pembangunan
Infrastruktur dan fasilitas umum publik di Bali: jalan, jembatan, drainase/pengendalian banjir, fasilitas umum, air bersih & sanitasi, infrastruktur pendidikan & kesehatan, serta fasilitas publik lainnya.

### Batasan Produk
- Hanya mencakup proyek pembangunan publik di Bali (bukan swasta).
- Bukan pengganti sistem administrasi atau pengadaan resmi pemerintah.
- Informasi proyek harus memiliki sumber/referensi yang dapat dipertanggungjawabkan; data belum terverifikasi wajib diberi penanda jelas.
- Laporan masyarakat adalah masukan untuk verifikasi, bukan bukti otomatis pelanggaran.

---

## 2. User Persona

1. **Publik (Tamu):** Mengakses daftar proyek, filter, detail proyek, progres vs target, anggaran, peta, rencana pembangunan, perbandingan proyek, dan asisten publik **tanpa login**.
2. **Publik (Warga Terdaftar / `citizen`):** Seluruh fitur publik + mengirim laporan permasalahan (dengan foto bukti), memberi masukan, dan melacak status/tanggapan laporan pribadi.
3. **Pemerintah (Petugas Instansi / `government`):** Petugas dari instansi yang sudah diverifikasi Super Admin untuk mengelola proyek milik instansinya, memperbarui progres & anggaran, serta memverifikasi/menindaklanjuti laporan dan masukan warga.
4. **Super Admin (`admin`):** Memverifikasi instansi, memoderasi laporan, mengawasi proyek & indikator risiko lintas instansi, mengelola pengguna/wilayah/kategori/log aktivitas/konfigurasi (tanpa kewenangan mengubah progres atau anggaran teknis proyek secara langsung).

---

## 3. User Stories (Prioritas P0 / P1 / P2)

> **Prioritas:** **P0** = MVP wajib, **P1** = Nilai tambah utama, **P2** = Pengembangan lanjutan / AI.

### A. Publik (Tamu)
| ID | User Story | Prioritas |
| --- | --- | --- |
| US-PUB-01 | Melihat daftar proyek pembangunan berjalan di Bali. | P0 |
| US-PUB-02 | Mencari & memfilter proyek berdasarkan wilayah, kategori, status, dan tahun. | P0 |
| US-PUB-03 | Melihat detail proyek secara lengkap. | P0 |
| US-PUB-04 | Membandingkan progres aktual dengan target jadwal untuk mengetahui keterlambatan. | P0 |
| US-PUB-05 | Melihat pagu & realisasi anggaran proyek. | P0 |
| US-PUB-06 | Melihat riwayat pembaruan proyek dari waktu ke waktu. | P0 |
| US-PUB-07 | Melihat persebaran proyek melalui peta interaktif Bali. | P1 |
| US-PUB-08 | Melihat daftar rencana pembangunan berdasarkan tahun anggaran. | P1 |
| US-PUB-09 | Membandingkan 2–3 proyek (progres, anggaran, karakteristik). | P1 |
| US-PUB-10 | Bertanya kepada asisten publik (AI) terkait informasi proyek. | P2 |

### B. Publik (Warga Terdaftar)
| ID | User Story | Prioritas |
| --- | --- | --- |
| US-USER-01 | Membuat akun dan login sebagai warga. | P0 |
| US-USER-02 | Mengirim laporan permasalahan proyek (judul, proyek, lokasi, uraian). | P0 |
| US-USER-03 | Melihat daftar laporan pribadi yang pernah dikirim. | P0 |
| US-USER-04 | Melihat status, timeline penanganan, dan tanggapan instansi. | P0 |
| US-USER-05 | Mengunggah foto bukti kondisi lapangan pada laporan. | P1 |
| US-USER-06 | Memberikan masukan atau pertanyaan pada halaman proyek. | P1 |
| US-USER-07 | Melihat tanggapan instansi terhadap masukan. | P1 |
| US-USER-08 | Mengelola informasi profil akun. | P1 |
| US-USER-09 | Mengatur preferensi akun dan notifikasi. | P2 |

### C. Pemerintah (Petugas Instansi)
| ID | User Story | Prioritas |
| --- | --- | --- |
| US-GOV-01 | Login menggunakan akun instansi yang telah diverifikasi. | P0 |
| US-GOV-02 | Melihat daftar proyek milik instansi sendiri. | P0 |
| US-GOV-03 | Membuat dan mengubah informasi proyek instansi. | P0 |
| US-GOV-04 | Memperbarui progres proyek (tidak boleh menurun) + catatan & bukti pendukung. | P0 |
| US-GOV-05 | Memperbarui pagu dan realisasi anggaran proyek. | P0 |
| US-GOV-06 | Mengatur tanggal mulai & selesai agar sistem menghitung target jadwal otomatis. | P0 |
| US-GOV-07 | Melihat antrean laporan masyarakat untuk proyek instansi. | P0 |
| US-GOV-08 | Memverifikasi, menindaklanjuti, menyelesaikan, atau menolak laporan disertai tanggapan. | P0 |
| US-GOV-09 | Melihat statistik proyek dan laporan instansi di dashboard. | P1 |
| US-GOV-10 | Melihat urutan prioritas laporan beserta alasannya. | P1 |
| US-GOV-11 | Membalas masukan warga secara terbuka. | P1 |
| US-GOV-12 | Mengelola daftar rencana pembangunan mendatang. | P1 |
| US-GOV-13 | Menggunakan AI Studio untuk menganalisis dokumen & merangkum progres. | P2 |
| US-GOV-14 | Mengelola profil instansi & petugas. | P1 |

### D. Super Admin
| ID | User Story | Prioritas |
| --- | --- | --- |
| US-ADM-01 | Melihat daftar instansi pendaftar untuk proses verifikasi. | P0 |
| US-ADM-02 | Memeriksa dokumen instansi dan menyetujui/menolak pendaftaran. | P0 |
| US-ADM-03 | Melihat daftar pengguna platform. | P1 |
| US-ADM-04 | Menangguhkan atau mengaktifkan akun warga. | P1 |
| US-ADM-05 | Melihat seluruh proyek lintas instansi (mode pengawasan). | P1 |
| US-ADM-06 | Melihat indikator & tingkat risiko/anomali proyek. | P1 |
| US-ADM-07 | Melihat laporan terindikasi spam atau tidak pantas. | P1 |
| US-ADM-08 | Menyetujui, menyembunyikan, atau menindaklanjuti laporan melanggar aturan. | P1 |
| US-ADM-09 | Melihat statistik keseluruhan platform. | P1 |
| US-ADM-10 | Melihat riwayat aktivitas (`activity_logs`) pengguna & instansi. | P1 |
| US-ADM-11 | Mengelola kategori dan hierarki wilayah Bali. | P2 |
| US-ADM-12 | Mengatur konfigurasi sistem (moderasi AI, notifikasi, mode pemeliharaan). | P2 |

---

## 4. Kebutuhan Non-Fungsional (20 NFR)

| Kode | Kategori | Target / Kriteria Penerimaan |
| --- | --- | --- |
| NFR-01 | Performa | Muat awal beranda & dashboard ≤ 3 detik pada koneksi stabil. |
| NFR-02 | Performa | Daftar proyek memakai pagination atau infinite scroll. |
| NFR-03 | Performa | Hasil pencarian & filter tampil ≤ 2 detik. |
| NFR-04 | Performa | Gambar dioptimalkan (format efisien + lazy loading). |
| NFR-05 | Aksesibilitas | Navigasi keyboard & indikator fokus jelas pada elemen interaktif. |
| NFR-06 | Aksesibilitas | Kontras warna memadai, ukuran teks terbaca, label input jelas. |
| NFR-07 | Aksesibilitas | Status & risiko menggunakan kombinasi warna + teks/ikon (bukan warna saja). |
| NFR-08 | Responsivitas | Responsif desktop, tablet, smartphone tanpa horizontal overflow. |
| NFR-09 | Responsivitas | Sidebar berubah jadi navigasi mobile; tabel adaptif di layar kecil. |
| NFR-10 | Konsistensi Tema | Seluruh panel memakai Single Light Theme kontras tinggi (`#FFFFFF` + `#0D0D0F` + `#E62E2D`) tanpa Dark Mode. |
| NFR-11 | Tipografi & Keterbacaan | Menggunakan font modern `Manrope` (heading & body) + `tabular-nums` untuk data numerik, serta menghindari `uppercase` yang tidak dibutuhkan. |
| NFR-12 | Ketahanan Demo | Fitur utama tetap jalan jika OpenRouter down; AI tampilkan pesan informatif tanpa crash. |
| NFR-13 | Ketahanan Demo | Data seed demonstrasi konsisten (proyek Bali, instansi, laporan, progres). |
| NFR-14 | Ketahanan Demo | Halaman non-eksternal tetap dapat diakses saat layanan pihak ketiga bermasalah. |
| NFR-15 | Ketahanan Demo | Tersedia akun demo resmi untuk User, Instansi, dan Admin. |
| NFR-16 | Keamanan | Pembatasan akses ketat per role melalui validasi server & Supabase RLS. |
| NFR-17 | Keamanan | Secret key Supabase & OpenRouter tidak pernah terekspos di client/repo publik. |
| NFR-18 | Keandalan | Kegagalan request menampilkan pesan informatif + tombol coba lagi. |
| NFR-19 | Keandalan | Perubahan status & pembaruan data divalidasi sebelum disimpan ke DB. |
| NFR-20 | Kompatibilitas | Mendukung versi terbaru Chrome, Edge, Firefox, dan Safari. |
