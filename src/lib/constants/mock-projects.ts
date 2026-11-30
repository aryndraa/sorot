import type { PublicProjectSummary } from "@/types/project.types";

/**
 * Curated Bali public infrastructure dataset used before Supabase integration
 * and as a resilient fallback during demos (NFR-13).
 */
export const MOCK_PROJECTS: PublicProjectSummary[] = [
  {
    id: "bli-dps-2026-004",
    code: "BLI-DPS-2026-004",
    name: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
    category: "Drainase",
    region: "Kota Denpasar",
    agency: "Dinas PUPR Kota Denpasar",
    budgetCeiling: 12_400_000_000,
    realization: 8_556_000_000,
    progress: 42,
    status: "delayed",
    contractor: "PT Bali Karya Infrastruktur",
    startDate: "2026-03-01",
    endDate: "2027-01-31",
    latitude: -8.6785,
    longitude: 115.1965,
    fundingSource: "APBD Kota Denpasar 2026",
    description:
      "Normalisasi dan peningkatan kapasitas saluran drainase utama sepanjang 2,4 km pada koridor Jl. Imam Bonjol untuk mengurangi genangan musiman.",
    imageUrl: "/assets/images/project-drainage-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-28",
  },
  {
    id: "bli-bgl-2026-011",
    code: "BLI-BGL-2026-011",
    name: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
    category: "Jalan & Jembatan",
    region: "Kabupaten Bangli",
    agency: "Dinas PUPR Perkim Kabupaten Bangli",
    budgetCeiling: 18_750_000_000,
    realization: 11_625_000_000,
    progress: 55,
    status: "delayed",
    contractor: "PT Surya Mandiri Konstruksi",
    startDate: "2026-02-15",
    endDate: "2027-01-15",
    latitude: -8.2822,
    longitude: 115.3638,
    fundingSource: "DAK Fisik & APBD Kabupaten Bangli 2026",
    description:
      "Pelebaran bahu jalan, pengaspalan ulang hotmix, dan penguatan tebing pengaman sepanjang 4,1 km jalur wisata dan distribusi pertanian Kintamani.",
    imageUrl: "/assets/images/project-road-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-27",
  },
  {
    id: "bli-bll-2026-019",
    code: "BLI-BLL-2026-019",
    name: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
    category: "Jalan & Jembatan",
    region: "Kabupaten Buleleng",
    agency: "Dinas PUTR Kabupaten Buleleng",
    budgetCeiling: 9_800_000_000,
    realization: 10_150_000_000,
    progress: 71,
    status: "delayed",
    contractor: "CV Singaraja Bangun Persada",
    startDate: "2026-01-20",
    endDate: "2026-11-15",
    latitude: -8.0894,
    longitude: 115.1342,
    fundingSource: "APBD Kabupaten Buleleng 2026",
    description:
      "Penggantian struktur gelagar jembatan dan penguatan abutment sungai untuk memperlancar arus logistik Bali Utara.",
    imageUrl: "/assets/images/project-road-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-26",
  },
  {
    id: "bli-bdg-2026-014",
    code: "BLI-BDG-2026-014",
    name: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
    category: "Fasilitas Umum",
    region: "Kabupaten Badung",
    agency: "Dinas PUPR Kabupaten Badung",
    budgetCeiling: 24_500_000_000,
    realization: 17_885_000_000,
    progress: 76,
    status: "ongoing",
    contractor: "PT Dewata Nusa Karya",
    startDate: "2026-04-01",
    endDate: "2027-02-28",
    latitude: -8.6913,
    longitude: 115.1682,
    fundingSource: "APBD Kabupaten Badung 2026",
    description:
      "Pembangunan jalur pejalan kaki ramah disabilitas, ducting utilitas bawah tanah, serta penerangan jalan hemat energi.",
    imageUrl: "/assets/images/hero-bali-infra.jpg",
    isPlanned: false,
    updatedAt: "2026-11-29",
  },
  {
    id: "bli-gyr-2026-007",
    code: "BLI-GYR-2026-007",
    name: "Revitalisasi Puskesmas Pembantu & Ruang Layanan Ibu Anak Ubud",
    category: "Pendidikan & Kesehatan",
    region: "Kabupaten Gianyar",
    agency: "Dinas Kesehatan Kabupaten Gianyar",
    budgetCeiling: 6_900_000_000,
    realization: 5_244_000_000,
    progress: 81,
    status: "ongoing",
    contractor: "PT Griya Medika Konstruksi",
    startDate: "2026-04-15",
    endDate: "2027-01-30",
    latitude: -8.5069,
    longitude: 115.2625,
    fundingSource: "DAK Kesehatan & APBD Gianyar 2026",
    description:
      "Renovasi gedung layanan rawat jalan, instalasi pengolahan limbah medis, dan penambahan ruang bersalin standar nasional.",
    imageUrl: "/assets/images/project-facility-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-29",
  },
  {
    id: "bli-tbn-2026-009",
    code: "BLI-TAB-2026-009",
    name: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
    category: "Air Bersih & Sanitasi",
    region: "Kabupaten Tabanan",
    agency: "Dinas PUPRPKP Kabupaten Tabanan",
    budgetCeiling: 8_200_000_000,
    realization: 8_036_000_000,
    progress: 100,
    status: "completed",
    contractor: "CV Tirta Buana Bali",
    startDate: "2026-01-10",
    endDate: "2026-10-30",
    latitude: -8.5094,
    longitude: 115.0086,
    fundingSource: "APBD Kabupaten Tabanan 2026",
    description:
      "Pemasangan jaringan distribusi air bersih sepanjang 11,2 km dan reservoir berkapasitas 300 m3 untuk 1.450 sambungan rumah.",
    imageUrl: "/assets/images/project-drainage-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-18",
  },
  {
    id: "bli-krs-2026-015",
    code: "BLI-KRS-2026-015",
    name: "Rehabilitasi Gedung Ruang Kelas Baru SDN 3 Amlapura",
    category: "Pendidikan & Kesehatan",
    region: "Kabupaten Karangasem",
    agency: "Dinas Pendidikan Kepemudaan dan Olahraga Karangasem",
    budgetCeiling: 4_650_000_000,
    realization: 4_510_500_000,
    progress: 100,
    status: "completed",
    contractor: "PT Agung Pratama Sejahtera",
    startDate: "2026-02-01",
    endDate: "2026-10-15",
    latitude: -8.4488,
    longitude: 115.6126,
    fundingSource: "DAK Pendidikan 2026",
    description:
      "Pembangunan 6 ruang kelas baru tahan gempa, perpustakaan sekolah, dan fasilitas sanitasi siswa yang layak.",
    imageUrl: "/assets/images/project-facility-bali.jpg",
    isPlanned: false,
    updatedAt: "2026-11-12",
  },
  {
    id: "bli-klk-2026-006",
    code: "BLI-KLK-2026-006",
    name: "Peningkatan Dermaga Rakyat & Ruang Tunggu Pelabuhan Sampalan",
    category: "Fasilitas Umum",
    region: "Kabupaten Klungkung",
    agency: "Dinas Perhubungan Kabupaten Klungkung",
    budgetCeiling: 15_300_000_000,
    realization: 9_945_000_000,
    progress: 68,
    status: "ongoing",
    contractor: "PT Nusantara Maritim Konstruksi",
    startDate: "2026-05-01",
    endDate: "2027-03-31",
    latitude: -8.6742,
    longitude: 115.5614,
    fundingSource: "APBD Provinsi Bali & Klungkung 2026",
    description:
      "Penguatan struktur tambatan kapal cepat, pembangunan ruang tunggu penumpang, dan akses jalan pelabuhan Nusa Penida.",
    imageUrl: "/assets/images/hero-bali-infra.jpg",
    isPlanned: false,
    updatedAt: "2026-11-25",
  },
  {
    id: "bli-jmb-2026-022",
    code: "BLI-JMB-2026-022",
    name: "Pembangunan Embung & Saluran Irigasi Sekunder Negara",
    category: "Drainase",
    region: "Kabupaten Jembrana",
    agency: "Dinas PUPRPKP Kabupaten Jembrana",
    budgetCeiling: 11_100_000_000,
    realization: 0,
    progress: 0,
    status: "planned",
    contractor: "Dalam Proses Tender",
    startDate: "2027-02-01",
    endDate: "2027-11-30",
    latitude: -8.3568,
    longitude: 114.6336,
    fundingSource: "APBD Kabupaten Jembrana 2027",
    description:
      "Pembangunan embung penampung air baku pertanian dan peningkatan saluran irigasi sekunder guna mendukung ketahanan pangan Bali Barat.",
    imageUrl: "/assets/images/project-drainage-bali.jpg",
    isPlanned: true,
    updatedAt: "2026-11-20",
  },
];

