import type {
  GovernmentDemoStore,
  GovernmentProject,
  GovernmentReport,
} from "@/services/government/government-demo.types";
import type {
  ProjectBudgetValues,
  ProjectFormValues,
  ProjectProgressValues,
} from "@/lib/validations/project.schema";
import type { ReportActionValues } from "@/lib/validations/report.schema";
import type { ReportPriority } from "@/lib/constants/report-status";

const STORAGE_KEY = "sorot_government_demo_store_v1";
export const GOVERNMENT_DEMO_EVENT = "sorot-government-demo-updated";

export const PRIORITY_ORDER: Record<ReportPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PRIORITY_LABELS: Record<ReportPriority, string> = {
  critical: "Kritis",
  high: "Tinggi",
  medium: "Sedang",
  low: "Rendah",
};

function createInitialDemoStore(): GovernmentDemoStore {
  return {
    agency: {
      name: "Dinas PUPR Provinsi Bali",
      shortName: "Dinas PUPR Bali",
      email: "instansi.demo@sorot.id",
      status: "verified",
      officerName: "Ir. I Wayan Sudarma, M.T.",
      officerTitle: "Pejabat Pembuat Komitmen (PPK) Infrastruktur",
      address: "Jl. Beliton No. 2, Dauh Puri Kangin, Kota Denpasar, Bali 80112",
      phone: "(0361) 222-883",
      verifiedAt: "2026-01-12",
    },
    projects: [
      {
        id: "bli-dps-2026-004",
        code: "BLI-DPS-2026-004",
        name: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
        category: "Drainase",
        region: "Kota Denpasar",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 12_400_000_000,
        realization: 8_556_000_000,
        progress: 42,
        status: "delayed",
        contractor: "PT Bali Karya Infrastruktur",
        startDate: "2026-03-01",
        endDate: "2027-01-31",
        latitude: -8.6785,
        longitude: 115.1965,
        fundingSource: "APBD Provinsi Bali 2026",
        description:
          "Normalisasi dan peningkatan kapasitas saluran drainase utama sepanjang 2,4 km pada koridor Jl. Imam Bonjol untuk mengurangi genangan musiman.",
        imageUrl: "/assets/images/project-drainage-bali.jpg",
        isPlanned: false,
        updatedAt: "2026-11-28",
        updates: [
          {
            id: "upd-dps-1",
            projectId: "bli-dps-2026-004",
            progress: 24,
            notes:
              "Pembersihan sedimentasi awal dan pembongkaran box culvert lama pada segmen utara selesai.",
            evidenceCaption: "Dokumentasi galian segmen utara Jl. Imam Bonjol",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-07-14T09:15:00Z",
          },
          {
            id: "upd-dps-2",
            projectId: "bli-dps-2026-004",
            progress: 42,
            notes:
              "Pemasangan U-ditch segmen barat selesai 1,1 km; segmen timur mengalami keterlambatan karena relokasi jaringan kabel utilitas.",
            evidenceCaption: "Pemasangan precast U-ditch segmen barat",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-28T14:20:00Z",
          },
        ],
      },
      {
        id: "bli-bgl-2026-011",
        code: "BLI-BGL-2026-011",
        name: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
        category: "Jalan & Jembatan",
        region: "Kabupaten Bangli",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 18_750_000_000,
        realization: 11_625_000_000,
        progress: 55,
        status: "delayed",
        contractor: "PT Surya Mandiri Konstruksi",
        startDate: "2026-02-15",
        endDate: "2027-01-15",
        latitude: -8.2822,
        longitude: 115.3638,
        fundingSource: "DAK Fisik & APBD Provinsi Bali 2026",
        description:
          "Pelebaran bahu jalan, pengaspalan ulang hotmix, dan penguatan tebing pengaman sepanjang 4,1 km jalur wisata dan distribusi pertanian Kintamani.",
        imageUrl: "/assets/images/project-road-bali.jpg",
        isPlanned: false,
        updatedAt: "2026-11-27",
        updates: [
          {
            id: "upd-bgl-1",
            projectId: "bli-bgl-2026-011",
            progress: 35,
            notes: "Pelebaran bahu jalan sepanjang 2,0 km dan pemasangan bronjong tebing selesai.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-08-19T10:00:00Z",
          },
          {
            id: "upd-bgl-2",
            projectId: "bli-bgl-2026-011",
            progress: 55,
            notes:
              "Penguatan dinding penahan tanah selesai 2,3 km; pengaspalan hotmix lanjutan terkendala curah hujan tinggi.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-27T11:30:00Z",
          },
        ],
      },
      {
        id: "bli-bll-2026-019",
        code: "BLI-BLL-2026-019",
        name: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
        category: "Jalan & Jembatan",
        region: "Kabupaten Buleleng",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 9_800_000_000,
        realization: 10_150_000_000,
        progress: 71,
        status: "delayed",
        contractor: "CV Singaraja Bangun Persada",
        startDate: "2026-01-20",
        endDate: "2026-11-15",
        latitude: -8.0894,
        longitude: 115.1342,
        fundingSource: "APBD Provinsi Bali 2026",
        description:
          "Penggantian struktur gelagar jembatan dan penguatan abutment sungai untuk memperlancar arus logistik Bali Utara.",
        imageUrl: "/assets/images/project-road-bali.jpg",
        isPlanned: false,
        updatedAt: "2026-11-26",
        updates: [
          {
            id: "upd-bll-1",
            projectId: "bli-bll-2026-019",
            progress: 71,
            notes:
              "Pemasangan gelagar baja rampung; penyesuaian struktur abutment memerlukan evaluasi adendum waktu dan biaya.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-26T15:10:00Z",
          },
        ],
      },
      {
        id: "bli-bdg-2026-014",
        code: "BLI-BDG-2026-014",
        name: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
        category: "Fasilitas Umum",
        region: "Kabupaten Badung",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 24_500_000_000,
        realization: 17_885_000_000,
        progress: 76,
        status: "ongoing",
        contractor: "PT Dewata Nusa Karya",
        startDate: "2026-04-01",
        endDate: "2027-02-28",
        latitude: -8.6913,
        longitude: 115.1682,
        fundingSource: "APBD Provinsi Bali 2026",
        description:
          "Pembangunan jalur pejalan kaki ramah disabilitas, ducting utilitas bawah tanah, serta penerangan jalan hemat energi.",
        imageUrl: "/assets/images/hero-bali-infra.jpg",
        isPlanned: false,
        updatedAt: "2026-11-29",
        updates: [
          {
            id: "upd-bdg-1",
            projectId: "bli-bdg-2026-014",
            progress: 50,
            notes: "Pekerjaan ducting utilitas bawah tanah segmen Seminyak rampung.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-09-10T08:45:00Z",
          },
          {
            id: "upd-bdg-2",
            projectId: "bli-bdg-2026-014",
            progress: 76,
            notes:
              "Pemasangan batu paras dan ubin pemandu disabilitas pada koridor utama mencapai 76% sesuai target.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-29T16:00:00Z",
          },
        ],
      },
      {
        id: "bli-tbn-2026-009",
        code: "BLI-TAB-2026-009",
        name: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
        category: "Air Bersih & Sanitasi",
        region: "Kabupaten Tabanan",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 8_200_000_000,
        realization: 8_036_000_000,
        progress: 100,
        status: "completed",
        contractor: "CV Tirta Buana Bali",
        startDate: "2026-01-10",
        endDate: "2026-10-30",
        latitude: -8.5094,
        longitude: 115.0086,
        fundingSource: "APBD Provinsi Bali 2026",
        description:
          "Pemasangan jaringan distribusi air bersih sepanjang 11,2 km dan reservoir berkapasitas 300 m3 untuk 1.450 sambungan rumah.",
        imageUrl: "/assets/images/project-drainage-bali.jpg",
        isPlanned: false,
        updatedAt: "2026-11-18",
        updates: [
          {
            id: "upd-tbn-1",
            projectId: "bli-tbn-2026-009",
            progress: 100,
            notes:
              "Serah terima pertama (PHO) selesai 100%; aliran air bersih aktif melayani 1.450 sambungan rumah.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-10-28T13:00:00Z",
          },
        ],
      },
      {
        id: "bli-jmb-2026-022",
        code: "BLI-JMB-2026-022",
        name: "Pembangunan Embung & Saluran Irigasi Sekunder Negara",
        category: "Drainase",
        region: "Kabupaten Jembrana",
        agency: "Dinas PUPR Provinsi Bali",
        budgetCeiling: 11_100_000_000,
        realization: 0,
        progress: 0,
        status: "planned",
        contractor: "Dalam Proses Tender",
        startDate: "2027-02-01",
        endDate: "2027-11-30",
        latitude: -8.3568,
        longitude: 114.6336,
        fundingSource: "APBD Provinsi Bali 2027",
        description:
          "Pembangunan embung penampung air baku pertanian dan peningkatan saluran irigasi sekunder guna mendukung ketahanan pangan Bali Barat.",
        imageUrl: "/assets/images/project-drainage-bali.jpg",
        isPlanned: true,
        updatedAt: "2026-11-20",
        updates: [],
      },
    ],
    reports: [
      {
        id: "rep-2026-001",
        projectId: "bli-dps-2026-004",
        projectCode: "BLI-DPS-2026-004",
        projectName: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
        reporterName: "Ni Luh Putu Sari",
        reporterEmail: "warga.demo@sorot.id",
        title: "Galian drainase terbuka tanpa rambu pengaman malam hari",
        description:
          "Pada segmen depan pertokoan Jl. Imam Bonjol KM 3, lubang galian U-ditch sedalam 1,5 meter belum dipasangi lampu peringatan maupun pembatas kokoh sehingga membahayakan pengendara motor saat hujan malam.",
        location: "Jl. Imam Bonjol KM 3, Denpasar Barat",
        category: "Keselamatan Kerja",
        priority: "critical",
        status: "received",
        moderationStatus: "approved",
        photoUrl: "/assets/images/project-drainage-bali.jpg",
        createdAt: "2026-11-30T08:15:00Z",
        updatedAt: "2026-11-30T08:15:00Z",
        histories: [
          {
            id: "hist-001-1",
            reportId: "rep-2026-001",
            previousStatus: null,
            newStatus: "received",
            notes: "Laporan masuk dari warga beserta dokumentasi foto kondisi galian.",
            updatedByName: "Sistem SOROT",
            createdAt: "2026-11-30T08:15:00Z",
          },
        ],
      },
      {
        id: "rep-2026-002",
        projectId: "bli-bll-2026-019",
        projectCode: "BLI-BLL-2026-019",
        projectName: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
        reporterName: "I Gede Arya Wijaya",
        reporterEmail: "gede.arya@email.com",
        title: "Jembatan darurat licin dan belum ada jadwal pembukaan jembatan utama",
        description:
          "Tenggat pengerjaan sudah lewat pertengahan November namun jembatan utama masih ditutup. Papan jembatan darurat sangat licin ketika hujan turun.",
        location: "Desa Sangsit, Kecamatan Sawan, Buleleng",
        category: "Keterlambatan Jadwal",
        priority: "high",
        status: "verified",
        moderationStatus: "approved",
        photoUrl: "/assets/images/project-road-bali.jpg",
        createdAt: "2026-11-27T10:30:00Z",
        updatedAt: "2026-11-28T13:45:00Z",
        histories: [
          {
            id: "hist-002-1",
            reportId: "rep-2026-002",
            previousStatus: null,
            newStatus: "received",
            notes: "Laporan diterima oleh sistem.",
            updatedByName: "Sistem SOROT",
            createdAt: "2026-11-27T10:30:00Z",
          },
          {
            id: "hist-002-2",
            reportId: "rep-2026-002",
            previousStatus: "received",
            newStatus: "verified",
            notes:
              "Laporan telah diverifikasi tim pengawas lapangan; kontraktor diminta menambah plat anti-selip pada jalur darurat.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-28T13:45:00Z",
          },
        ],
      },
      {
        id: "rep-2026-003",
        projectId: "bli-bdg-2026-014",
        projectCode: "BLI-BDG-2026-014",
        projectName: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
        reporterName: "I Made Pratama",
        reporterEmail: "made.pratama@email.com",
        title: "Material batu paras menumpuk menutup akses masuk gang warga",
        description:
          "Tumpukan palet batu paras di depan Gang Melati menghalangi keluar masuk kendaraan warga sejak 3 hari terakhir.",
        location: "Jl. Raya Seminyak, Gang Melati, Badung",
        category: "Akses & Lalu Lintas",
        priority: "medium",
        status: "in_progress",
        moderationStatus: "approved",
        photoUrl: "/assets/images/hero-bali-infra.jpg",
        createdAt: "2026-11-25T07:40:00Z",
        updatedAt: "2026-11-26T15:00:00Z",
        histories: [
          {
            id: "hist-003-1",
            reportId: "rep-2026-003",
            previousStatus: null,
            newStatus: "received",
            notes: "Laporan diterima dari warga sekitar koridor Seminyak.",
            updatedByName: "Sistem SOROT",
            createdAt: "2026-11-25T07:40:00Z",
          },
          {
            id: "hist-003-2",
            reportId: "rep-2026-003",
            previousStatus: "received",
            newStatus: "verified",
            notes: "Terverifikasi melalui kunjungan pengawas lapangan.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-25T16:10:00Z",
          },
          {
            id: "hist-003-3",
            reportId: "rep-2026-003",
            previousStatus: "verified",
            newStatus: "in_progress",
            notes:
              "Tim kontraktor PT Dewata Nusa Karya sedang memindahkan material ke area staging utama.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-26T15:00:00Z",
          },
        ],
      },
      {
        id: "rep-2026-004",
        projectId: "bli-bgl-2026-011",
        projectCode: "BLI-BGL-2026-011",
        projectName: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
        reporterName: "Ni Ketut Suciati",
        reporterEmail: "ketut.suci@email.com",
        title: "Saluran samping jalan tersumbat material tanah galian",
        description:
          "Sisa tanah galian tebing menutup parit samping jalan di dekat tikungan Penelokan sehingga air meluap ke badan jalan aspal.",
        location: "Koridor Penelokan KM 2, Kintamani, Bangli",
        category: "Kualitas Pekerjaan",
        priority: "high",
        status: "received",
        moderationStatus: "approved",
        photoUrl: "/assets/images/project-road-bali.jpg",
        createdAt: "2026-11-29T12:15:00Z",
        updatedAt: "2026-11-29T12:15:00Z",
        histories: [
          {
            id: "hist-004-1",
            reportId: "rep-2026-004",
            previousStatus: null,
            newStatus: "received",
            notes: "Laporan baru masuk dari masyarakat Kintamani.",
            updatedByName: "Sistem SOROT",
            createdAt: "2026-11-29T12:15:00Z",
          },
        ],
      },
      {
        id: "rep-2026-005",
        projectId: "bli-tbn-2026-009",
        projectCode: "BLI-TAB-2026-009",
        projectName: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
        reporterName: "I Nyoman Darmawan",
        reporterEmail: "nyoman.darma@email.com",
        title: "Kebocoran sambungan pipa distribusi di Banjar Megati",
        description:
          "Terdapat rembesan air pada sambungan pipa baru di persimpangan Banjar Megati setelah uji alir pertama.",
        location: "Banjar Megati, Selemadeg, Tabanan",
        category: "Kualitas Pekerjaan",
        priority: "medium",
        status: "resolved",
        moderationStatus: "approved",
        photoUrl: "/assets/images/project-drainage-bali.jpg",
        createdAt: "2026-11-02T09:00:00Z",
        updatedAt: "2026-11-05T14:30:00Z",
        histories: [
          {
            id: "hist-005-1",
            reportId: "rep-2026-005",
            previousStatus: null,
            newStatus: "received",
            notes: "Laporan masuk dari warga Banjar Megati.",
            updatedByName: "Sistem SOROT",
            createdAt: "2026-11-02T09:00:00Z",
          },
          {
            id: "hist-005-2",
            reportId: "rep-2026-005",
            previousStatus: "received",
            newStatus: "in_progress",
            notes: "Tim teknis CV Tirta Buana Bali dikirim ke lokasi untuk penggantian seal clamp.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-03T10:15:00Z",
          },
          {
            id: "hist-005-3",
            reportId: "rep-2026-005",
            previousStatus: "in_progress",
            newStatus: "resolved",
            notes: "Sambungan pipa telah diperbaiki dan uji tekanan lulus tanpa kebocoran.",
            updatedByName: "Ir. I Wayan Sudarma, M.T.",
            createdAt: "2026-11-05T14:30:00Z",
          },
        ],
      },
    ],
    feedbacks: [
      {
        id: "fb-001",
        projectId: "bli-bdg-2026-014",
        projectName: "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
        citizenName: "Ni Komang Dewi",
        content:
          "Penataan trotoar dengan batu paras sudah sangat rapi. Mohon dipastikan ramp kursi roda di setiap persimpangan tidak terhalang tiang.",
        response:
          "Terima kasih atas masukannya. Seluruh titik ramp disabilitas masuk dalam daftar pemeriksaan akhir bersama konsultan pengawas.",
        respondedByName: "Ir. I Wayan Sudarma, M.T.",
        createdAt: "2026-11-22T09:20:00Z",
        updatedAt: "2026-11-23T11:05:00Z",
      },
      {
        id: "fb-002",
        projectId: "bli-dps-2026-004",
        projectName: "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
        citizenName: "I Putu Mahendra",
        content:
          "Kapan target penyelesaian segmen timur dekat simpang Teuku Umar? Kami berharap selesai sebelum puncak musim hujan Januari.",
        response: null,
        respondedByName: null,
        createdAt: "2026-11-29T16:40:00Z",
        updatedAt: "2026-11-29T16:40:00Z",
      },
    ],
  };
}

function notifyStoreChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(GOVERNMENT_DEMO_EVENT));
  }
}

export function getGovernmentDemoStore(): GovernmentDemoStore {
  if (typeof window === "undefined") {
    return createInitialDemoStore();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDemoStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as GovernmentDemoStore;
  } catch {
    return createInitialDemoStore();
  }
}

function saveGovernmentDemoStore(store: GovernmentDemoStore): GovernmentDemoStore {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    notifyStoreChanged();
  }
  return store;
}

export function resetGovernmentDemoData(): GovernmentDemoStore {
  const fresh = createInitialDemoStore();
  return saveGovernmentDemoStore(fresh);
}

export function getGovernmentProjectById(id: string): GovernmentProject | undefined {
  return getGovernmentDemoStore().projects.find((project) => project.id === id);
}

export function createGovernmentProject(values: ProjectFormValues): GovernmentProject {
  const store = getGovernmentDemoStore();
  const slugId =
    values.code
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `proj-${Date.now()}`;

  const uniqueId = store.projects.some((p) => p.id === slugId)
    ? `${slugId}-${Date.now().toString().slice(-4)}`
    : slugId;

  const imageByCategory: Record<string, string> = {
    Drainase: "/assets/images/project-drainage-bali.jpg",
    "Air Bersih & Sanitasi": "/assets/images/project-drainage-bali.jpg",
    "Jalan & Jembatan": "/assets/images/project-road-bali.jpg",
    "Pendidikan & Kesehatan": "/assets/images/project-facility-bali.jpg",
  };

  const newProject: GovernmentProject = {
    id: uniqueId,
    code: values.code.toUpperCase(),
    name: values.name,
    category: values.category,
    region: values.region,
    agency: store.agency.name,
    budgetCeiling: values.budgetCeiling,
    realization: 0,
    progress: values.status === "completed" ? 100 : 0,
    status: values.isPlanned ? "planned" : values.status,
    contractor: values.contractor,
    startDate: values.startDate,
    endDate: values.endDate,
    latitude: values.latitude,
    longitude: values.longitude,
    fundingSource: values.fundingSource,
    description: values.description,
    imageUrl: imageByCategory[values.category] ?? "/assets/images/hero-bali-infra.jpg",
    isPlanned: values.isPlanned,
    updatedAt: new Date().toISOString().slice(0, 10),
    updates: [],
  };

  store.projects = [newProject, ...store.projects];
  saveGovernmentDemoStore(store);
  return newProject;
}

