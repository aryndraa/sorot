import type { PanelPageTutorialConfig } from "@/components/admin/admin-tutorial-steps";

export const GOVERNMENT_TUTORIAL_CONFIGS: Record<string, PanelPageTutorialConfig> = {
  "/government/dashboard": {
    pageKey: "dashboard",
    steps: [
      {
        id: "gov-nav",
        title: "Navigasi Panel Instansi",
        description:
          "Gunakan menu sidebar ini untuk mengelola proyek berjalan, menindaklanjuti laporan masyarakat, membalas masukan warga, menyusun rencana proyek, dan memperbarui profil instansi.",
        targetSelector: '[data-tutorial-target="gov-sidebar-nav"]',
        mobileTargetSelector: '[data-tutorial-target="gov-mobile-menu"]',
        preferredPlacement: "right",
      },
      {
        id: "gov-kpis",
        title: "Ringkasan Kinerja Proyek",
        description:
          "Pantau jumlah total proyek, proyek berjalan, proyek selesai, serta proyek yang mengalami keterlambatan atau risiko anggaran pada instansi Anda.",
        targetSelector: '[data-tutorial-target="gov-kpi-grid"]',
        preferredPlacement: "bottom",
      },
      {
        id: "gov-chart",
        title: "Grafik Progres vs Target & Serapan",
        description:
          "Bandingkan capaian progres fisik aktual terhadap target jadwal dan serapan anggaran setiap proyek. Arahkan kursor atau klik proyek untuk meninjau detailnya.",
        targetSelector: '[data-tutorial-target="gov-progress-chart"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-risky",
        title: "Sorotan Proyek Berisiko",
        description:
          "Daftar proyek yang terdeteksi terlambat atau memiliki ketidaksesuaian anggaran. Gunakan tombol cepat di bawah kartu untuk langsung memperbarui progres atau anggaran.",
        targetSelector: '[data-tutorial-target="gov-risky-projects"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-reports",
        title: "Antrean Laporan Prioritas",
        description:
          "Tindak lanjuti laporan warga yang baru masuk atau terverifikasi langsung dari sini. Anda dapat membuka ulang panduan kapan saja lewat tombol Panduan di kanan atas.",
        targetSelector: '[data-tutorial-target="gov-priority-reports"]',
        preferredPlacement: "top",
      },
    ],
  },
  "/government/projects": {
    pageKey: "projects",
    steps: [
      {
        id: "gov-projects-intro",
        title: "Pengelolaan Proyek Instansi",
        description:
          "Di halaman ini Anda dapat menambah proyek baru, mencari proyek instansi, memfilter status, serta membuka detail proyek untuk memperbarui progres fisik, foto lapangan, anggaran, dan dokumen PDF.",
        targetSelector: '[data-tutorial-target="gov-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/government/reports": {
    pageKey: "reports",
    steps: [
      {
        id: "gov-reports-intro",
        title: "Antrean Laporan Masyarakat",
        description:
          "Tinjau seluruh laporan kendala yang dikirimkan warga terkait proyek instansi Anda. Klik Tindak Lanjut untuk memverifikasi, memperbarui status penanganan, dan melampirkan foto bukti resmi.",
        targetSelector: '[data-tutorial-target="gov-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/government/feedbacks": {
    pageKey: "feedbacks",
    steps: [
      {
        id: "gov-feedbacks-intro",
        title: "Masukan & Aspirasi Warga",
        description:
          "Baca pertanyaan atau saran warga untuk proyek instansi Anda dan kirimkan tanggapan resmi yang langsung tampil di halaman Detail Proyek Publik.",
        targetSelector: '[data-tutorial-target="gov-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/government/planned": {
    pageKey: "planned",
    steps: [
      {
        id: "gov-planned-intro",
        title: "Rencana Proyek Pembangunan",
        description:
          "Kelola proyek yang masih berada pada tahap perencanaan agar masyarakat dapat melihat rencana anggaran dan menyampaikan masukan sebelum konstruksi dimulai.",
        targetSelector: '[data-tutorial-target="gov-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/government/profile": {
    pageKey: "profile",
    steps: [
      {
        id: "gov-profile-intro",
        title: "Profil Instansi Pemerintah",
        description:
          "Periksa dan perbarui data pejabat penanggung jawab (PPK), kontak resmi, alamat instansi, dokumen SK verifikasi, serta kelola sesi akun Anda.",
        targetSelector: '[data-tutorial-target="gov-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
};

const GOVERNMENT_SUBPAGE_CONFIGS: Record<string, PanelPageTutorialConfig> = {
  "report-detail": {
    pageKey: "report-detail",
    steps: [
      {
        id: "gov-report-stepper",
        title: "Alur Penanganan Laporan",
        description:
          "Pantau posisi tahap penanganan laporan saat ini dari status Diterima hingga Selesai. Setiap transisi status tercatat berurutan dan langsung terlihat oleh pelapor.",
        targetSelector: '[data-tutorial-target="gov-report-stepper"]',
        preferredPlacement: "bottom",
      },
      {
        id: "gov-report-detail",
        title: "Detail & Bukti Foto Warga",
        description:
          "Periksa uraian kendala, identitas pelapor, proyek terkait, serta foto lapangan dari warga untuk memvalidasi kondisi sebelum menindaklanjuti.",
        targetSelector: '[data-tutorial-target="gov-report-detail"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-report-followup-form",
        title: "Form Tindak Lanjut Instansi",
        description:
          "Pilih status penanganan berikutnya, tentukan prioritas (saat tahap verifikasi), tulis tanggapan resmi, dan unggah foto bukti tindak lanjut agar publik bisa memantau penyelesaiannya.",
        targetSelector: '[data-tutorial-target="gov-report-followup-form"]',
        preferredPlacement: "left",
      },
      {
        id: "gov-report-history",
        title: "Riwayat Perubahan Status",
        description:
          "Seluruh catatan verifikasi dan tanggapan yang sudah dikirim tersimpan di sini sebagai jejak audit transparan.",
        targetSelector: '[data-tutorial-target="gov-report-history"]',
        preferredPlacement: "top",
      },
    ],
  },
  "project-progress": {
    pageKey: "project-progress",
    steps: [
      {
        id: "gov-progress-inputs",
        title: "Judul & Capaian Progres Fisik",
        description:
          "Masukkan judul tahapan pekerjaan, persentase progres fisik terbaru (tidak boleh lebih rendah dari progres saat ini), dan catatan perkembangan lapangan.",
        targetSelector: '[data-tutorial-target="gov-progress-inputs"]',
        preferredPlacement: "bottom",
      },
      {
        id: "gov-progress-photos",
        title: "Upload Foto Dokumentasi Lapangan",
        description:
          "Unggah satu atau beberapa foto progres beserta keterangannya. Foto yang diunggah akan langsung tampil di linimasa dan galeri proyek publik.",
        targetSelector: '[data-tutorial-target="gov-progress-photos"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-progress-docs",
        title: "Dokumen Pendukung Tahapan",
        description:
          "Lampirkan dokumen pendukung seperti Laporan Mingguan, BAPP, atau PHO (opsional) sebelum menyimpan pembaruan progres.",
        targetSelector: '[data-tutorial-target="gov-progress-docs"]',
        preferredPlacement: "top",
      },
    ],
  },
  "project-budget": {
    pageKey: "project-budget",
    steps: [
      {
        id: "gov-budget-summary",
        title: "Pagu & Realisasi Anggaran",
        description:
          "Kelola pagu anggaran total proyek. Nilai realisasi total dihitung otomatis dari riwayat pencairan termin yang Anda catat di halaman ini.",
        targetSelector: '[data-tutorial-target="gov-budget-summary"]',
        preferredPlacement: "bottom",
      },
      {
        id: "gov-budget-categories",
        title: "Rincian Pos Belanja / Kategori",
        description:
          "Atur alokasi dan realisasi per pos belanja (misalnya konstruksi fisik atau pengawasan) dan gunakan tombol Hitung Total dari Kategori bila ingin menyinkronkan pagu.",
        targetSelector: '[data-tutorial-target="gov-budget-categories"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-budget-docs",
        title: "Dokumen Transparansi Anggaran",
        description:
          "Unggah dokumen resmi seperti DPA, Laporan Realisasi, atau Adendum agar masyarakat dapat mengunduhnya pada tab Anggaran di portal publik.",
        targetSelector: '[data-tutorial-target="gov-budget-docs"]',
        preferredPlacement: "top",
      },
    ],
  },
  "project-form": {
    pageKey: "project-form",
    steps: [
      {
        id: "gov-project-basic",
        title: "Identitas & Foto Sampul Proyek",
        description:
          "Lengkapi kode, nama paket, kategori, wilayah, dan foto sampul utama proyek. Data ini menjadi identitas resmi proyek di portal publik.",
        targetSelector: '[data-tutorial-target="gov-project-basic"]',
        preferredPlacement: "bottom",
      },
      {
        id: "gov-project-location",
        title: "Penentuan Titik Peta Lokasi",
        description:
          "Cari alamat atau klik/geser pin merah langsung pada peta Bali untuk mengisi koordinat lintang dan bujur proyek secara akurat.",
        targetSelector: '[data-tutorial-target="gov-project-location"]',
        preferredPlacement: "top",
      },
      {
        id: "gov-project-docs",
        title: "Dokumen Pendukung Proyek",
        description:
          "Tambahkan dokumen resmi seperti Proposal Proyek, Kontrak, atau DED (PDF) yang dapat diakses dan diunduh warga pada halaman Detail Proyek.",
        targetSelector: '[data-tutorial-target="gov-project-docs"]',
        preferredPlacement: "top",
      },
    ],
  },
};

export function getGovernmentTutorialConfig(pathname: string): PanelPageTutorialConfig | null {
  if (GOVERNMENT_TUTORIAL_CONFIGS[pathname]) {
    return GOVERNMENT_TUTORIAL_CONFIGS[pathname];
  }
  if (/^\/government\/reports\/[^/]+$/.test(pathname)) {
    return GOVERNMENT_SUBPAGE_CONFIGS["report-detail"];
  }
  if (/^\/government\/projects\/[^/]+\/progress$/.test(pathname)) {
    return GOVERNMENT_SUBPAGE_CONFIGS["project-progress"];
  }
  if (/^\/government\/projects\/[^/]+\/budget$/.test(pathname)) {
    return GOVERNMENT_SUBPAGE_CONFIGS["project-budget"];
  }
  if (
    pathname === "/government/projects/create" ||
    /^\/government\/projects\/[^/]+\/edit$/.test(pathname)
  ) {
    return GOVERNMENT_SUBPAGE_CONFIGS["project-form"];
  }
  return null;
}

export const GOVERNMENT_ALL_PAGE_KEYS = [
  ...Object.values(GOVERNMENT_TUTORIAL_CONFIGS).map((c) => c.pageKey),
  ...Object.values(GOVERNMENT_SUBPAGE_CONFIGS).map((c) => c.pageKey),
];
