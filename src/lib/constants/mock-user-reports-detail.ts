import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { MOCK_USER_REPORTS } from "@/lib/constants/mock-user-dashboard";
import type { ReportCoordinates, UserReportDetail, UserReportSummary } from "@/types/report.types";

type ReportDetailExtra = Omit<UserReportDetail, keyof UserReportSummary>;

const PROBLEM_COORDINATE_OFFSETS: Record<string, { dLat: number; dLng: number }> = {
  "rep-2026-014": { dLat: 0.0022, dLng: -0.0018 },
  "rep-2026-012": { dLat: -0.0019, dLng: 0.0021 },
  "rep-2026-011": { dLat: 0.0016, dLng: 0.0024 },
  "rep-2026-009": { dLat: -0.0025, dLng: -0.0014 },
  "rep-2026-006": { dLat: 0.0018, dLng: 0.0019 },
  "rep-2026-005": { dLat: -0.0021, dLng: 0.0026 },
  "rep-2026-004": { dLat: 0.0015, dLng: -0.0022 },
  "rep-2026-003": { dLat: -0.0017, dLng: -0.0021 },
  "rep-2026-002": { dLat: 0.0014, dLng: 0.0016 },
  "rep-2026-001": { dLat: -0.0013, dLng: 0.0015 },
};

function resolveReportCoordinates(
  reportId: string,
  projectId: string
): { projectCoordinates?: ReportCoordinates; problemCoordinates?: ReportCoordinates } {
  const project = MOCK_PROJECTS.find(
    (item) => item.id.toLowerCase() === projectId.toLowerCase()
  );
  if (!project || !Number.isFinite(project.latitude) || !Number.isFinite(project.longitude)) {
    return {};
  }

  const projectCoordinates: ReportCoordinates = {
    latitude: project.latitude,
    longitude: project.longitude,
  };
  const offset = PROBLEM_COORDINATE_OFFSETS[reportId] ?? { dLat: 0.0018, dLng: 0.0016 };
  const problemCoordinates: ReportCoordinates = {
    latitude: Number((project.latitude + offset.dLat).toFixed(6)),
    longitude: Number((project.longitude + offset.dLng).toFixed(6)),
  };

  return { projectCoordinates, problemCoordinates };
}