export function updateGovernmentProject(
  id: string,
  values: ProjectFormValues
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;

  const existing = store.projects[index];
  const updated: GovernmentProject = {
    ...existing,
    code: values.code.toUpperCase(),
    name: values.name,
    category: values.category,
    region: values.region,
    description: values.description,
    contractor: values.contractor,
    fundingSource: values.fundingSource,
    budgetCeiling: values.budgetCeiling,
    startDate: values.startDate,
    endDate: values.endDate,
    latitude: values.latitude,
    longitude: values.longitude,
    status: values.isPlanned ? "planned" : values.status,
    isPlanned: values.isPlanned,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  store.projects[index] = updated;
  saveGovernmentDemoStore(store);
  return updated;
}

export function updateGovernmentProjectProgress(
  id: string,
  values: ProjectProgressValues
): { project: GovernmentProject | null; error?: string } {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) {
    return { project: null, error: "Proyek tidak ditemukan." };
  }

  const existing = store.projects[index];
  if (values.progress < existing.progress) {
    return {
      project: null,
      error: `Progres fisik tidak boleh diturunkan dari nilai saat ini (${existing.progress}%).`,
    };
  }

  const newUpdate = {
    id: `upd-${Date.now()}`,
    projectId: existing.id,
    progress: values.progress,
    notes: values.notes,
    evidenceCaption: values.evidenceCaption || undefined,
    updatedByName: store.agency.officerName,
    createdAt: new Date().toISOString(),
  };

  const nextStatus =
    values.progress >= 100
      ? "completed"
      : existing.status === "planned" && values.progress > 0
        ? "ongoing"
        : existing.status;

  const updated: GovernmentProject = {
    ...existing,
    progress: values.progress,
    status: nextStatus,
    isPlanned: nextStatus === "planned",
    updatedAt: new Date().toISOString().slice(0, 10),
    updates: [newUpdate, ...existing.updates],
  };

  store.projects[index] = updated;
  saveGovernmentDemoStore(store);
  return { project: updated };
}

