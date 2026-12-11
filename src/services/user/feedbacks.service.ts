export type UserFeedbackStatus = "pending" | "responded";

export type UserFeedbackFilter = "all" | UserFeedbackStatus;

export interface UserFeedbackItem {
  id: string;
  projectCode: string;
  projectName: string;
  region: string;
  agencyName: string;
  content: string;
  submittedAt: string;
  status: UserFeedbackStatus;
  response: string | null;
  respondedAt: string | null;
}

export interface UserFeedbackStats {
  total: number;
  pending: number;
  responded: number;
}

/**
 * Local mock citizen feedbacks for /user/feedbacks UI development.
 * Structured to mirror public.feedbacks + joined project/agency fields.
 */
export interface FeedbackProjectOption {
  id: string;
  label: string;
}

/**
 * Daftar proyek contoh lokal untuk dropdown Give Feedback (tanpa koneksi database).
 */
export const MOCK_FEEDBACK_PROJECT_OPTIONS: FeedbackProjectOption[] = [
  {
    id: "fb-proj-1",
    label: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol (Denpasar)",
  },
  {
    id: "fb-proj-2",
    label: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta (Badung)",
  },
  {
    id: "fb-proj-3",
    label: "Revitalisasi Puskesmas Pembantu & Ruang Layanan Ibu Anak Ubud (Gianyar)",
  },
  {
    id: "fb-proj-4",
    label: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan (Bangli)",
  },
  {
    id: "fb-proj-5",
    label: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg (Tabanan)",
  },
  {
    id: "fb-proj-6",
    label: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan (Buleleng)",
  },
];

export const MOCK_USER_FEEDBACKS: UserFeedbackItem[] = [
  {
    id: "fb-2026-007",
    projectCode: "BLI-DPS-2026-004",
    projectName: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
    region: "Kota Denpasar",
    agencyName: "Dinas PUPR Kota Denpasar",
    content:
      "Apakah setelah pemasangan box culvert selesai, trotoar di depan pertokoan Jl. Imam Bonjol juga akan dirapikan kembali beserta penutup lubang kontrolnya?",
    submittedAt: "2026-12-06",
    status: "pending",
    response: null,
    respondedAt: null,
  },
  {
    id: "fb-2026-006",
    projectCode: "BLI-BDG-2026-014",
    projectName: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
    region: "Kabupaten Badung",
    agencyName: "Dinas PUPR Kabupaten Badung",
    content:
      "Jalur pedestrian baru di segmen utara sudah sangat nyaman dilalui, namun mohon diperhatikan penempatan pot tanaman agar tidak mempersempit jalur kursi roda.",
    submittedAt: "2026-12-02",
    status: "responded",
    response:
      "Terima kasih atas masukannya. Pengawas lapangan telah menyesuaikan jarak antar pot tanaman di segmen utara agar ruang bebas kursi roda tetap minimal 1,5 meter.",
    respondedAt: "2026-12-04",
  },
  {
    id: "fb-2026-005",
    projectCode: "BLI-GYR-2026-007",
    projectName: "Revitalisasi Puskesmas Pembantu & Ruang Layanan Ibu Anak Ubud",
    region: "Kabupaten Gianyar",
    agencyName: "Dinas Kesehatan Kabupaten Gianyar",
    content:
      "Selama proses renovasi ruang bersalin, apakah jadwal pelayanan pemeriksaan ibu dan anak tetap buka setiap hari kerja seperti biasa?",
    submittedAt: "2026-11-28",
    status: "responded",
    response:
      "Pelayanan pemeriksaan ibu dan anak tetap beroperasi normal Senin–Sabtu pukul 08.00–14.00 WITA melalui gedung layanan sementara di sisi timur halaman puskesmas.",
    respondedAt: "2026-11-30",
  },
  {
    id: "fb-2026-004",
    projectCode: "BLI-BGL-2026-011",
    projectName: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
    region: "Kabupaten Bangli",
    agencyName: "Dinas PUPR Perkim Kabupaten Bangli",
    content:
      "Mohon informasi perkiraan waktu pembukaan kembali dua lajur penuh di titik tanjakan Penelokan menjelang libur akhir tahun.",
    submittedAt: "2026-11-25",
    status: "pending",
    response: null,
    respondedAt: null,
  },
  {
    id: "fb-2026-003",
    projectCode: "BLI-TAB-2026-009",
    projectName: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
    region: "Kabupaten Tabanan",
    agencyName: "Dinas PUPRPKP Kabupaten Tabanan",
    content:
      "Bagaimana prosedur pendaftaran sambungan rumah baru bagi warga dusun selatan setelah jaringan pipa distribusi utama diuji coba?",
    submittedAt: "2026-11-18",
    status: "responded",
    response:
      "Pendaftaran sambungan rumah dapat diajukan melalui kantor perbekel setempat atau loket layanan pelanggan Perumda Air Minum Kabupaten Tabanan dengan membawa salinan KTP dan KK.",
    respondedAt: "2026-11-21",
  },
  {
    id: "fb-2026-002",
    projectCode: "BLI-BLL-2026-019",
    projectName: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
    region: "Kabupaten Buleleng",
    agencyName: "Dinas PUTR Kabupaten Buleleng",
    content:
      "Lampu penerangan di sekitar jembatan darurat pejalan kaki pada malam hari masih terasa redup, mohon tambahan penerangan sementara demi keselamatan warga.",
    submittedAt: "2026-11-14",
    status: "responded",
    response:
      "Kami telah menginstruksikan kontraktor pelaksana untuk memasang dua unit lampu sorot LED di kedua ujung jembatan sementara mulai malam ini.",
    respondedAt: "2026-11-15",
  },
  {
    id: "fb-2026-001",
    projectCode: "BLI-JMB-2026-022",
    projectName: "Pembangunan Embung Konservasi & Jaringan Air Baku Negara",
    region: "Kabupaten Jembrana",
    agencyName: "Dinas PUPR Kabupaten Jembrana",
    content:
      "Apakah proyek embung ini nantinya dilengkapi jalan inspeksi yang bisa dimanfaatkan warga sekitar untuk akses menuju lahan pertanian?",
    submittedAt: "2026-11-08",
    status: "pending",
    response: null,
    respondedAt: null,
  },
];

export function computeUserFeedbackStats(
  items: UserFeedbackItem[] = MOCK_USER_FEEDBACKS
): UserFeedbackStats {
  let pending = 0;
  let responded = 0;

  for (const item of items) {
    if (item.status === "responded") {
      responded += 1;
    } else {
      pending += 1;
    }
  }

  return {
    total: items.length,
    pending,
    responded,
  };
}

export function filterUserFeedbacks(
  filter: UserFeedbackFilter,
  items: UserFeedbackItem[] = MOCK_USER_FEEDBACKS
): UserFeedbackItem[] {
  const sorted = [...items].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );

  if (filter === "all") return sorted;
  return sorted.filter((item) => item.status === filter);
}