const REPORT_DETAIL_EXTRAS: Record<string, ReportDetailExtra> = {
  "rep-2026-014": {
    projectCode: "BLI-DPS-2026-004",
    agencyName: "Dinas PUPR Kota Denpasar",
    incidentDate: "2026-11-24",
    description:
      "Pelat baja penutup galian saluran drainase di depan Jl. Imam Bonjol No. 118 bergeser sekitar 20 cm setelah hujan deras mengguyur kawasan Denpasar Barat, sehingga menimbulkan celah berbahaya bagi pengendara sepeda motor pada malam hari.",
    stageDates: {
      received: "2026-11-24",
      verified: "2026-11-25",
      in_progress: "2026-11-26",
    },
    timeline: [
      {
        id: "tl-014-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-24T19:15:00+08:00",
        notes: "Laporan masuk ke sistem beserta lokasi dan foto kondisi penutup galian.",
        actorName: "Ni Made Ayu Lestari (Pelapor)",
      },
      {
        id: "tl-014-2",
        activityTitle: "Verifikasi Lapangan Awal",
        status: "verified",
        timestamp: "2026-11-25T10:30:00+08:00",
        notes: "Tim pengawas Dinas PUPR memvalidasi posisi titik galian dan meneruskan ke kontraktor pelaksana.",
        actorName: "Petugas Verifikasi — Dinas PUPR Kota Denpasar",
      },
      {
        id: "tl-014-3",
        activityTitle: "Pemasangan Pengaman & Pengelasan Dudukan",
        status: "in_progress",
        timestamp: "2026-11-26T14:20:00+08:00",
        notes: "Pembatas kerucut oranye telah dipasang dan pengelasan pengunci pelat baja sedang dikerjakan.",
        actorName: "Tim Teknis Lapangan — Dinas PUPR Kota Denpasar",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUPR Kota Denpasar",
      respondedAt: "2026-11-26T14:30:00+08:00",
      message:
        "Terima kasih atas laporan warga. Tim pengawas bersama kontraktor pelaksana telah memasang rambu peringatan sementara serta mulai mengerjakan penguncian ulang pelat penutup galian.",
      followUpSummary:
        "Pemasangan pengunci rangka baja dan pemeriksaan ulang elevasi penutup saluran ditargetkan rampung dalam 2 hari kerja.",
    },
    citizenPhotos: [
      {
        id: "img-014-c1",
        url: "/assets/images/project-drainage-bali.jpg",
        caption: "Kondisi galian saluran dan pelat penutup yang bergeser di Jl. Imam Bonjol.",
        uploadedAt: "2026-11-24",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [
      {
        id: "img-014-f1",
        url: "/assets/images/hero-bali-infra.jpg",
        caption: "Pemasangan pengaman sementara oleh petugas lapangan Dinas PUPR Kota Denpasar.",
        uploadedAt: "2026-11-26",
        kind: "agency_followup",
      },
    ],
  },
  "rep-2026-012": {
    projectCode: "BLI-BDG-2026-014",
    agencyName: "Dinas PUPR Kabupaten Badung",
    incidentDate: "2026-11-18",
    description:
      "Tiang rambu pekerjaan sementara ditempatkan tepat di atas ubin pemandu kuning (guiding block) jalur pedestrian depan pertokoan Seminyak, sehingga menyulitkan pejalan kaki tunanetra dan pengguna kursi roda.",
    stageDates: {
      received: "2026-11-18",
      verified: "2026-11-19",
      in_progress: "2026-11-21",
      resolved: "2026-11-25",
    },
    timeline: [
      {
        id: "tl-012-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-18T11:05:00+08:00",
        notes: "Laporan terkait penempatan rambu proyek pada jalur pedestrian diterima.",
        actorName: "Ni Made Ayu Lestari (Pelapor)",
      },
      {
        id: "tl-012-2",
        activityTitle: "Pemeriksaan Kesesuaian Aksesibilitas",
        status: "verified",
        timestamp: "2026-11-19T09:40:00+08:00",
        notes: "Tim teknis mengonfirmasi posisi rambu menghalangi jalur taktil di segmen KM 1,2.",
        actorName: "Pengawas Lapangan — Dinas PUPR Kabupaten Badung",
      },
      {
        id: "tl-012-3",
        activityTitle: "Penataan Ulang Rambu Proyek",
        status: "in_progress",
        timestamp: "2026-11-21T13:15:00+08:00",
        notes: "Kontraktor diinstruksikan memindahkan dudukan rambu ke tepi luar jalur pejalan kaki.",
        actorName: "Dinas PUPR Kabupaten Badung",
      },
      {
        id: "tl-012-4",
        activityTitle: "Jalur Pemandu Kembali Bersih & Terbuka",
        status: "resolved",
        timestamp: "2026-11-25T16:10:00+08:00",
        notes: "Seluruh rambu sementara telah dipindahkan dan ubin pemandu diperiksa bebas hambatan.",
        actorName: "Dinas PUPR Kabupaten Badung",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUPR Kabupaten Badung",
      respondedAt: "2026-11-25T16:20:00+08:00",
      message:
        "Rambu pekerjaan sementara telah kami relokasi ke sisi bahu luar koridor pedestrian sehingga jalur pemandu tunanetra kembali aman dan dapat dilalui dengan nyaman.",
      followUpSummary:
        "Pengawas proyek juga telah mengingatkan tim pelaksana untuk menjaga ruang bebas aksesibilitas di sepanjang koridor Seminyak — Kuta.",
    },
    citizenPhotos: [
      {
        id: "img-012-c1",
        url: "/assets/images/project-road-bali.jpg",
        caption: "Foto awal posisi tiang rambu sementara di koridor trotoar Seminyak.",
        uploadedAt: "2026-11-18",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [
      {
        id: "img-012-f1",
        url: "/assets/images/project-facility-bali.jpg",
        caption: "Kondisi koridor pedestrian setelah rambu dipindahkan dari jalur pemandu.",
        uploadedAt: "2026-11-25",
        kind: "agency_followup",
      },
    ],
  },
  "rep-2026-011": {
    projectCode: "BLI-DPS-2026-018",
    agencyName: "Dinas Perhubungan & PUPR Kota Denpasar",
    incidentDate: "2026-11-25",
    description:
      "Sebanyak empat titik lampu penerangan jalur sepeda pada segmen selatan dekat simpang Jl. Hang Tuah belum menyala sejak tiga malam terakhir, membuat jalur cukup gelap pada malam hari.",
    stageDates: {
      received: "2026-11-26",
      verified: "2026-11-27",
    },
    timeline: [
      {
        id: "tl-011-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-26T08:45:00+08:00",
        notes: "Laporan gangguan penerangan jalur sepeda di simpang Hang Tuah diterima sistem.",
        actorName: "Ni Made Ayu Lestari (Pelapor)",
      },
      {
        id: "tl-011-2",
        activityTitle: "Laporan Diverifikasi & Dijadwalkan Pengecekan Panel",
        status: "verified",
        timestamp: "2026-11-27T11:20:00+08:00",
        notes: "Laporan telah diverifikasi dan masuk daftar pengecekan kelistrikan panel PJU segmen selatan.",
        actorName: "Admin Operasional — Dinas PUPR Kota Denpasar",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUPR Kota Denpasar",
      respondedAt: "2026-11-27T11:30:00+08:00",
      message:
        "Laporan Anda telah kami verifikasi. Petugas kelistrikan dijadwalkan memeriksa panel kontrol penerangan pada segmen Hang Tuah — Sanur untuk memastikan penyebab padamnya lampu.",
    },
    citizenPhotos: [
      {
        id: "img-011-c1",
        url: "/assets/images/project-road-bali.jpg",
        caption: "Lokasi titik lampu jalur sepeda segmen selatan dekat simpang Jl. Hang Tuah.",
        uploadedAt: "2026-11-26",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [],
  },
  "rep-2026-009": {
    projectCode: "BLI-GYR-2026-016",
    agencyName: "Dinas PUPR Kabupaten Gianyar",
    incidentDate: "2026-11-28",
    description:
      "Terdapat tumpukan material agregat dan sisa pengaspalan di sisi bahu jalan dekat simpang lingkar barat Sukawati yang mengurangi lebar efektif jalan untuk pengendara roda dua.",
    stageDates: {
      received: "2026-11-29",
    },
    timeline: [
      {
        id: "tl-009-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-29T09:15:00+08:00",
        notes: "Laporan berhasil dikirim dan menunggu peninjauan awal instansi terkait.",
        actorName: "Ni Made Ayu Lestari (Pelapor)",
      },
    ],
    agencyResponse: null,
    citizenPhotos: [
      {
        id: "img-009-c1",
        url: "/assets/images/project-road-bali.jpg",
        caption: "Tumpukan material di bahu jalan simpang Sukawati.",
        uploadedAt: "2026-11-29",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [],
  },
  "rep-2026-006": {
    projectCode: "BLI-TAB-2026-009",
    agencyName: "Dinas PUPRPKP Kabupaten Tabanan",
    incidentDate: "2026-10-21",
    description:
      "Aliran air pada pipa distribusi uji coba di banjar selatan sempat keruh pada jam pagi hari dan tekanan air menurun saat digunakan bersamaan.",
    stageDates: {
      received: "2026-10-22",
      verified: "2026-10-23",
      in_progress: "2026-10-25",
      resolved: "2026-10-30",
    },
    timeline: [
      {
        id: "tl-006-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-10-22T07:50:00+08:00",
        notes: "Masukan kondisi kejernihan dan tekanan air saat uji alir diterima.",
      },
      {
        id: "tl-006-2",
        activityTitle: "Verifikasi Kualitas Air & Katup Distribusi",
        status: "verified",
        timestamp: "2026-10-23T10:15:00+08:00",
        notes: "Petugas teknis mengonfirmasi masih terdapat sisa endapan pipa baru.",
      },
      {
        id: "tl-006-3",
        activityTitle: "Pengurasan Pipa (Flushing) & Penyetelan Katup",
        status: "in_progress",
        timestamp: "2026-10-25T09:00:00+08:00",
        notes: "Dilakukan pengurasan pipa distribusi dan penyeimbangan tekanan pada reservoir.",
      },
      {
        id: "tl-006-4",
        activityTitle: "Aliran Air Jernih & Stabil",
        status: "resolved",
        timestamp: "2026-10-30T15:45:00+08:00",
        notes: "Uji kekeruhan dan tekanan pada titik sambungan rumah dinyatakan memenuhi standar.",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUPRPKP Kabupaten Tabanan",
      respondedAt: "2026-10-30T16:00:00+08:00",
      message:
        "Proses pembilasan (flushing) pipa distribusi dan kalibrasi katup tekanan telah selesai dilakukan. Kualitas air kini jernih dan tekanan distribusi sudah stabil.",
    },
    citizenPhotos: [],
    followUpPhotos: [
      {
        id: "img-006-f1",
        url: "/assets/images/project-drainage-bali.jpg",
        caption: "Dokumentasi pemeriksaan ulang jaringan pipa distribusi di Selemadeg.",
        uploadedAt: "2026-10-30",
        kind: "agency_followup",
      },
    ],
  },
  "rep-2026-005": {
    projectCode: "BLI-BGL-2026-011",
    agencyName: "Dinas PUPR Perkim Kabupaten Bangli",
    incidentDate: "2026-11-14",
    description:
      "Terjadi longsoran tanah kecil di sisi tebing ruas Kintamani — Penelokan KM 42 akibat hujan lebat yang menutup sebagian saluran tepi jalan.",
    stageDates: {
      received: "2026-11-15",
      verified: "2026-11-16",
      in_progress: "2026-11-18",
    },
    timeline: [
      {
        id: "tl-005-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-15T16:20:00+08:00",
        notes: "Laporan longsoran kecil sisi tebing Kintamani diterima.",
      },
      {
        id: "tl-005-2",
        activityTitle: "Verifikasi Kondisi Tebing",
        status: "verified",
        timestamp: "2026-11-16T08:55:00+08:00",
        notes: "Lokasi KM 42 diperiksa dan dikategorikan prioritas tinggi untuk pembersihan.",
      },
      {
        id: "tl-005-3",
        activityTitle: "Pembersihan Material & Pemasangan Bronjong",
        status: "in_progress",
        timestamp: "2026-11-18T11:40:00+08:00",
        notes: "Alat berat dikerahkan membersihkan material tanah dan memasang penguatan bronjong kawat.",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUPR Perkim Kabupaten Bangli",
      respondedAt: "2026-11-27T09:10:00+08:00",
      message:
        "Material tanah yang menutup saluran tepi telah dibersihkan. Saat ini tim sedang melanjutkan pemasangan bronjong penahan lereng pada sisi rawan gerusan.",
      followUpSummary: "Pengendara diimbau tetap berhati-hati saat melintas pada kondisi hujan.",
    },
    citizenPhotos: [
      {
        id: "img-005-c1",
        url: "/assets/images/hero-bali-infra.jpg",
        caption: "Foto awal kondisi lereng jalan di koridor Kintamani — Penelokan.",
        uploadedAt: "2026-11-15",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [],
  },
  "rep-2026-004": {
    projectCode: "BLI-BLL-2026-019",
    agencyName: "Dinas PUTR Kabupaten Buleleng",
    incidentDate: "2026-11-11",
    description:
      "Jembatan darurat bagi pejalan kaki di sisi proyek jembatan Sangsit — Sawan memerlukan tambahan papan pengaman di sisi kiri karena cukup licin saat hujan.",
    stageDates: {
      received: "2026-11-12",
      verified: "2026-11-21",
    },
    timeline: [
      {
        id: "tl-004-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-12T10:10:00+08:00",
        notes: "Usulan penambahan pengaman jembatan darurat pejalan kaki diterima.",
      },
      {
        id: "tl-004-2",
        activityTitle: "Verifikasi Tim K3 Proyek",
        status: "verified",
        timestamp: "2026-11-21T14:00:00+08:00",
        notes: "Laporan diteruskan ke koordinator keselamatan kerja (K3) kontraktor jembatan.",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas PUTR Kabupaten Buleleng",
      respondedAt: "2026-11-21T14:15:00+08:00",
      message:
        "Terima kasih atas masukannya. Laporan telah kami teruskan ke pengawas K3 lapangan untuk menambahkan pegangan samping dan lapisan anti-selip pada jembatan sementara.",
    },
    citizenPhotos: [],
    followUpPhotos: [],
  },
  "rep-2026-003": {
    projectCode: "BLI-KRS-2026-020",
    agencyName: "Dinas PUPR Kabupaten Karangasem",
    incidentDate: "2026-11-20",
    description:
      "Saluran drainase di tikungan Jl. Raya Candidasa tersumbat potongan batu proyek sehingga air meluap ke badan jalan saat hujan sore.",
    stageDates: {
      received: "2026-11-20",
    },
    timeline: [
      {
        id: "tl-003-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-20T17:30:00+08:00",
        notes: "Laporan masuk ke antrean verifikasi Dinas PUPR Kabupaten Karangasem.",
      },
    ],
    agencyResponse: null,
    citizenPhotos: [],
    followUpPhotos: [],
  },
  "rep-2026-002": {
    projectCode: "BLI-KLK-2026-006",
    agencyName: "Dinas Perhubungan Kabupaten Klungkung",
    incidentDate: "2026-11-04",
    description:
      "Mengusulkan penambahan papan informasi digital jadwal penyeberangan kapal cepat pada area tunggu baru Pelabuhan Sampalan.",
    stageDates: {
      received: "2026-11-05",
      rejected: "2026-11-10",
    },
    timeline: [
      {
        id: "tl-002-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-11-05T13:20:00+08:00",
        notes: "Usulan penambahan papan informasi jadwal kapal diterima.",
      },
      {
        id: "tl-002-2",
        activityTitle: "Laporan Ditolak (Di Luar Lingkup Kontrak Fisik)",
        status: "rejected",
        timestamp: "2026-11-10T10:05:00+08:00",
        notes:
          "Pengadaan perangkat layar informasi digital tidak termasuk dalam paket kontrak pekerjaan sipil dermaga tahun ini.",
        actorName: "Dinas Perhubungan Kabupaten Klungkung",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas Perhubungan Kabupaten Klungkung",
      respondedAt: "2026-11-10T10:15:00+08:00",
      message:
        "Terima kasih atas saran Anda. Namun laporan ini tidak dapat diproses sebagai kendala proyek karena pengadaan perangkat informasi digital berada di luar lingkup paket konstruksi fisik Dermaga Sampalan.",
      rejectionReason:
        "Di luar lingkup kontrak pekerjaan konstruksi fisik proyek berjalan; usulan akan dicatat sebagai masukan pengadaan operasional terpisah.",
    },
    citizenPhotos: [
      {
        id: "img-002-c1",
        url: "/assets/images/project-facility-bali.jpg",
        caption: "Area ruang tunggu Pelabuhan Sampalan yang diusulkan pemasangan papan informasi.",
        uploadedAt: "2026-11-05",
        kind: "citizen_initial",
      },
    ],
    followUpPhotos: [],
  },
  "rep-2026-001": {
    projectCode: "BLI-GYR-2026-007",
    agencyName: "Dinas Kesehatan Kabupaten Gianyar",
    incidentDate: "2026-10-13",
    description:
      "Selama renovasi gedung utama berlangsung, pengunjung ibu dan anak sempat kebingungan mencari akses masuk ruang layanan sementara karena belum ada penanda arah.",
    stageDates: {
      received: "2026-10-14",
      verified: "2026-10-15",
      in_progress: "2026-10-18",
      resolved: "2026-10-28",
    },
    timeline: [
      {
        id: "tl-001-1",
        activityTitle: "Laporan Dikirim Warga",
        status: "received",
        timestamp: "2026-10-14T09:10:00+08:00",
        notes: "Laporan kebutuhan penanda arah akses layanan sementara diterima.",
      },
      {
        id: "tl-001-2",
        activityTitle: "Koordinasi dengan Manajemen Puskesmas",
        status: "verified",
        timestamp: "2026-10-15T11:30:00+08:00",
        notes: "Penanda arah sementara disetujui untuk segera dipasang di gerbang depan.",
      },
      {
        id: "tl-001-3",
        activityTitle: "Pemasangan Papan Penunjuk Arah",
        status: "in_progress",
        timestamp: "2026-10-18T14:00:00+08:00",
        notes: "Tiga papan petunjuk arah sementara dipasang di area parkir dan pintu samping.",
      },
      {
        id: "tl-001-4",
        activityTitle: "Penanganan Selesai",
        status: "resolved",
        timestamp: "2026-10-28T15:00:00+08:00",
        notes: "Akses layanan ibu dan anak terarah dengan jelas dan laporan ditutup.",
      },
    ],
    agencyResponse: {
      agencyName: "Dinas Kesehatan Kabupaten Gianyar",
      respondedAt: "2026-10-28T15:10:00+08:00",
      message:
        "Papan penunjuk arah menuju ruang layanan sementara ibu dan anak telah terpasang lengkap dari gerbang masuk utama hingga lorong samping.",
    },
    citizenPhotos: [],
    followUpPhotos: [
      {
        id: "img-001-f1",
        url: "/assets/images/project-facility-bali.jpg",
        caption: "Akses masuk ruang layanan sementara pasca pemasangan penanda arah.",
        uploadedAt: "2026-10-28",
        kind: "agency_followup",
      },
    ],
  },
};

export const MOCK_USER_REPORT_DETAILS: UserReportDetail[] = MOCK_USER_REPORTS.map((summary) => {
  const extra = REPORT_DETAIL_EXTRAS[summary.id];
  const coords = resolveReportCoordinates(summary.id, summary.projectId);

  if (extra) {
    return {
      ...summary,
      ...extra,
      ...coords,
    };
  }

  return {
    ...summary,
    projectCode: summary.projectId.toUpperCase(),
    agencyName: "Instansi Pelaksana Terkait",
    incidentDate: summary.createdAt,
    description: summary.title,
    ...coords,
    stageDates: { [summary.status]: summary.updatedAt },
    timeline: [],
    agencyResponse: null,
    citizenPhotos: [],
    followUpPhotos: [],
  };
});
