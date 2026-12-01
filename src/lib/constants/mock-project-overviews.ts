import type { ProjectOverviewAccountability } from "@/types/project.types";

/**
 * Curated scope of work, stakeholders, contract metadata, and location details
 * for key Bali public infrastructure projects.
 */
export const MOCK_PROJECT_OVERVIEWS: Record<string, ProjectOverviewAccountability> = {
  "bli-dps-2026-004": {
    scopeOfWork: [
      "Pengerukan sedimen dan normalisasi saluran drainase sepanjang 2,4 km.",
      "Pemasangan 440 unit box culvert beton pracetak mutu K-350 ukuran 120×120 cm.",
      "Proteksi serta penyesuaian jalur pipa PDAM dan kabel optik di 3 persimpangan.",
      "Pengembalian lapisan aspal jalan dan trotoar di atas koridor galian.",
    ],
    stakeholders: [
      {
        role: "Instansi Penanggung Jawab",
        name: "Dinas PUPR Kota Denpasar",
      },
      {
        role: "Pelaksana Kontrak",
        name: "PT Bali Karya Infrastruktur",
      },
      {
        role: "Konsultan Pengawas",
        name: "CV Mitra Teknik Konsultan Bali",
      },
    ],
    contract: {
      contractNumber: "600/142/KTR-PUPR/DPS/2026",
      procurementMethod: "Tender Terbuka (LPSE)",
      contractValue: 12_400_000_000,
      startDate: "2026-03-01",
      endDate: "2027-01-31",
    },
    location: {
      addressOrArea: "Koridor Jl. Imam Bonjol — Simpang Teuku Umar",
      administrativeArea: "Kecamatan Denpasar Barat, Kota Denpasar",
      corridorOrSegment: "Segmen Utara – Selatan (2,4 km)",
    },
  },

  "bli-bdg-2026-014": {
    scopeOfWork: [
      "Pembangunan trotoar batu alam ramah kursi roda dan ubin pemandu disabilitas (guiding block).",
      "Penanaman jaringan ducting utilitas bawah tanah untuk kabel listrik dan telekomunikasi.",
      "Pemasangan 140 unit penerangan jalan umum (PJU) LED hemat energi.",
      "Penataan zona duduk publik dan penanaman pohon peneduh koridor wisata.",
    ],
    stakeholders: [
      {
        role: "Instansi Penanggung Jawab",
        name: "Dinas PUPR Kabupaten Badung",
      },
      {
        role: "Pelaksana Kontrak",
        name: "PT Dewata Nusa Karya",
      },
      {
        role: "Konsultan Pengawas",
        name: "PT Konsultan Infrastruktur Nusantara",
      },
    ],
    contract: {
      contractNumber: "620/089/SPK-PUPR/BDG/2026",
      procurementMethod: "Tender Terbuka (LPSE)",
      contractValue: 24_500_000_000,
      startDate: "2026-04-01",
      endDate: "2027-02-28",
    },
    location: {
      addressOrArea: "Jl. Raya Seminyak — Jl. Pantai Kuta",
      administrativeArea: "Kecamatan Kuta, Kabupaten Badung",
      corridorOrSegment: "Koridor Pedestrian Utama (2,8 km)",
    },
  },

  "bli-tbn-2026-009": {
    scopeOfWork: [
      "Pembangunan bak reservoir beton bertulang berkapasitas 300 m³.",
      "Pemasangan jaringan pipa transmisi dan distribusi HDPE sepanjang 11,2 km.",
      "Instalasi 1.450 sambungan rumah lengkap dengan meteran air warga.",
      "Uji tekan hidrostatik jaringan dan pemeriksaan kualitas air baku.",
    ],
    stakeholders: [
      {
        role: "Instansi Penanggung Jawab",
        name: "Dinas PUPRPKP Kabupaten Tabanan",
      },
      {
        role: "Pelaksana Kontrak",
        name: "CV Tirta Buana Bali",
      },
      {
        role: "Konsultan Pengawas",
        name: "CV Wahana Cipta Engineering",
      },
    ],
    contract: {
      contractNumber: "690/031/SPK-SPAM/TAB/2026",
      procurementMethod: "Tender Cepat",
      contractValue: 8_200_000_000,
      startDate: "2026-01-10",
      endDate: "2026-10-30",
    },
    location: {
      addressOrArea: "Wilayah Layanan Pedesaan Kecamatan Selemadeg",
      administrativeArea: "Kecamatan Selemadeg, Kabupaten Tabanan",
      corridorOrSegment: "Jaringan Perpipaan 11,2 km",
    },
  },
};