export function updateGovernmentProjectBudget(
  id: string,
  values: ProjectBudgetValues
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;

  const existing = store.projects[index];
  const updated: GovernmentProject = {
    ...existing,
    budgetCeiling: values.budgetCeiling,
    realization: values.realization,
    updatedAt: new Date().toISOString().slice(0, 10),
    updates: [
      {
        id: `upd-budget-${Date.now()}`,
        projectId: existing.id,
        progress: existing.progress,
        notes: `[Pembaruan Anggaran] ${values.notes}`,
        updatedByName: store.agency.officerName,
        createdAt: new Date().toISOString(),
      },
      ...existing.updates,
    ],
  };

  store.projects[index] = updated;
  saveGovernmentDemoStore(store);
  return updated;
}

export function getGovernmentReportById(id: string): GovernmentReport | undefined {
  return getGovernmentDemoStore().reports.find((report) => report.id === id);
}

export function updateGovernmentReportStatus(
  id: string,
  values: ReportActionValues
): GovernmentReport | null {
  const store = getGovernmentDemoStore();
  const index = store.reports.findIndex((report) => report.id === id);
  if (index === -1) return null;

  const existing = store.reports[index];
  const now = new Date().toISOString();

  const updated: GovernmentReport = {
    ...existing,
    status: values.status,
    priority: values.priority,
    updatedAt: now,
    histories: [
      ...existing.histories,
      {
        id: `hist-${Date.now()}`,
        reportId: existing.id,
        previousStatus: existing.status,
        newStatus: values.status,
        notes: values.notes,
        updatedByName: store.agency.officerName,
        createdAt: now,
      },
    ],
  };

  store.reports[index] = updated;
  saveGovernmentDemoStore(store);
  return updated;
}

export function replyToGovernmentFeedback(id: string, response: string) {
  const store = getGovernmentDemoStore();
  const index = store.feedbacks.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const now = new Date().toISOString();
  store.feedbacks[index] = {
    ...store.feedbacks[index],
    response: response.trim(),
    respondedByName: store.agency.officerName,
    updatedAt: now,
  };

  saveGovernmentDemoStore(store);
  return store.feedbacks[index];
}
