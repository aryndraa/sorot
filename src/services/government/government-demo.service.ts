import type {
  GovernmentDemoStore,
  GovernmentProject,
  GovernmentProjectBudgetData,
  GovernmentProjectDocument,
  GovernmentReport,
} from "@/services/government/government-demo.types";
import type {
  BudgetExpenditureValues,
  ProjectBudgetValues,
  ProjectFormValues,
  ProjectProgressValues,
} from "@/lib/validations/project.schema";
import type { ReportActionValues } from "@/lib/validations/report.schema";
import type { ReportPriority } from "@/lib/constants/report-status";
import type {
  BudgetAllocationCategory,
  BudgetDocumentItem,
  TimelineDocument,
  TimelinePhoto,
} from "@/types/project.types";

const STORAGE_KEY = "sorot_government_demo_store_v2";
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

function buildDefaultBudgetData(
  projectId: string,
  projectName: string,
  contractor: string,
  budgetCeiling: number,
  realization: number,
  startDate: string,
  updatedAt: string
): GovernmentProjectBudgetData {
  const weights = [
    { id: "cat-main", name: "Pekerjaan Konstruksi & Material Utama", share: 0.48 },
    { id: "cat-labor", name: "Tenaga Kerja & Pelaksanaan Lapangan", share: 0.22 },
    { id: "cat-equip", name: "Peralatan & Operasional", share: 0.16 },
    { id: "cat-support", name: "Infrastruktur Pendukung & Utilitas", share: 0.09 },
    { id: "cat-admin", name: "Pengawasan Teknis & Administrasi", share: 0.05 },
  ];

  let allocatedAcc = 0;
  let realizedAcc = 0;

  const categories: BudgetAllocationCategory[] = weights.map((item, index) => {
    const isLast = index === weights.length - 1;
    const allocated = isLast
      ? budgetCeiling - allocatedAcc
      : Math.round(budgetCeiling * item.share);
    const realized = isLast
      ? realization - realizedAcc
      : Math.round(realization * item.share);

    allocatedAcc += allocated;
    realizedAcc += realized;

    return {
      id: item.id,
      name: item.name,
      allocated,
      realized,
    };
  });

  const expenditures =
    realization > 0
      ? [
          {
            id: `${projectId}-exp-1`,
            title: "Pencairan Uang Muka & Mobilisasi Pekerjaan",
            date: startDate,
            amount: Math.round(realization * 0.35),
            categoryId: "cat-main",
            categoryName: "Pekerjaan Konstruksi & Material Utama",
            description: `Pencairan uang muka kontrak dan pengadaan material awal untuk ${projectName}.`,
            vendor: contractor,
            documentTitle: "SP2D & Ringkasan Pencairan Tahap I",
            documentType: "Laporan Realisasi",
          },
          {
            id: `${projectId}-exp-2`,
            title: "Pembayaran Termin Lapangan Terkini",
            date: updatedAt,
            amount: realization - Math.round(realization * 0.35),
            categoryId: "cat-labor",
            categoryName: "Tenaga Kerja & Pelaksanaan Lapangan",
            description:
              "Pembayaran termin pelaksanaan konstruksi sesuai Berita Acara Pemeriksaan Pekerjaan (BAPP).",
            vendor: contractor,
            documentTitle: "BAPP & Laporan Realisasi Termin",
            documentType: "BAPP",
          },
        ]
      : [];

  const documents: BudgetDocumentItem[] = [
    {
      id: `${projectId}-bdoc-1`,
      title: `Dokumen Pelaksanaan Anggaran (DPA) ${projectName}`,
      docType: "DPA",
      format: "PDF",
      sizeLabel: "1,8 MB",
      publishedAt: startDate,
      summary: "Dokumen pengesahan pagu anggaran proyek berdasarkan DPA APBD Provinsi Bali.",
    },
    {
      id: `${projectId}-bdoc-2`,
      title: "Laporan Realisasi Serapan Anggaran Triwulanan",
      docType: "Laporan Realisasi",
      format: "PDF",
      sizeLabel: "940 KB",
      publishedAt: updatedAt,
      summary: "Rekapitulasi realisasi termin dan perbandingan serapan terhadap pagu kontrak.",
    },
  ];

  return {
    categories,
    expenditures,
    documents,
    revisions: [],
  };
}

