import type { TutorialStep } from "@/components/shared/onboarding-tutorial";

export interface PanelPageTutorialConfig {
  pageKey: string;
  steps: TutorialStep[];
}

export const ADMIN_TUTORIAL_CONFIGS: Record<string, PanelPageTutorialConfig> = {
  "/admin/dashboard": {
    pageKey: "dashboard",
    steps: [
      {
        id: "admin-nav",
        title: "Navigasi Panel Admin",
        description:
          "Gunakan menu sidebar ini untuk berpindah antara verifikasi instansi, pengawasan proyek berisiko, moderasi laporan warga, berita, serta pengaturan sistem.",
        targetSelector: '[data-tutorial-target="admin-sidebar-nav"]',
        mobileTargetSelector: '[data-tutorial-target="admin-mobile-menu"]',
        preferredPlacement: "right",
      },
      {
        id: "admin-kpis",
        title: "Ringkasan KPI Pengawasan",
        description:
          "Empat kartu ini menampilkan jumlah instansi yang menunggu verifikasi, proyek berisiko tinggi, laporan warga yang perlu dimoderasi, dan total pagu anggaran Bali.",
        targetSelector: '[data-tutorial-target="admin-kpi-grid"]',
        preferredPlacement: "bottom",
      },
      {
        id: "admin-charts",
        title: "Grafik Status & Serapan Wilayah",
        description:
          "Pantau distribusi status proyek pembangunan serta perbandingan pagu dan realisasi anggaran antar kabupaten/kota di Provinsi Bali.",
        targetSelector: '[data-tutorial-target="admin-charts"]',
        preferredPlacement: "top",
      },
      {
        id: "admin-actions",
        title: "Daftar Perlu Tindakan",
        description:
          "Bagian ini merangkum antrean prioritas yang membutuhkan keputusan admin segera, mulai dari tinjauan SK instansi hingga moderasi laporan.",
        targetSelector: '[data-tutorial-target="admin-action-queue"]',
        preferredPlacement: "top",
      },
      {
        id: "admin-activity",
        title: "Aktivitas Terbaru",
        description:
          "Pantau catatan audit terbaru dari seluruh aksi admin, instansi, dan sistem. Anda dapat membuka ulang panduan kapan saja lewat tombol Panduan di kanan atas.",
        targetSelector: '[data-tutorial-target="admin-recent-activity"]',
        preferredPlacement: "top",
      },
    ],
  },
  "/admin/agencies/verification": {
    pageKey: "agencies-verification",
    steps: [
      {
        id: "admin-verif-intro",
        title: "Verifikasi Pengajuan Instansi",
        description:
          "Halaman ini menampilkan daftar instansi pemerintah yang mendaftar. Periksa dokumen SK penugasan dan identitas pejabat sebelum menyetujui atau menolak akses instansi.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/agencies": {
    pageKey: "agencies",
    steps: [
      {
        id: "admin-agencies-intro",
        title: "Pemantauan Instansi Pemerintah",
        description:
          "Gunakan pencarian, filter status, dan tabel ini untuk memantau seluruh instansi terdaftar, melihat detail proyek per dinas, atau menangguhkan akun instansi bila diperlukan.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/oversight": {
    pageKey: "oversight",
    steps: [
      {
        id: "admin-oversight-intro",
        title: "Pengawasan Proyek Berisiko",
        description:
          "Halaman ini memiliki dua mode: Hasil Analisis untuk meninjau proyek yang sudah dianalisis, dan Proyek untuk Dianalisis untuk memilih serta menjalankan analisis risiko secara manual maupun awal.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/projects": {
    pageKey: "projects",
    steps: [
      {
        id: "admin-projects-intro",
        title: "Daftar Seluruh Proyek",
        description:
          "Telusuri seluruh proyek pembangunan lintas instansi dan wilayah Bali. Anda dapat memfilter berdasarkan instansi, wilayah, status, atau kategori untuk memeriksa detail proyek.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/reports": {
    pageKey: "reports",
    steps: [
      {
        id: "admin-reports-intro",
        title: "Moderasi Laporan Masyarakat",
        description:
          "Tinjau laporan yang dikirimkan warga sebelum dipublikasikan atau diteruskan penanganannya, serta sembunyikan laporan yang tidak sesuai ketentuan.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/news": {
    pageKey: "news",
    steps: [
      {
        id: "admin-news-intro",
        title: "Kelola Berita Pembangunan",
        description:
          "Buat, sunting, dan publikasikan artikel berita pembangunan Bali yang akan tampil di halaman Beranda dan halaman Berita Publik.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/users": {
    pageKey: "users",
    steps: [
      {
        id: "admin-users-intro",
        title: "Manajemen Pengguna",
        description:
          "Kelola daftar akun warga dan petugas terdaftar, filter berdasarkan peran atau status akun, serta buka detail pengguna untuk meninjau aktivitasnya.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/regions": {
    pageKey: "regions",
    steps: [
      {
        id: "admin-regions-intro",
        title: "Master Data Wilayah Bali",
        description:
          "Kelola daftar kabupaten/kota dan kecamatan di Provinsi Bali yang digunakan pada formulir proyek instansi dan filter pencarian publik.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/categories": {
    pageKey: "categories",
    steps: [
      {
        id: "admin-categories-intro",
        title: "Master Kategori Proyek",
        description:
          "Kelola kategori proyek infrastruktur dan fasilitas umum yang langsung disinkronkan ke form proyek instansi dan filter halaman publik.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/activity-logs": {
    pageKey: "activity-logs",
    steps: [
      {
        id: "admin-logs-intro",
        title: "Log Aktivitas Sistem",
        description:
          "Audit seluruh riwayat perubahan data oleh admin dan instansi pelaksana, lengkap dengan filter rentang tanggal, aktor, dan jenis entitas.",
        targetSelector: '[data-tutorial-target="admin-main-content"]',
        preferredPlacement: "bottom",
      },
    ],
  },
  "/admin/settings": {
    pageKey: "settings",
    steps: [
      {
        id: "admin-settings-profile",
        title: "Profil Akun Admin",
        description:
          "Bagian ini menampilkan identitas akun admin aktif (nama lengkap, email terdaftar, dan status akun) secara read-only.",
        targetSelector: '[data-tutorial-target="admin-settings-profile"]',
        preferredPlacement: "bottom",
      },
      {
        id: "admin-settings-logout",
        title: "Keluar dari Sesi",
        description:
          "Gunakan tombol Keluar di bagian Aksi Akun untuk mengakhiri sesi Panel Admin pada perangkat ini dengan aman.",
        targetSelector: '[data-tutorial-target="admin-settings-logout"]',
        preferredPlacement: "top",
      },
    ],
  },
};

const ADMIN_SUBPAGE_CONFIGS: Record<string, PanelPageTutorialConfig> = {
  "agency-detail": {
    pageKey: "agency-detail",
    steps: [
      {
        id: "admin-agency-actions",
        title: "Aksi Verifikasi & Status Instansi",
        description:
          "Gunakan tombol di bagian ini untuk menyetujui, menolak, menangguhkan, atau mengaktifkan kembali akun instansi pemerintah sesuai kelayakan dokumen.",
        targetSelector: '[data-tutorial-target="admin-agency-actions"]',
        preferredPlacement: "bottom",
      },
      {
        id: "admin-agency-info",
        title: "Informasi & Kontak Instansi",
        description:
          "Periksa wilayah kerja, pejabat penanggung jawab (PPK), NIP, kontak resmi, dan dokumen SK pengajuan sebelum mengambil keputusan verifikasi.",
        targetSelector: '[data-tutorial-target="admin-agency-info"]',
        preferredPlacement: "bottom",
      },
      {
        id: "admin-agency-projects",
        title: "Daftar Proyek & Petugas Instansi",
        description:
          "Pantau seluruh proyek yang dikelola instansi (mode baca) beserta daftar petugas yang terdaftar di instansi ini.",
        targetSelector: '[data-tutorial-target="admin-agency-projects"]',
        preferredPlacement: "top",
      },
    ],
  },
  "news-editor": {
    pageKey: "news-editor",
    steps: [
      {
        id: "admin-news-content",
        title: "Editor & Pratinjau Artikel",
        description:
          "Tulis judul, ringkasan, dan isi artikel menggunakan toolbar Markdown atau sisipkan gambar langsung ke dalam konten, lalu cek hasilnya lewat tab Pratinjau Artikel.",
        targetSelector: '[data-tutorial-target="admin-news-content"]',
        preferredPlacement: "right",
      },
      {
        id: "admin-news-cover",
        title: "Gambar Sampul & Metadata Publikasi",
        description:
          "Unggah gambar sampul utama berita dan lengkapi kategori, wilayah Bali, serta proyek terkait pada panel kanan agar artikel mudah ditemukan warga.",
        targetSelector: '[data-tutorial-target="admin-news-cover"]',
        preferredPlacement: "left",
      },
      {
        id: "admin-news-publish",
        title: "Simpan Draf atau Terbitkan Berita",
        description:
          "Pilih Simpan sebagai Draf untuk melanjutkan nanti, atau klik Terbitkan Berita untuk langsung mempublikasikan artikel ke portal publik.",
        targetSelector: '[data-tutorial-target="admin-news-publish"]',
        preferredPlacement: "bottom",
      },
    ],
  },
};

export function getAdminTutorialConfig(pathname: string): PanelPageTutorialConfig | null {
  if (ADMIN_TUTORIAL_CONFIGS[pathname]) {
    return ADMIN_TUTORIAL_CONFIGS[pathname];
  }
  if (
    pathname !== "/admin/agencies/verification" &&
    /^\/admin\/agencies\/[^/]+$/.test(pathname)
  ) {
    return ADMIN_SUBPAGE_CONFIGS["agency-detail"];
  }
  if (
    pathname === "/admin/news/create" ||
    /^\/admin\/news\/[^/]+\/edit$/.test(pathname)
  ) {
    return ADMIN_SUBPAGE_CONFIGS["news-editor"];
  }
  return null;
}

export const ADMIN_ALL_PAGE_KEYS = [
  ...Object.values(ADMIN_TUTORIAL_CONFIGS).map((c) => c.pageKey),
  ...Object.values(ADMIN_SUBPAGE_CONFIGS).map((c) => c.pageKey),
];