/**
 * Aggregate metrics for the Landing Page KPI strip (representing provincial monitoring scope).
 */
export const BALI_OVERVIEW_METRICS = {
  totalProjects: 128,
  ongoingProjects: 74,
  completedProjects: 41,
  riskProjects: 13,
  totalBudgetCeiling: 428_600_000_000,
  averagePhysicalProgress: 64.2,
  reportingYear: 2026,
  totalRegions: 9,
} as const;

export interface SectorBudgetAllocation {
  sector: string;
  amount: number;
  percentage: number;
  projectCount: number;
}

export const MONTHLY_BUDGET_REPORT = {
  monthLabel: "November 2026",
  periodRange: "Periode 1 – 30 November 2026",
  totalBudgetCeiling: 428_600_000_000,
  monthlyRealization: 38_400_000_000,
  cumulativeAbsorptionRate: 67.8,
  averagePhysicalProgress: 64.2,
  oversightNote:
    "5 proyek memerlukan peninjauan khusus (3 terlambat jadwal, 2 deviasi serapan anggaran).",
  sectors: [
    {
      sector: "Jalan & Jembatan",
      amount: 182_500_000_000,
      percentage: 42.6,
      projectCount: 46,
    },
    {
      sector: "Drainase & Pengendalian Banjir",
      amount: 98_200_000_000,
      percentage: 22.9,
      projectCount: 28,
    },
    {
      sector: "Sekolah & Fasilitas Kesehatan",
      amount: 89_400_000_000,
      percentage: 20.9,
      projectCount: 31,
    },
    {
      sector: "Air Bersih & Fasilitas Umum",
      amount: 58_500_000_000,
      percentage: 13.6,
      projectCount: 23,
    },
  ] satisfies SectorBudgetAllocation[],
} as const;