function createInitialDemoStore(): GovernmentDemoStore {
  const agencyName = "Dinas PUPR Provinsi Bali";
  const officerName = "Ir. I Wayan Sudarma, M.T.";

  return {
    agency: {
      name: agencyName,
      shortName: "Dinas PUPR Bali",
      email: "instansi.demo@sorot.id",
      status: "verified",
      officerName,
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
        agency: agencyName,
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
        scopeOfWork: [
          "Pembongkaran box culvert lama dan pembersihan sedimentasi sepanjang 2,4 km",
          "Pemasangan precast U-ditch bertulang kapasitas debit puncak musim hujan",
          "Pembuatan 18 bak kontrol dan grill penyaring sampah pada titik rawan genangan",
          "Pengembalian konstruksi trotoar dan bahu jalan pasca pemasangan saluran",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
          { role: "Kontraktor Pelaksana", name: "PT Bali Karya Infrastruktur" },
          { role: "Konsultan Pengawas", name: "PT Cipta Engineering Bali" },
        ],
        contract: {
          contractNumber: "600.2/KTR-PUPR/DPS/2026/004",
          procurementMethod: "Tender Terbuka (LPSE Provinsi Bali)",
          contractValue: 12_400_000_000,
          startDate: "2026-03-01",
          endDate: "2027-01-31",
        },
        locationDetail: {
          addressOrArea: "Jl. Imam Bonjol KM 1,5 s.d. Simpang Teuku Umar, Denpasar Barat",
          administrativeArea: "Kota Denpasar",
          corridorOrSegment: "Segmen Utara — Selatan (2,4 km)",
        },
        supportingDocuments: [
          {
            id: "doc-dps-1",
            title: "Proposal Teknis & Kerangka Acuan Kerja (KAK) Drainase Imam Bonjol",
            docType: "Proposal Proyek",
            fileName: "proposal-kak-drainase-imam-bonjol-2026.pdf",
            fileSizeLabel: "2,4 MB",
            publishedAt: "2026-02-18",
            summary: "Dokumen usulan teknis penanganan titik banjir koridor Jl. Imam Bonjol.",
          },
          {
            id: "doc-dps-2",
            title: "Ringkasan Kontrak Kerja & Jadwal Kurva-S",
            docType: "Dokumen Kontrak",
            fileName: "ringkasan-kontrak-bli-dps-2026-004.pdf",
            fileSizeLabel: "1,3 MB",
            publishedAt: "2026-03-01",
            summary: "Ringkasan nilai kontrak, jadwal pelaksanaan, dan spesifikasi mutu beton.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-dps-2026-004",
          "Perbaikan Drainase & Saluran Pengendali Banjir Jl. Imam Bonjol",
          "PT Bali Karya Infrastruktur",
          12_400_000_000,
          8_556_000_000,
          "2026-03-01",
          "2026-11-28"
        ),
        updates: [
          {
            id: "upd-dps-2",
            projectId: "bli-dps-2026-004",
            title: "Pemasangan U-Ditch Segmen Barat & Evaluasi Relokasi Utilitas",
            stageLabel: "Pelaksanaan",
            progress: 42,
            notes:
              "Pemasangan U-ditch segmen barat selesai 1,1 km; segmen timur mengalami keterlambatan karena relokasi jaringan kabel utilitas.",
            evidenceCaption: "Pemasangan precast U-ditch segmen barat",
            photos: [
              {
                id: "ph-dps-2",
                url: "/assets/images/project-drainage-bali.jpg",
                caption: "Pemasangan precast U-ditch segmen barat Jl. Imam Bonjol",
                date: "28 Nov 2026",
                phaseLabel: "Progres 42%",
              },
            ],
            documents: [
              {
                id: "tdoc-dps-2",
                title: "Laporan Mingguan Progres Fisik Minggu ke-38",
                fileType: "PDF",
                sizeLabel: "1,1 MB",
              },
            ],
            updatedByName: officerName,
            createdAt: "2026-11-28T14:20:00Z",
          },
          {
            id: "upd-dps-1",
            projectId: "bli-dps-2026-004",
            title: "Pembersihan Sedimentasi & Galian Awal Segmen Utara",
            stageLabel: "Pelaksanaan",
            progress: 24,
            notes:
              "Pembersihan sedimentasi awal dan pembongkaran box culvert lama pada segmen utara selesai.",
            evidenceCaption: "Dokumentasi galian segmen utara Jl. Imam Bonjol",
            photos: [
              {
                id: "ph-dps-1",
                url: "/assets/images/project-drainage-bali.jpg",
                caption: "Kondisi galian segmen utara pasca pembongkaran box culvert lama",
                date: "14 Jul 2026",
                phaseLabel: "Progres 24%",
              },
            ],
            documents: [],
            updatedByName: officerName,
            createdAt: "2026-07-14T09:15:00Z",
          },
        ],
      },
      {
        id: "bli-bgl-2026-011",
        code: "BLI-BGL-2026-011",
        name: "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
        category: "Jalan & Jembatan",
        region: "Kabupaten Bangli",
        agency: agencyName,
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
        scopeOfWork: [
          "Pelebaran bahu jalan dan perkerasan agregat kelas A sepanjang 4,1 km",
          "Penguatan dinding penahan tanah (bronjong & pasangan batu) pada 6 titik lereng rawan longsor",
          "Pelapisan ulang aspal hotmix AC-WC dan pengecatan marka jalan reflektif",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
          { role: "Kontraktor Pelaksana", name: "PT Surya Mandiri Konstruksi" },
          { role: "Konsultan Pengawas", name: "CV Nusa Teknik Konsultan" },
        ],
        contract: {
          contractNumber: "620/KTR-PUPR/BGL/2026/011",
          procurementMethod: "Tender Terbuka (LPSE Provinsi Bali)",
          contractValue: 18_750_000_000,
          startDate: "2026-02-15",
          endDate: "2027-01-15",
        },
        locationDetail: {
          addressOrArea: "Ruas Jalan Raya Kintamani — Penelokan",
          administrativeArea: "Kabupaten Bangli",
          corridorOrSegment: "STA 0+000 s.d. STA 4+100",
        },
        supportingDocuments: [
          {
            id: "doc-bgl-1",
            title: "Proposal Peningkatan Jalan & Kajian Geoteknik Lereng Kintamani",
            docType: "Proposal Proyek",
            fileName: "proposal-kajian-jalan-kintamani-2026.pdf",
            fileSizeLabel: "3,1 MB",
            publishedAt: "2026-02-01",
            summary: "Dokumen usulan DAK Fisik dan kajian stabilitas lereng jalur wisata Penelokan.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-bgl-2026-011",
          "Peningkatan Ruas Jalan Penghubung Kintamani — Penelokan",
          "PT Surya Mandiri Konstruksi",
          18_750_000_000,
          11_625_000_000,
          "2026-02-15",
          "2026-11-27"
        ),
        updates: [
          {
            id: "upd-bgl-2",
            projectId: "bli-bgl-2026-011",
            title: "Penguatan Dinding Penahan Tanah & Persiapan Hotmix",
            stageLabel: "Pelaksanaan",
            progress: 55,
            notes:
              "Penguatan dinding penahan tanah selesai 2,3 km; pengaspalan hotmix lanjutan terkendala curah hujan tinggi.",
            photos: [
              {
                id: "ph-bgl-2",
                url: "/assets/images/project-road-bali.jpg",
                caption: "Pekerjaan pemadatan bahu jalan dan penahan lereng STA 2+300",
                date: "27 Nov 2026",
                phaseLabel: "Progres 55%",
              },
            ],
            documents: [],
            updatedByName: officerName,
            createdAt: "2026-11-27T11:30:00Z",
          },
          {
            id: "upd-bgl-1",
            projectId: "bli-bgl-2026-011",
            title: "Pelebaran Bahu Jalan Tahap Pertama",
            stageLabel: "Pelaksanaan",
            progress: 35,
            notes:
              "Pelebaran bahu jalan sepanjang 2,0 km dan pemasangan bronjong tebing selesai.",
            photos: [],
            documents: [],
            updatedByName: officerName,
            createdAt: "2026-08-19T10:00:00Z",
          },
        ],
      },
      {
        id: "bli-bll-2026-019",
        code: "BLI-BLL-2026-019",
        name: "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
        category: "Jalan & Jembatan",
        region: "Kabupaten Buleleng",
        agency: agencyName,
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
        scopeOfWork: [
          "Penguatan fondasi dan abutment jembatan pada sisi barat dan timur sungai",
          "Pemasangan struktur gelagar baja komposit bentang 32 meter",
          "Pengecoran lantai jembatan, oprit, serta pemasangan pagar pengaman",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
          { role: "Kontraktor Pelaksana", name: "CV Singaraja Bangun Persada" },
        ],
        contract: {
          contractNumber: "630/KTR-PUPR/BLL/2026/019",
          procurementMethod: "Tender Cepat",
          contractValue: 9_800_000_000,
          startDate: "2026-01-20",
          endDate: "2026-11-15",
        },
        locationDetail: {
          addressOrArea: "Desa Sangsit, Kecamatan Sawan",
          administrativeArea: "Kabupaten Buleleng",
          corridorOrSegment: "Jembatan Sungai Sangsit (Bentang 32 m)",
        },
        supportingDocuments: [
          {
            id: "doc-bll-1",
            title: "Proposal Rehabilitasi Struktur Jembatan Sangsit",
            docType: "Proposal Proyek",
            fileName: "proposal-jembatan-sangsit-2026.pdf",
            fileSizeLabel: "1,9 MB",
            publishedAt: "2026-01-10",
            summary: "Usulan penggantian gelagar dan kajian beban lalu lintas logistik Bali Utara.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-bll-2026-019",
          "Rehabilitasi Jembatan Penghubung Desa Sangsit — Sawan",
          "CV Singaraja Bangun Persada",
          9_800_000_000,
          10_150_000_000,
          "2026-01-20",
          "2026-11-26"
        ),
        updates: [
          {
            id: "upd-bll-1",
            projectId: "bli-bll-2026-019",
            title: "Pemasangan Gelagar Baja & Evaluasi Struktur Abutment",
            stageLabel: "Pelaksanaan",
            progress: 71,
            notes:
              "Pemasangan gelagar baja rampung; penyesuaian struktur abutment memerlukan evaluasi adendum waktu dan biaya.",
            photos: [
              {
                id: "ph-bll-1",
                url: "/assets/images/project-road-bali.jpg",
                caption: "Struktur gelagar baja terpasang di jembatan Sangsit",
                date: "26 Nov 2026",
                phaseLabel: "Progres 71%",
              },
            ],
            documents: [],
            updatedByName: officerName,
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
        agency: agencyName,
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
        scopeOfWork: [
          "Pembangunan ducting utilitas terpadu bawah tanah sepanjang 3,2 km",
          "Pemasangan perkerasan batu paras dan ubin pemandu disabilitas",
          "Pemasangan 110 titik lampu PJU LED pintar dan penataan lanskap koridor",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
          { role: "Kontraktor Pelaksana", name: "PT Dewata Nusa Karya" },
        ],
        contract: {
          contractNumber: "640/KTR-PUPR/BDG/2026/014",
          procurementMethod: "Tender Terbuka (LPSE Provinsi Bali)",
          contractValue: 24_500_000_000,
          startDate: "2026-04-01",
          endDate: "2027-02-28",
        },
        locationDetail: {
          addressOrArea: "Jl. Raya Seminyak — Jl. Legian, Kuta",
          administrativeArea: "Kabupaten Badung",
          corridorOrSegment: "Koridor Pariwisata Seminyak — Kuta (3,2 km)",
        },
        supportingDocuments: [
          {
            id: "doc-bdg-1",
            title: "Proposal Penataan Koridor Pedestrian & Utilitas Seminyak",
            docType: "Proposal Proyek",
            fileName: "proposal-pedestrian-seminyak-2026.pdf",
            fileSizeLabel: "4,2 MB",
            publishedAt: "2026-03-15",
            summary: "Dokumen perencanaan arsitektur koridor ramah pejalan kaki dan penataan kabel.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-bdg-2026-014",
          "Penataan Pedestrian & Utilitas Terpadu Koridor Seminyak — Kuta",
          "PT Dewata Nusa Karya",
          24_500_000_000,
          17_885_000_000,
          "2026-04-01",
          "2026-11-29"
        ),
        updates: [
          {
            id: "upd-bdg-2",
            projectId: "bli-bdg-2026-014",
            title: "Pemasangan Batu Paras & Ubin Pemandu Disabilitas",
            stageLabel: "Pelaksanaan",
            progress: 76,
            notes:
              "Pemasangan batu paras dan ubin pemandu disabilitas pada koridor utama mencapai 76% sesuai target.",
            photos: [
              {
                id: "ph-bdg-2",
                url: "/assets/images/hero-bali-infra.jpg",
                caption: "Finishing trotoar batu paras dan jalur pemandu disabilitas",
                date: "29 Nov 2026",
                phaseLabel: "Progres 76%",
              },
            ],
            documents: [],
            updatedByName: officerName,
            createdAt: "2026-11-29T16:00:00Z",
          },
          {
            id: "upd-bdg-1",
            projectId: "bli-bdg-2026-014",
            title: "Penyelesaian Ducting Utilitas Bawah Tanah",
            stageLabel: "Pelaksanaan",
            progress: 50,
            notes: "Pekerjaan ducting utilitas bawah tanah segmen Seminyak rampung.",
            photos: [],
            documents: [],
            updatedByName: officerName,
            createdAt: "2026-09-10T08:45:00Z",
          },
        ],
      },
      {
        id: "bli-tbn-2026-009",
        code: "BLI-TAB-2026-009",
        name: "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
        category: "Air Bersih & Sanitasi",
        region: "Kabupaten Tabanan",
        agency: agencyName,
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
        scopeOfWork: [
          "Pembangunan reservoir beton bertulang kapasitas 300 m3",
          "Pemasangan jaringan pipa distribusi HDPE sepanjang 11,2 km",
          "Uji tekanan hidrostatis dan aktivasi 1.450 sambungan rumah warga",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
          { role: "Kontraktor Pelaksana", name: "CV Tirta Buana Bali" },
        ],
        contract: {
          contractNumber: "690/KTR-PUPR/TAB/2026/009",
          procurementMethod: "Tender Terbuka (LPSE Provinsi Bali)",
          contractValue: 8_200_000_000,
          startDate: "2026-01-10",
          endDate: "2026-10-30",
        },
        locationDetail: {
          addressOrArea: "Kecamatan Selemadeg",
          administrativeArea: "Kabupaten Tabanan",
          corridorOrSegment: "6 Desa Layanan SPAM Selemadeg",
        },
        supportingDocuments: [
          {
            id: "doc-tbn-1",
            title: "Proposal & DED Jaringan SPAM Selemadeg",
            docType: "Proposal Proyek",
            fileName: "proposal-ded-spam-selemadeg-2026.pdf",
            fileSizeLabel: "2,2 MB",
            publishedAt: "2026-01-05",
            summary: "Dokumen perencanaan jaringan distribusi air bersih pedesaan Selemadeg.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-tbn-2026-009",
          "Pembangunan Jaringan Perpipaan SPAM Pedesaan Kecamatan Selemadeg",
          "CV Tirta Buana Bali",
          8_200_000_000,
          8_036_000_000,
          "2026-01-10",
          "2026-11-18"
        ),
        updates: [
          {
            id: "upd-tbn-1",
            projectId: "bli-tbn-2026-009",
            title: "Serah Terima Pertama (PHO) & Aktivasi Layanan 100%",
            stageLabel: "Penyelesaian",
            progress: 100,
            notes:
              "Serah terima pertama (PHO) selesai 100%; aliran air bersih aktif melayani 1.450 sambungan rumah.",
            photos: [
              {
                id: "ph-tbn-1",
                url: "/assets/images/project-drainage-bali.jpg",
                caption: "Reservoir utama SPAM Selemadeg selesai 100%",
                date: "28 Okt 2026",
                phaseLabel: "Selesai 100%",
              },
            ],
            documents: [
              {
                id: "tdoc-tbn-1",
                title: "Berita Acara Serah Terima Pertama (PHO)",
                fileType: "PDF",
                sizeLabel: "820 KB",
              },
            ],
            updatedByName: officerName,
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
        agency: agencyName,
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
        scopeOfWork: [
          "Konstruksi kolam embung tampungan 45.000 m3 beserta pintu pengatur debit",
          "Rehabilitasi saluran irigasi sekunder sepanjang 3,8 km",
        ],
        stakeholders: [
          { role: "Instansi Penanggung Jawab", name: agencyName },
          { role: "Pejabat Pembuat Komitmen (PPK)", name: officerName },
        ],
        contract: {
          procurementMethod: "Persiapan Tender LPSE 2027",
          contractValue: 11_100_000_000,
          startDate: "2027-02-01",
          endDate: "2027-11-30",
        },
        locationDetail: {
          addressOrArea: "Kecamatan Negara",
          administrativeArea: "Kabupaten Jembrana",
          corridorOrSegment: "Subak Pangkung & Sekitarnya",
        },
        supportingDocuments: [
          {
            id: "doc-jmb-1",
            title: "Proposal Studi Kelayakan Embung Irigasi Negara",
            docType: "Proposal Proyek",
            fileName: "proposal-fs-embung-negara-2027.pdf",
            fileSizeLabel: "2,9 MB",
            publishedAt: "2026-11-15",
            summary: "Kajian kebutuhan air baku pertanian dan manfaat layanan irigasi Bali Barat.",
          },
        ],
        budgetData: buildDefaultBudgetData(
          "bli-jmb-2026-022",
          "Pembangunan Embung & Saluran Irigasi Sekunder Negara",
          "Dalam Proses Tender",
          11_100_000_000,
          0,
          "2027-02-01",
          "2026-11-20"
        ),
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
            updatedByName: officerName,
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
            updatedByName: officerName,
            createdAt: "2026-11-25T16:10:00Z",
          },
          {
            id: "hist-003-3",
            reportId: "rep-2026-003",
            previousStatus: "verified",
            newStatus: "in_progress",
            notes:
              "Tim kontraktor PT Dewata Nusa Karya sedang memindahkan material ke area staging utama.",
            updatedByName: officerName,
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
            updatedByName: officerName,
            createdAt: "2026-11-03T10:15:00Z",
          },
          {
            id: "hist-005-3",
            reportId: "rep-2026-005",
            previousStatus: "in_progress",
            newStatus: "resolved",
            notes: "Sambungan pipa telah diperbaiki dan uji tekanan lulus tanpa kebocoran.",
            updatedByName: officerName,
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
        respondedByName: officerName,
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

function parseScopeLines(text?: string): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function createGovernmentProject(
  values: ProjectFormValues,
  extras?: {
    imageUrl?: string;
    supportingDocuments?: GovernmentProjectDocument[];
  }
): GovernmentProject {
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

  const todayIso = new Date().toISOString().slice(0, 10);
  const stakeholders = [
    { role: "Instansi Penanggung Jawab", name: store.agency.name },
    { role: "Pejabat Pembuat Komitmen (PPK)", name: store.agency.officerName },
    { role: "Kontraktor Pelaksana", name: values.contractor },
    ...(values.supervisorConsultant?.trim()
      ? [{ role: "Konsultan Pengawas", name: values.supervisorConsultant.trim() }]
      : []),
  ];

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
    imageUrl:
      extras?.imageUrl ||
      imageByCategory[values.category] ||
      "/assets/images/hero-bali-infra.jpg",
    isPlanned: values.isPlanned,
    updatedAt: todayIso,
    scopeOfWork: parseScopeLines(values.scopeOfWorkText),
    stakeholders,
    contract: {
      contractNumber: values.contractNumber?.trim() || undefined,
      procurementMethod: values.procurementMethod?.trim() || undefined,
      contractValue: values.budgetCeiling,
      startDate: values.startDate,
      endDate: values.endDate,
    },
    locationDetail: {
      addressOrArea: values.addressOrArea?.trim() || undefined,
      administrativeArea: values.region,
      corridorOrSegment: values.corridorOrSegment?.trim() || undefined,
    },
    supportingDocuments: extras?.supportingDocuments ?? [],
    budgetData: buildDefaultBudgetData(
      uniqueId,
      values.name,
      values.contractor,
      values.budgetCeiling,
      0,
      values.startDate,
      todayIso
    ),
    updates: [],
  };

  store.projects = [newProject, ...store.projects];
  saveGovernmentDemoStore(store);
  return newProject;
}

export function updateGovernmentProject(
  id: string,
  values: ProjectFormValues,
  extras?: {
    imageUrl?: string;
    supportingDocuments?: GovernmentProjectDocument[];
  }
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;

  const existing = store.projects[index];
  const stakeholders = [
    { role: "Instansi Penanggung Jawab", name: store.agency.name },
    { role: "Pejabat Pembuat Komitmen (PPK)", name: store.agency.officerName },
    { role: "Kontraktor Pelaksana", name: values.contractor },
    ...(values.supervisorConsultant?.trim()
      ? [{ role: "Konsultan Pengawas", name: values.supervisorConsultant.trim() }]
      : []),
  ];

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
    imageUrl: extras?.imageUrl ?? existing.imageUrl,
    status: values.isPlanned ? "planned" : values.status,
    isPlanned: values.isPlanned,
    updatedAt: new Date().toISOString().slice(0, 10),
    scopeOfWork: parseScopeLines(values.scopeOfWorkText),
    stakeholders,
    contract: {
      contractNumber: values.contractNumber?.trim() || undefined,
      procurementMethod: values.procurementMethod?.trim() || undefined,
      contractValue: values.budgetCeiling,
      startDate: values.startDate,
      endDate: values.endDate,
    },
    locationDetail: {
      addressOrArea: values.addressOrArea?.trim() || undefined,
      administrativeArea: values.region,
      corridorOrSegment: values.corridorOrSegment?.trim() || undefined,
    },
    supportingDocuments: extras?.supportingDocuments ?? existing.supportingDocuments,
  };

  store.projects[index] = updated;
  saveGovernmentDemoStore(store);
  return updated;
}

export function addGovernmentProjectDocument(
  projectId: string,
  document: Omit<GovernmentProjectDocument, "id" | "publishedAt">
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  const nextDoc: GovernmentProjectDocument = {
    ...document,
    id: `pdoc-${Date.now()}`,
    publishedAt: new Date().toISOString().slice(0, 10),
  };

  store.projects[index] = {
    ...existing,
    supportingDocuments: [nextDoc, ...existing.supportingDocuments],
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function removeGovernmentProjectDocument(
  projectId: string,
  documentId: string
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  store.projects[index] = {
    ...existing,
    supportingDocuments: existing.supportingDocuments.filter((doc) => doc.id !== documentId),
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function updateGovernmentProjectProgress(
  id: string,
  values: ProjectProgressValues,
  extras?: {
    photos?: TimelinePhoto[];
    documents?: TimelineDocument[];
  }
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
    title: values.title,
    stageLabel: values.stageLabel,
    progress: values.progress,
    notes: values.notes,
    evidenceCaption: values.evidenceCaption || undefined,
    photos: extras?.photos ?? [],
    documents: extras?.documents ?? [],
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
  values: ProjectBudgetValues,
  updatedCategories?: BudgetAllocationCategory[]
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;

  const existing = store.projects[index];
  const todayIso = new Date().toISOString().slice(0, 10);

  const normalizedCategories =
    updatedCategories && updatedCategories.length > 0
      ? updatedCategories.map((cat) => ({
          ...cat,
          name: cat.name.trim() || "Pos Anggaran",
          allocated: Math.max(0, Number(cat.allocated) || 0),
          realized: Math.max(0, Number(cat.realized) || 0),
        }))
      : existing.budgetData.categories;

  const resolvedBudgetCeiling =
    updatedCategories && updatedCategories.length > 0
      ? normalizedCategories.reduce((sum, cat) => sum + cat.allocated, 0)
      : values.budgetCeiling;

  const revisions =
    resolvedBudgetCeiling !== existing.budgetCeiling
      ? [
          {
            id: `rev-${Date.now()}`,
            revisionDate: todayIso,
            previousCeiling: existing.budgetCeiling,
            revisedCeiling: resolvedBudgetCeiling,
            reason: values.notes,
            documentTitle: "Adendum Penyesuaian Pagu Kontrak",
          },
          ...existing.budgetData.revisions,
        ]
      : existing.budgetData.revisions;

  const updated: GovernmentProject = {
    ...existing,
    budgetCeiling: resolvedBudgetCeiling,
    realization: values.realization,
    contract: {
      ...existing.contract,
      contractValue: resolvedBudgetCeiling,
    },
    budgetData: {
      ...existing.budgetData,
      categories: normalizedCategories,
      revisions,
    },
    updatedAt: todayIso,
    updates: [
      {
        id: `upd-budget-${Date.now()}`,
        projectId: existing.id,
        title: "Pembaruan Pagu & Realisasi Anggaran",
        stageLabel: existing.status === "completed" ? "Penyelesaian" : "Pelaksanaan",
        progress: existing.progress,
        notes: `[Pembaruan Anggaran] ${values.notes}`,
        photos: [],
        documents: [],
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

export function addGovernmentBudgetExpenditure(
  projectId: string,
  values: BudgetExpenditureValues,
  syncTotalRealization = true
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  const category = existing.budgetData.categories.find((cat) => cat.id === values.categoryId);
  const categoryName = category?.name ?? "Belanja Proyek";

  const nextExpenditure = {
    id: `exp-${Date.now()}`,
    title: values.title,
    date: values.date,
    amount: values.amount,
    categoryId: values.categoryId,
    categoryName,
    description: values.description,
    vendor: values.vendor?.trim() || existing.contractor,
    documentTitle: values.documentTitle?.trim() || undefined,
    documentType: values.documentType?.trim() || "Bukti Pencairan",
  };

  const nextCategories = existing.budgetData.categories.map((cat) =>
    cat.id === values.categoryId
      ? { ...cat, realized: cat.realized + values.amount }
      : cat
  );

  store.projects[index] = {
    ...existing,
    realization: syncTotalRealization
      ? existing.realization + values.amount
      : existing.realization,
    budgetData: {
      ...existing.budgetData,
      categories: nextCategories,
      expenditures: [nextExpenditure, ...existing.budgetData.expenditures],
    },
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function removeGovernmentBudgetExpenditure(
  projectId: string,
  expenditureId: string
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  const target = existing.budgetData.expenditures.find((item) => item.id === expenditureId);
  if (!target) return existing;

  const nextCategories = existing.budgetData.categories.map((cat) =>
    cat.id === target.categoryId
      ? { ...cat, realized: Math.max(0, cat.realized - target.amount) }
      : cat
  );

  store.projects[index] = {
    ...existing,
    realization: Math.max(0, existing.realization - target.amount),
    budgetData: {
      ...existing.budgetData,
      categories: nextCategories,
      expenditures: existing.budgetData.expenditures.filter(
        (item) => item.id !== expenditureId
      ),
    },
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function addGovernmentBudgetDocument(
  projectId: string,
  doc: Omit<BudgetDocumentItem, "id" | "publishedAt">
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  const nextDoc: BudgetDocumentItem = {
    ...doc,
    id: `bdoc-${Date.now()}`,
    publishedAt: new Date().toISOString().slice(0, 10),
  };

  store.projects[index] = {
    ...existing,
    budgetData: {
      ...existing.budgetData,
      documents: [nextDoc, ...existing.budgetData.documents],
    },
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function removeGovernmentBudgetDocument(
  projectId: string,
  docId: string
): GovernmentProject | null {
  const store = getGovernmentDemoStore();
  const index = store.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;

  const existing = store.projects[index];
  store.projects[index] = {
    ...existing,
    budgetData: {
      ...existing.budgetData,
      documents: existing.budgetData.documents.filter((item) => item.id !== docId),
    },
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  saveGovernmentDemoStore(store);
  return store.projects[index];
}

export function getGovernmentReportById(id: string): GovernmentReport | undefined {
  return getGovernmentDemoStore().reports.find((report) => report.id === id);
}

const ALLOWED_REPORT_TRANSITIONS: Record<
  GovernmentReport["status"],
  GovernmentReport["status"][]
> = {
  received: ["verified", "rejected"],
  verified: ["in_progress", "rejected"],
  in_progress: ["resolved"],
  resolved: [],
  rejected: [],
};

export function updateGovernmentReportStatus(
  id: string,
  values: ReportActionValues
): GovernmentReport | null {
  const store = getGovernmentDemoStore();
  const index = store.reports.findIndex((report) => report.id === id);
  if (index === -1) return null;

  const existing = store.reports[index];
  const allowedNext = ALLOWED_REPORT_TRANSITIONS[existing.status] ?? [];
  if (!allowedNext.includes(values.status)) {
    return null;
  }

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
