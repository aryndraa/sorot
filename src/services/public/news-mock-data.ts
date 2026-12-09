import type { PublicNewsArticle } from "@/services/public/news.types";

/**
 * Data berita simulasi untuk tahap pengembangan UI/UX SOROT News.
 * Seluruh entri di bawah diberi penanda `isSimulated: true`, menggunakan aset ilustrasi lokal,
 * tidak mengklaim kantor berita/media nyata, dan memakai URL placeholder agar mudah digantikan
 * dengan RSS/API atau Supabase pada tahap integrasi berikutnya.
 */
export const MOCK_PUBLIC_NEWS: PublicNewsArticle[] = [
  {
    id: "news-sim-001",
    slug: "normalisasi-drainase-primer-tukad-badung-denpasar-barat",
    title:
      "Pengerjaan Saluran Drainase Primer Koridor Tukad Badung Memasuki Tahap Pemasangan Box Culvert",
    summary:
      "Peningkatan kapasitas saluran drainase primer di kawasan Denpasar Barat difokuskan pada pemasangan beton pracetak guna mengurangi titik genangan saat curah hujan puncak.",
    bodyParagraphs: [
      "Pekerjaan peningkatan jaringan drainase perkotaan di koridor Tukad Badung, Kota Denpasar, kini memasuki tahap pemasangan saluran pracetak berkapasitas besar pada segmen padat permukiman. Langkah ini ditujukan untuk mempercepat aliran limpasan air hujan menuju muara sungai utama.",
      "Berdasarkan catatan pemantauan teknis simulasi, penataan kemiringan dasar saluran dilakukan bersamaan dengan perkuatan dinding penahan tanah dan pembuatan lubang kontrol berkala. Pengaturan lalu lintas bertahap diterapkan pada ruas jalan sekitar lokasi galian agar mobilitas warga tetap berjalan.",
      "Setelah pemasangan struktur utama rampung, tahapan berikutnya mencakup pengembalian lapis permukaan bahu jalan, penataan jalur pejalan kaki di atas saluran tertutup, serta uji alir sebelum masa pemeliharaan dimulai.",
    ],
    category: "Infrastruktur",
    region: "Denpasar",
    sourceName: "Buletin Pembangunan Bali (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/normalisasi-drainase-tukad-badung",
    publishedAt: "2026-12-05",
    image: "/assets/images/project-drainage-bali.jpg",
    imageCaption: "Ilustrasi penataan saluran drainase dan perkuatan tanggul kawasan perkotaan.",
    isFeatured: true,
    isSimulated: true,
  },
  {
    id: "news-sim-002",
    slug: "pelebaran-ruas-penghubung-mengwi-petang-badung",
    title:
      "Perbaikan Lapis Pondasi dan Pelebaran Tikungan Ruas Jalan Mengwi–Petang Dikebut Bertahap",
    summary:
      "Penanganan ruas penghubung utara–selatan di Kabupaten Badung mencakup pelapisan ulang aspal, pelebaran bahu jalan, serta penambahan dinding penahan lereng pada titik rawan longsor.",
    bodyParagraphs: [
      "Proyek peningkatan struktur perkerasan jalan pada koridor Mengwi menuju Petang difokuskan pada segmen dengan tingkat kemiringan curam dan beban kendaraan angkutan hasil pertanian yang tinggi.",
      "Tim pelaksana melakukan perbaikan lapis pondasi agregat sebelum penghamparan aspal panas, disertai pelebaran geometrik tikungan untuk meningkatkan jarak pandang pengendara dari kedua arah.",
      "Selain pekerjaan perkerasan jalan, saluran tepi berbentuk trapesium turut dibangun di sisi tebing guna mencegah air hujan menggerus badan jalan.",
    ],
    category: "Transportasi",
    region: "Badung",
    sourceName: "Catatan Pemantauan Infrastruktur Daerah (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/pelebaran-ruas-mengwi-petang",
    publishedAt: "2026-12-03",
    image: "/assets/images/project-road-bali.jpg",
    imageCaption: "Ilustrasi pekerjaan pengaspalan dan penataan bahu jalan antarwilayah.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-003",
    slug: "revitalisasi-puskesmas-rawat-inap-gianyar-timur",
    title:
      "Konstruksi Gedung Layanan Ibu dan Anak Puskesmas Rawat Inap di Gianyar Capai Tahap Atap",
    summary:
      "Penambahan ruang tindakan darurat, instalasi sanitasi medis, dan akses ramah disabilitas menjadi fokus utama revitalisasi fasilitas kesehatan tingkat pertama di Kabupaten Gianyar.",
    bodyParagraphs: [
      "Pembangunan gedung layanan terpadu pada fasilitas kesehatan masyarakat di Gianyar kini telah menyelesaikan pekerjaan struktur rangka utama dan memasuki pemasangan rangka atap baja ringan.",
      "Desain bangunan mengutamakan pencahayaan serta sirkulasi udara alami, dilengkapi jalur landai kursi roda, ruang tunggu terbuka yang teduh, dan sistem pengolahan air limbah medis sesuai standar lingkungan.",
      "Selama proses konstruksi berlangsung, pelayanan kesehatan harian tetap beroperasi melalui pengaturan zona kerja tertutup yang terpisah dari alur pasien.",
    ],
    category: "Fasilitas Publik",
    region: "Gianyar",
    sourceName: "Rilis Simulasi Transparansi SOROT",
    sourceUrl: "placeholder://sorot-news-simulasi/revitalisasi-puskesmas-gianyar",
    publishedAt: "2026-12-01",
    image: "/assets/images/project-facility-bali.jpg",
    imageCaption: "Ilustrasi pembangunan dan pembenahan gedung fasilitas layanan publik.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-004",
    slug: "penggantian-gelagar-jembatan-penghubung-desa-tabanan",
    title:
      "Penggantian Gelagar Baja Jembatan Penghubung Sentra Pertanian di Tabanan Mulai Dirakit",
    summary:
      "Jembatan penghubung antardesa di kawasan lumbung pangan Kabupaten Tabanan diperkuat menggunakan struktur gelagar komposit agar aman dilalui kendaraan distribusi hasil panen.",
    bodyParagraphs: [
      "Pekerjaan penggantian struktur atas jembatan antardesa di Kabupaten Tabanan memasuki tahap perakitan gelagar baja dan pengecoran kepala jembatan (abutment) di kedua sisi tebing sungai.",
      "Jembatan lama sebelumnya mengalami penurunan kapasitas beban akibat usia pakai serta gerusan arus sungai saat debit air meningkat.",
      "Jembatan darurat bagi pejalan kaki dan kendaraan roda dua disediakan di dekat lokasi proyek agar aktivitas warga dan pelajar tidak terputus selama masa pengerjaan.",
    ],
    category: "Konstruksi",
    region: "Tabanan",
    sourceName: "Buletin Pembangunan Bali (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/jembatan-sentra-pertanian-tabanan",
    publishedAt: "2026-11-28",
    image: "/assets/images/hero-bali-infra.jpg",
    imageCaption: "Ilustrasi konstruksi jembatan dan infrastruktur konektivitas wilayah di Bali.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-005",
    slug: "perluasan-jaringan-pipa-air-bersih-buleleng-barat",
    title:
      "Perluasan Jaringan Pipa Distribusi Air Bersih Jangkau Empat Desa Pesisir di Buleleng",
    summary:
      "Pembangunan reservoir pembagi dan pemasangan pipa transmisi sepanjang koridor Buleleng Barat dirancang untuk menjaga kontinuitas pasokan air bersih rumah tangga pada musim kemarau.",
    bodyParagraphs: [
      "Upaya pemerataan akses air minum perpipaan di wilayah Buleleng dilanjutkan melalui pembangunan bak penampung distribusi baru beserta jaringan pipa transmisi tekanan tinggi.",
      "Pekerjaan lapangan mencakup penggalian jalur pipa di bahu jalan kabupaten, pemasangan katup pengatur tekanan, serta uji tekan hidrostatik secara bertahap per segmen.",
      "Penyelesaian proyek ini diproyeksikan menambah sambungan rumah tangga baru sekaligus menstabilkan debit aliran pada jam pemakaian puncak.",
    ],
    category: "Infrastruktur",
    region: "Buleleng",
    sourceName: "Catatan Pemantauan Infrastruktur Daerah (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/jaringan-air-bersih-buleleng",
    publishedAt: "2026-11-25",
    image: "/assets/images/project-drainage-bali.jpg",
    imageCaption: "Ilustrasi pekerjaan jaringan utilitas air dan saluran infrastruktur dasar.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-006",
    slug: "penataan-terminal-dan-halte-terpadu-negara-jembrana",
    title:
      "Penataan Area Henti Angkutan Umum dan Jalur Pedestrian di Kawasan Perkotaan Negara, Jembrana",
    summary:
      "Pembenahan simpul transportasi darat di Kabupaten Jembrana memadukan peron tunggu beratap, penerangan jalan hemat energi, serta ubin pemandu tunanetra.",
    bodyParagraphs: [
      "Penataan fasilitas transportasi publik di pusat Kota Negara, Jembrana, berfokus pada pembaruan ruang tunggu penumpang angkutan antarkota dan penataan teluk bus agar tidak menghambat arus utama.",
      "Trotoar di sekitar simpul pemberhentian diperlebar dengan pemasangan ubin taktil pemandu, lampu jalan tenaga surya, serta rambu penyeberangan pejalan kaki yang jelas.",
      "Pembenahan ini diharapkan meningkatkan kenyamanan dan keselamatan warga yang mengandalkan transportasi umum menuju kawasan pelabuhan maupun pusat layanan publik.",
    ],
    category: "Transportasi",
    region: "Jembrana",
    sourceName: "Rilis Simulasi Transparansi SOROT",
    sourceUrl: "placeholder://sorot-news-simulasi/penataan-halte-negara-jembrana",
    publishedAt: "2026-11-22",
    image: "/assets/images/project-road-bali.jpg",
    imageCaption: "Ilustrasi penataan koridor jalan dan fasilitas transportasi darat.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-007",
    slug: "perkuatan-dinding-penahan-tebing-jalur-kintamani-bangli",
    title:
      "Konstruksi Dinding Penahan Tanah Bertulang Dibangun pada Tiga Titik Rawan Longsor Bangli",
    summary:
      "Penanganan lereng tepi jalan di dataran tinggi Kabupaten Bangli menggabungkan dinding beton bertulang, suling-suling pembuang air tanah, dan penataan saluran pengarah limpasan.",
    bodyParagraphs: [
      "Mengantisipasi tingginya curah hujan di kawasan perbukitan Kabupaten Bangli, pekerjaan konstruksi pengaman lereng terus dilaksanakan pada tiga titik tebing curam di tepi jalur penghubung utama.",
      "Struktur pengaman yang diterapkan berupa dinding penahan beton bertulang dengan fondasi dalam, dilengkapi pipa peresapan horizontal untuk menurunkan tekanan air pori di balik lereng.",
      "Pemantauan kemiringan lereng dan kerapian rambu peringatan sementara dilakukan setiap hari selama alat berat beroperasi di bahu jalan.",
    ],
    category: "Konstruksi",
    region: "Bangli",
    sourceName: "Buletin Pembangunan Bali (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/perkuatan-tebing-kintamani-bangli",
    publishedAt: "2026-11-19",
    image: "/assets/images/hero-bali-infra.jpg",
    imageCaption: "Ilustrasi pekerjaan struktur pelindung lereng pada jalur dataran tinggi.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-008",
    slug: "peningkatan-dermaga-penyeberangan-rakyat-nusa-penida-klungkung",
    title:
      "Pembenahan Fasilitas Sandar dan Ruang Tunggu Penumpang Dermaga Rakyat di Klungkung",
    summary:
      "Peningkatan keselamatan pelayaran antarpulau di Kabupaten Klungkung mencakup perbaikan fender dermaga, jembatan gerak penumpang, serta ruang tunggu pelabuhan.",
    bodyParagraphs: [
      "Konektivitas laut antara daratan Klungkung dan kepulauan Nusa Penida diperkuat melalui pemeliharaan struktur dermaga sandar dan pembaruan jembatan akses penumpang (gangway).",
      "Pekerjaan di area darat meliputi perluasan kanopi ruang tunggu, perbaikan fasilitas toilet umum, serta penataan jalur antrean barang dan penumpang agar lebih tertib.",
      "Seluruh tahapan konstruksi dijadwalkan secara bergilir di luar jam keberangkatan padat agar jadwal penyeberangan harian masyarakat tetap berjalan normal.",
    ],
    category: "Transportasi",
    region: "Klungkung",
    sourceName: "Catatan Pemantauan Infrastruktur Daerah (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/dermaga-penyeberangan-klungkung",
    publishedAt: "2026-11-15",
    image: "/assets/images/project-facility-bali.jpg",
    imageCaption: "Ilustrasi penataan ruang layanan publik dan prasarana penghubung.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-009",
    slug: "pembangunan-embung-konservasi-air-baku-kubu-karangasem",
    title:
      "Pembangunan Embung Tampungan Air Hujan di Wilayah Kering Karangasem Capai Pengecoran Lantai",
    summary:
      "Infrastruktur tampungan air komunal di Kecamatan Kubu, Karangasem, dipersiapkan untuk mendukung cadangan air baku warga dan pengairan lahan kering.",
    bodyParagraphs: [
      "Pembangunan embung konservasi air di wilayah utara Kabupaten Karangasem kini memasuki tahap pelapisan geomembran dan pengecoran pelindung dinding kolam tampung.",
      "Fasilitas ini dilengkapi bangunan penyaring sedimen (intake trap) pada saluran masuk guna mencegah pendangkalan kolam akibat terbawanya material pasir saat hujan deras.",
      "Di sekeliling embung juga dibangun pagar pengaman, jalan inspeksi melingkar, serta titik pengambilan air terpusat untuk memudahkan pengelolaan bersama di tingkat desa.",
    ],
    category: "Infrastruktur",
    region: "Karangasem",
    sourceName: "Rilis Simulasi Transparansi SOROT",
    sourceUrl: "placeholder://sorot-news-simulasi/embung-konservasi-kubu-karangasem",
    publishedAt: "2026-11-11",
    image: "/assets/images/project-drainage-bali.jpg",
    imageCaption: "Ilustrasi pembangunan kolam tampungan dan saluran konservasi air.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-010",
    slug: "rehabilitasi-ruang-kelas-dan-laboratorium-sekolah-negeri-denpasar",
    title:
      "Rehabilitasi Struktur Atap dan Laboratorium Praktik Tiga Sekolah Negeri di Denpasar Timur",
    summary:
      "Peremajaan bangunan sekolah memprioritaskan penggantian kuda-kuda atap yang lapuk, pembaruan instalasi kelistrikan aman, serta perbaikan sanitasi siswa.",
    bodyParagraphs: [
      "Program rehabilitasi sarana pendidikan negeri di kawasan Denpasar Timur dilaksanakan untuk memastikan keamanan struktur ruang belajar sekaligus meningkatkan kenyamanan kegiatan praktik siswa.",
      "Lingkup pekerjaan meliputi pembongkaran rangka atap kayu lama yang mengalami pelapukan, penggantian plafon akustik, pemasangan jaringan listrik berstandar pengaman arus bocor, serta renovasi kamar mandi siswa.",
      "Pengawasan mutu material dilakukan secara berkala agar spesifikasi ketebalan rangka baja dan mutu beton kolom perkuatan sesuai dengan dokumen perencanaan teknis.",
    ],
    category: "Fasilitas Publik",
    region: "Denpasar",
    sourceName: "Buletin Pembangunan Bali (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/rehabilitasi-sekolah-denpasar-timur",
    publishedAt: "2026-11-07",
    image: "/assets/images/project-facility-bali.jpg",
    imageCaption: "Ilustrasi rehabilitasi ruang kelas dan fasilitas pendidikan publik.",
    isFeatured: false,
    isSimulated: true,
  },
  {
    id: "news-sim-011",
    slug: "uji-mutu-beton-jembatan-kembar-jalur-logistik-badung-tabanan",
    title:
      "Pengujian Kuat Tekan Beton dan Pemeriksaan Sambungan Ekspansi Jembatan Jalur Logistik",
    summary:
      "Serangkaian uji beban statis dan pemeriksaan mutu beton dilakukan sebelum pembukaan penuh jembatan penghubung koridor distribusi barang Badung–Tabanan.",
    bodyParagraphs: [
      "Menjelang penyelesaian konstruksi jembatan pada jalur utama distribusi logistik perbatasan Badung dan Tabanan, tim teknis melaksanakan pengujian benda uji silinder beton serta pemeriksaan kerataan lantai kendaraan.",
      "Pemasangan sambungan muai (expansion joint), pagar pengaman tepi (guardrail), dan marka jalan reflektif turut diselesaikan untuk menjamin keselamatan lalu lintas malam hari.",
      "Hasil uji kelayakan teknis akan menjadi dasar serah terima pekerjaan tahap pertama sekaligus pembukaan penuh dua lajur kendaraan.",
    ],
    category: "Konstruksi",
    region: "Badung",
    sourceName: "Catatan Pemantauan Infrastruktur Daerah (Data Simulasi)",
    sourceUrl: "placeholder://sorot-news-simulasi/uji-mutu-jembatan-badung-tabanan",
    publishedAt: "2026-11-02",
    image: "/assets/images/project-road-bali.jpg",
    imageCaption: "Ilustrasi pemeriksaan akhir perkerasan jalan dan struktur jembatan.",
    isFeatured: false,
    isSimulated: true,
  },
];