export interface PublicNewsItem {
  id: string;
  category: string;
  date: string;
  title: string;
  summary: string;
  href: string;
  imageUrl?: string;
}

export const PUBLIC_NEWS_ITEMS: PublicNewsItem[] = [
  {
    id: "drainase-tukad-badung-rampung",
    category: "Penyelesaian Proyek",
    date: "2026-11-28",
    title: "Normalisasi Drainase Tukad Badung Tahap II Rampung 100%, Siap Hadapi Musim Hujan",
    summary:
      "Pekerjaan penguatan tanggul dan pemasangan saluran precast di koridor Denpasar Barat telah selesai sesuai jadwal kontrak dan kini berfungsi mengurangi genangan di kawasan padat penduduk.",
    href: "/projects/bli-dps-2026-004",
    imageUrl: "/assets/images/project-drainage-bali.jpg",
  },
  {
    id: "tindak-lanjut-laporan-badung",
    category: "Tindak Lanjut Laporan",
    date: "2026-11-25",
    title: "Dinas PUPR Badung Tindak Lanjuti 14 Laporan Warga Soal Penerangan & Bahu Jalan",
    summary:
      "Seluruh laporan berfoto yang masuk melalui SOROT sejak awal November telah diverifikasi dan mulai dikerjakan tim teknis lapangan.",
    href: "/projects/bli-bdg-2026-014",
  },
  {
    id: "evaluasi-serapan-tw4",
    category: "Laporan Anggaran",
    date: "2026-11-20",
    title: "Evaluasi Serapan Anggaran Infrastruktur Pendidikan dan Puskesmas Triwulan IV Bali",
    summary:
      "Rekapitulasi serapan anggaran sektor pendidikan dan kesehatan mencapai 71,4% dengan mayoritas renovasi ruang kelas dan puskesmas memasuki tahap akhir.",
    href: "/projects/bli-gyr-2026-007",
  },
  {
    id: "rencana-proyek-prioritas-2027",
    category: "Rencana Pembangunan",
    date: "2026-11-15",
    title: "Daftar 24 Proyek Prioritas Tahun Anggaran Mendatang Dibuka untuk Masukan Publik",
    summary:
      "Warga dapat meninjau usulan proyek jalan, embung, dan fasilitas publik tahun anggaran berikutnya sebelum memasuki tahap lelang.",
    href: "/planned",
  },
];
