import type { ProjectFeedbackItem, ProjectTimelineMilestone } from "@/types/project.types";

/**
 * Curated chronological milestones and visual documentation for key Bali projects.
 * Structured to map directly to future Supabase project_updates & project_media records.
 */
export const MOCK_PROJECT_TIMELINES: Record<string, ProjectTimelineMilestone[]> = {
  "bli-dps-2026-004": [
    {
      id: "dps-004-m1",
      title: "Perencanaan Teknis & Penetapan Kontrak",
      stageLabel: "Perencanaan",
      dateLabel: "1 – 20 Mar 2026",
      isoDate: "2026-03-20",
      status: "completed",
      importance: "major",
      summary:
        "Survei elevasi saluran, pemetaan utilitas kabel bawah tanah, dan penandatanganan kontrak pelaksana.",
      description:
        "Tim teknis Dinas PUPR Kota Denpasar bersama konsultan pengawas menyelesaikan pengukuran debit banjir dan pemetaan jaringan pipa PDAM serta kabel PLN di sepanjang 2,4 km koridor Jl. Imam Bonjol.",
      actualProgress: 5,
      targetProgress: 5,
      progressDelta: 5,
      scheduleAlignment: "on_track",
      notes: "Ditemukan 3 titik persilangan kabel optik yang memerlukan koordinasi relokasi.",
      photos: [
        {
          id: "dps-004-p1",
          url: "/assets/images/project-drainage-bali.jpg",
          caption: "Survei kondisi saluran eksisting sebelum normalisasi pada segmen Utara.",
          date: "12 Mar 2026",
          phaseLabel: "Kondisi Awal",
        },
      ],
      documents: [
        {
          id: "dps-004-d1",
          title: "Ringkasan Kontrak & Jadwal Induk",
          fileType: "PDF",
          sizeLabel: "1,8 MB",
        },
        {
          id: "dps-004-d2",
          title: "Peta Trase Drainase 2,4 km",
          fileType: "PDF",
          sizeLabel: "3,2 MB",
        },
      ],
    },
    {
      id: "dps-004-u1",
      title: "Pengerukan Sedimen & Pembongkaran Dinding Lama",
      stageLabel: "Pelaksanaan",
      dateLabel: "18 Mei 2026",
      isoDate: "2026-05-18",
      status: "completed",
      importance: "update",
      summary:
        "Pengerukan sedimen sepanjang 950 meter dan pembongkaran dinding pasangan batu yang retak.",
      description:
        "Pekerjaan galian tanah dan pembersihan sedimentasi berjalan bertahap pada malam hari untuk mengurangi kepadatan lalu lintas di koridor Imam Bonjol.",
      actualProgress: 22,
      targetProgress: 20,
      progressDelta: 17,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "dps-004-p2",
          url: "/assets/images/hero-bali-infra.jpg",
          caption: "Penyiapan zona kerja dan pembatas lalu lintas malam hari.",
          date: "18 Mei 2026",
          phaseLabel: "Tahap Awal",
        },
      ],
    },
    {
      id: "dps-004-m2",
      title: "Pemasangan Box Culvert Segmen I (1,1 km)",
      stageLabel: "Pelaksanaan",
      dateLabel: "10 Agu 2026",
      isoDate: "2026-08-10",
      status: "completed",
      importance: "major",
      summary:
        "Pemasangan unit box culvert beton pracetak pada segmen prioritas rawan genangan selesai.",
      description:
        "Sebanyak 440 unit box culvert ukuran 120×120 cm telah terpasang dan diuji kerapatan sambungannya. Pekerjaan mulai mengalami perlambatan akibat curah hujan tinggi dan relokasi pipa distribusi.",
      actualProgress: 34,
      targetProgress: 48,
      progressDelta: 12,
      scheduleAlignment: "behind",
      notes: "Deviasi -14% dipicu penundaan izin relokasi utilitas dan hujan deras selama 11 hari.",
      photos: [
        {
          id: "dps-004-p3",
          url: "/assets/images/project-drainage-bali.jpg",
          caption: "Pemasangan struktur saluran beton pracetak pada segmen simpang Teuku Umar.",
          date: "10 Agu 2026",
          phaseLabel: "Progres 34%",
        },
        {
          id: "dps-004-p4",
          url: "/assets/images/project-road-bali.jpg",
          caption: "Perbaikan sementara lapisan permukaan jalan di atas jalur galian.",
          date: "11 Agu 2026",
          phaseLabel: "Pengamanan Jalan",
        },
      ],
      documents: [
        {
          id: "dps-004-d3",
          title: "Berita Acara Pemeriksaan Fisik 34%",
          fileType: "PDF",
          sizeLabel: "2,1 MB",
        },
      ],
    },
    {
      id: "dps-004-m3",
      title: "Evaluasi Keterlambatan & Percepatan Segmen II",
      stageLabel: "Evaluasi",
      dateLabel: "28 Nov 2026",
      isoDate: "2026-11-28",
      status: "active",
      importance: "major",
      summary:
        "Penambahan dua regu kerja malam untuk mengejar ketertinggalan progres di segmen Selatan.",
      description:
        "Progres aktual saat ini mencapai 42% dibandingkan target jadwal 81%. Instansi pelaksana menerbitkan surat teguran teknis pertama dan menyepakati jadwal lembur dua shift agar saluran dapat berfungsi penuh sebelum puncak musim hujan.",
      actualProgress: 42,
      targetProgress: 81,
      progressDelta: 8,
      scheduleAlignment: "behind",
      notes:
        "Fokus pemantauan khusus: realisasi anggaran telah mencapai 69% sementara fisik berada di 42%.",
      photos: [
        {
          id: "dps-004-p5",
          url: "/assets/images/project-drainage-bali.jpg",
          caption: "Kondisi terkini pemasangan saluran pengendali banjir dan penutup beton.",
          date: "28 Nov 2026",
          phaseLabel: "Kondisi Terbaru",
        },
      ],
      documents: [
        {
          id: "dps-004-d4",
          title: "Rencana Percepatan & Jadwal Lembur",
          fileType: "PDF",
          sizeLabel: "1,4 MB",
        },
      ],
    },
    {
      id: "dps-004-m4",
      title: "Uji Aliran, Pengaspalan Ulang & Serah Terima",
      stageLabel: "Penyelesaian",
      dateLabel: "Target 31 Jan 2027",
      isoDate: "2027-01-31",
      status: "upcoming",
      importance: "major",
      summary:
        "Pengujian kapasitas aliran penuh, pengembalian lapisan aspal jalan, dan serah terima akhir.",
      description:
        "Tahap akhir mencakup pembersihan seluruh saluran, uji fungsi saat debit puncak, perbaikan trotoar terdampak, dan serah terima pekerjaan pertama (PHO).",
      actualProgress: null,
      targetProgress: 100,
      photos: [],
    },
  ],

  "bli-bdg-2026-014": [
    {
      id: "bdg-014-m1",
      title: "Sosialisasi Warga & Penataan Utilitas Awal",
      stageLabel: "Perencanaan",
      dateLabel: "1 – 25 Apr 2026",
      isoDate: "2026-04-25",
      status: "completed",
      importance: "major",
      summary:
        "Koordinasi dengan pelaku usaha Seminyak–Kuta dan pemetaan jalur ducting kabel bawah tanah.",
      description:
        "Dinas PUPR Kabupaten Badung melakukan sosialisasi penutupan lajur bertahap bersama desa adat dan pelaku usaha setempat agar akses ekonomi tetap terjaga.",
      actualProgress: 8,
      targetProgress: 7,
      progressDelta: 8,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "bdg-014-p1",
          url: "/assets/images/hero-bali-infra.jpg",
          caption: "Kondisi koridor pedestrian sebelum penataan ducting utilitas.",
          date: "14 Apr 2026",
          phaseLabel: "Kondisi Awal",
        },
      ],
      documents: [
        {
          id: "bdg-014-d1",
          title: "Dokumen Desain Pedestrian Ramah Disabilitas",
          fileType: "PDF",
          sizeLabel: "4,5 MB",
        },
      ],
    },
    {
      id: "bdg-014-u1",
      title: "Pemasangan Ducting Bawah Tanah & Pondasi Lampu",
      stageLabel: "Pelaksanaan",
      dateLabel: "15 Jul 2026",
      isoDate: "2026-07-15",
      status: "completed",
      importance: "update",
      summary:
        "Penanaman pipa ducting utilitas sepanjang 1,8 km dan pengecoran pondasi tiang PJU.",
      description:
        "Jaringan ducting listrik dan telekomunikasi telah ditanam pada sisi timur dan barat koridor, diikuti pemasangan box kontrol.",
      actualProgress: 38,
      targetProgress: 35,
      progressDelta: 30,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "bdg-014-p2",
          url: "/assets/images/project-road-bali.jpg",
          caption: "Pemasangan jalur ducting dan pemadatan lapisan dasar trotoar.",
          date: "15 Jul 2026",
          phaseLabel: "Progres 38%",
        },
      ],
    },
    {
      id: "bdg-014-u2",
      title: "Pemasangan Lantai Granit, Guiding Block & Pohon Peneduh",
      stageLabel: "Pelaksanaan",
      dateLabel: "29 Nov 2026",
      isoDate: "2026-11-29",
      status: "active",
      importance: "major",
      summary:
        "Pemasangan material permukaan anti-slip, jalur pemandu disabilitas, dan lampu jalan hemat energi.",
      description:
        "Progres fisik mencapai 76% dan berjalan sedikit lebih cepat dari target rencana 72%. Seluruh tiang penerangan LED telah terpasang pada zona utama dan sedang memasuki tahap penyambungan daya.",
      actualProgress: 76,
      targetProgress: 72,
      progressDelta: 38,
      scheduleAlignment: "ahead",
      notes: "14 masukan warga terkait pencahayaan simpang telah ditindaklanjuti di lapangan.",
      photos: [
        {
          id: "bdg-014-p3",
          url: "/assets/images/hero-bali-infra.jpg",
          caption: "Koridor pedestrian yang telah terpasang paving batu alam dan penerangan baru.",
          date: "29 Nov 2026",
          phaseLabel: "Kondisi Terbaru",
        },
        {
          id: "bdg-014-p4",
          url: "/assets/images/project-facility-bali.jpg",
          caption: "Penyelesaian zona duduk publik dan akses landai ramah kursi roda.",
          date: "28 Nov 2026",
          phaseLabel: "Detail Aksesibilitas",
        },
      ],
      documents: [
        {
          id: "bdg-014-d2",
          title: "Laporan Pengawasan Mutu Material 76%",
          fileType: "PDF",
          sizeLabel: "2,6 MB",
        },
      ],
    },
    {
      id: "bdg-014-m2",
      title: "Pengujian Penerangan & Serah Terima Akhir",
      stageLabel: "Penyelesaian",
      dateLabel: "Target 28 Feb 2027",
      isoDate: "2027-02-28",
      status: "upcoming",
      importance: "major",
      summary:
        "Uji nyala penuh lampu jalan, pembersihan kabel udara lama, dan serah terima ke pemerintah daerah.",
      description:
        "Penurunan seluruh kabel udara yang tersisa ke dalam ducting bawah tanah serta pemeriksaan akhir kelayakan jalur pejalan kaki.",
      actualProgress: null,
      targetProgress: 100,
      photos: [],
    },
  ],

  "bli-tbn-2026-009": [
    {
      id: "tbn-009-m1",
      title: "Penentuan Titik Reservoir & Izin Lintas Desa",
      stageLabel: "Perencanaan",
      dateLabel: "10 – 31 Jan 2026",
      isoDate: "2026-01-31",
      status: "completed",
      importance: "major",
      summary:
        "Kesepakatan lahan reservoir 300 m³ dan pemetaan jalur pipa distribusi sepanjang 11,2 km.",
      description:
        "Seluruh perbekel dan perwakilan banjar di Kecamatan Selemadeg menyepakati trase perpipaan sehingga pembebasan jalur berjalan tanpa hambatan.",
      actualProgress: 10,
      targetProgress: 8,
      progressDelta: 10,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "tbn-009-p1",
          url: "/assets/images/project-drainage-bali.jpg",
          caption: "Persiapan lahan dan galian pondasi bak reservoir utama.",
          date: "28 Jan 2026",
          phaseLabel: "Kondisi Awal",
        },
      ],
    },
    {
      id: "tbn-009-u1",
      title: "Konstruksi Reservoir & Pemasangan Pipa Transmisi",
      stageLabel: "Pelaksanaan",
      dateLabel: "25 Mei 2026",
      isoDate: "2026-05-25",
      status: "completed",
      importance: "update",
      summary:
        "Struktur beton reservoir selesai dicor dan 7,4 km pipa HDPE telah terpasang.",
      description:
        "Pekerjaan pengelasan pipa HDPE berjalan lancar dengan pengawasan tekanan bertahap per segmen 1 km.",
      actualProgress: 62,
      targetProgress: 50,
      progressDelta: 52,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "tbn-009-p2",
          url: "/assets/images/project-road-bali.jpg",
          caption: "Penggalian dan penanaman pipa distribusi di tepi jalan desa.",
          date: "25 Mei 2026",
          phaseLabel: "Progres 62%",
        },
      ],
    },
    {
      id: "tbn-009-m2",
      title: "Uji Tekan Jaringan & Pemasangan 1.450 Sambungan Rumah",
      stageLabel: "Evaluasi",
      dateLabel: "15 Sep 2026",
      isoDate: "2026-09-15",
      status: "completed",
      importance: "major",
      summary:
        "Uji tekan hidrostatik dinyatakan lolos dan seluruh meteran air warga terpasang.",
      description:
        "Pengujian kebocoran dan kualitas air baku menunjukkan hasil memenuhi standar air bersih permukiman.",
      actualProgress: 92,
      targetProgress: 86,
      progressDelta: 30,
      scheduleAlignment: "ahead",
      photos: [
        {
          id: "tbn-009-p3",
          url: "/assets/images/project-facility-bali.jpg",
          caption: "Panel kendali distribusi dan pemeriksaan tekanan aliran.",
          date: "15 Sep 2026",
          phaseLabel: "Uji Fungsi",
        },
      ],
    },
    {
      id: "tbn-009-m3",
      title: "Rampung 100% & Operasional Layanan Warga",
      stageLabel: "Penyelesaian",
      dateLabel: "30 Okt 2026",
      isoDate: "2026-10-30",
      status: "completed",
      importance: "major",
      summary:
        "Proyek selesai 100% tepat waktu dengan serapan anggaran 98% dan langsung melayani warga.",
      description:
        "Serah terima pekerjaan selesai dilaksanakan pada akhir Oktober 2026. Sebanyak 1.450 rumah tangga di Kecamatan Selemadeg kini memperoleh akses air bersih berkelanjutan.",
      actualProgress: 100,
      targetProgress: 100,
      progressDelta: 8,
      scheduleAlignment: "on_track",
      photos: [
        {
          id: "tbn-009-p4",
          url: "/assets/images/project-drainage-bali.jpg",
          caption: "Fasilitas reservoir dan saluran distribusi beroperasi penuh 100%.",
          date: "30 Okt 2026",
          phaseLabel: "Selesai 100%",
        },
      ],
      documents: [
        {
          id: "tbn-009-d1",
          title: "Berita Acara Serah Terima Akhir (FHO)",
          fileType: "PDF",
          sizeLabel: "2,3 MB",
        },
      ],
    },
  ],
};

export const MOCK_PROJECT_FEEDBACKS: Record<string, ProjectFeedbackItem[]> = {
  "bli-dps-2026-004": [
    {
      id: "fb-1",
      authorName: "I Made Wirawan",
      createdAt: "2026-11-24",
      content:
        "Mohon penutup galian di depan gang sebelah selatan diratakan sementara karena cukup licin saat hujan sore hari.",
      response:
        "Terima kasih atas masukannya. Tim lapangan sudah memasang pelat baja penutup sementara dan rambu pengaman sejak 25 November.",
      respondedBy: "Dinas PUPR Kota Denpasar",
    },
  ],
  "bli-bdg-2026-014": [
    {
      id: "fb-2",
      authorName: "Ni Luh Putu Sari",
      createdAt: "2026-11-21",
      content:
        "Trotoar baru sudah nyaman untuk pejalan kaki, mohon pastikan jalur landai kursi roda tidak terhalang tiang rambu.",
      response:
        "Sudah kami cek bersama pengawas lapangan. Posisi dua tiang rambu telah digeser ke luar jalur pemandu disabilitas.",
      respondedBy: "Dinas PUPR Kabupaten Badung",
    },
  ],
};
