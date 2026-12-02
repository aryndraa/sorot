import type {
  UserActivityItem,
  UserProfileSummary,
  UserReportSummary,
} from "@/types/report.types";

/**
 * Local demonstration profile and citizen report records for /user/dashboard.
 * Structured to map cleanly to Supabase profiles, reports, and report_status_histories.
 */
export const MOCK_USER_PROFILE: UserProfileSummary = {
  name: "Ni Made Ayu Lestari",
  email: "warga.demo@sorot.id",
  region: "Kota Denpasar",
  initials: "NA",
};

export const MOCK_USER_REPORTS: UserReportSummary[] = [
  {
    id: "rep-2026-014",
    code: "LPR-DPS-014",
    title: "Pelat penutup galian saluran bergeser saat hujan deras",
    projectId: "bli-dps-2026-004",
    projectName: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
    location: "Jl. Imam Bonjol No. 118, Denpasar Barat",
    category: "Drainase",
    priority: "high",
    status: "in_progress",
    createdAt: "2026-11-24",
    updatedAt: "2026-11-28",
  },
  {
    id: "rep-2026-012",
    code: "LPR-BDG-012",
    title: "Tiang rambu sementara menghalangi jalur pemandu disabilitas",
    projectId: "bli-bdg-2026-014",
    projectName: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
    location: "Koridor Jl. Raya Seminyak, Badung",
    category: "Fasilitas Umum",
    priority: "medium",
    status: "resolved",
    createdAt: "2026-11-18",
    updatedAt: "2026-11-25",
  },
  {
    id: "rep-2026-011",
    code: "LPR-DPS-011",
    title: "Lampu penerangan jalur sepeda belum menyala di segmen selatan",
    projectId: "bli-dps-2026-018",
    projectName: "Penataan Trotoar & Jalur Sepeda Koridor Renon — Sanur",
    location: "Simpang Jl. Hang Tuah, Sanur",
    category: "Fasilitas Umum",
    priority: "medium",
    status: "verified",
    createdAt: "2026-11-26",
    updatedAt: "2026-11-27",
  },
  {
    id: "rep-2026-009",
    code: "LPR-GYR-009",
    title: "Material sisa pengaspalan menumpuk di bahu jalan dekat simpang",
    projectId: "bli-gyr-2026-016",
    projectName: "Peningkatan Jalan Lingkar Barat Sukawati — Batubulan",
    location: "Jl. Lingkar Barat Sukawati, Gianyar",
    category: "Jalan & Jembatan",
    priority: "low",
    status: "received",
    createdAt: "2026-11-29",
    updatedAt: "2026-11-29",
  },
  {
    id: "rep-2026-006",
    code: "LPR-TAB-006",
    title: "Pengetesan aliran kran distribusi air bersih di dusun selatan",
    projectId: "bli-tbn-2026-009",
    projectName: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
    location: "Kecamatan Selemadeg, Tabanan",
    category: "Air Bersih & Sanitasi",
    priority: "low",
    status: "resolved",
    createdAt: "2026-10-22",
    updatedAt: "2026-10-30",
  },
];

export const MOCK_USER_ACTIVITIES: UserActivityItem[] = [
  {
    id: "act-1",
    type: "submitted",
    description: "Laporan baru berhasil dikirim dan menunggu peninjauan instansi.",
    timestampLabel: "29 Nov 2026, 09:15 WITA",
    reportId: "rep-2026-009",
    reportCode: "LPR-GYR-009",
    reportTitle: "Material sisa pengaspalan menumpuk di bahu jalan dekat simpang",
  },
  {
    id: "act-2",
    type: "responded",
    description:
      "Dinas PUPR Kota Denpasar memberikan tanggapan dan menjadwalkan perbaikan pelat penutup galian.",
    timestampLabel: "28 Nov 2026, 15:40 WITA",
    reportId: "rep-2026-014",
    reportCode: "LPR-DPS-014",
    reportTitle: "Pelat penutup galian saluran bergeser saat hujan deras",
  },
  {
    id: "act-3",
    type: "verified",
    description: "Laporan telah diverifikasi oleh petugas Dinas PUPR Kota Denpasar.",
    timestampLabel: "27 Nov 2026, 11:05 WITA",
    reportId: "rep-2026-011",
    reportCode: "LPR-DPS-011",
    reportTitle: "Lampu penerangan jalur sepeda belum menyala di segmen selatan",
  },
  {
    id: "act-4",
    type: "resolved",
    description:
      "Laporan selesai ditangani — posisi tiang rambu telah digeser dari jalur pemandu disabilitas.",
    timestampLabel: "25 Nov 2026, 16:30 WITA",
    reportId: "rep-2026-012",
    reportCode: "LPR-BDG-012",
    reportTitle: "Tiang rambu sementara menghalangi jalur pemandu disabilitas",
  },
];
