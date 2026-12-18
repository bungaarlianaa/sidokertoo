import fs from 'node:fs';
import path from 'node:path';
import type {
  AnnouncementItem,
  HeritageContent,
  InquiryItem,
  PortalPublicData,
  TerritoryStats,
  VillageOfficial,
  VillageProfile,
} from '../src/types';

export interface DatabaseSchema extends PortalPublicData {
  inquiries: InquiryItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'sidokerto-db.json');

const SEED_DATA: DatabaseSchema = {
  profile: {
    name: 'Desa Sidokerto',
    subdistrict: 'Kecamatan Buduran',
    regency: 'Kabupaten Sidoarjo',
    province: 'Jawa Timur',
    postalCode: '61252',
    kemendagriCode: '35.15.15.2003',
    kemendagriIsTemplate: false,
    officeAddress: 'Jl. Sono Indah No. 17, Desa Sidokerto, Kec. Buduran, Kab. Sidoarjo, Jawa Timur 61252',
    altOfficeAddress: 'Kompleks Balai Desa Sidokerto, Dusun Sono, Kecamatan Buduran, Kabupaten Sidoarjo',
    phone: '(031) 8964484',
    email: 'sidokertopemdes@gmail.com',
    officeHours: 'Senin – Kamis: 08.00 – 15.30 WIB · Jumat: 08.00 – 14.00 WIB',
    tagline: 'Desa Sidokerto, Kec. Buduran, Kab. Sidoarjo, Jawa Timur',
    heroDescription:
      'Kanal resmi keterbukaan data wilayah, struktur pemerintahan desa, layanan informasi publik, serta dokumentasi sejarah Cagar Budaya Kompleks Makam Aulia Sono dan KH. Muhayyin di Kecamatan Buduran, Kabupaten Sidoarjo.',
    leaderName: 'Subagyo',
    leaderTitle: 'Kepala Desa Sidokerto, Kecamatan Buduran',
    leaderGreeting:
      'Assalamualaikum warahmatullahi wabarakatuh. Selamat datang di Portal Informasi Resmi Pemerintah Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo. Melalui portal ini, kami menghadirkan keterbukaan informasi pemerintahan desa, data wilayah tiga dusun (Sono, Klanggri, dan Tlogo), jadwal pelayanan administrasi warga, serta panduan lengkap wisata religi Cagar Budaya Kompleks Makam Aulia Sono bagi masyarakat dan peziarah dari seluruh Nusantara.',
    leaderPhotoUrl: '',
    officePhotoUrl: '/assets/sidokerto/balai_desa_sidokerto.jpg',
    shortHistory:
      'Desa Sidokerto (kode wilayah Kemendagri 35.15.15.2003) merupakan salah satu desa di Kecamatan Buduran, Kabupaten Sidoarjo, Provinsi Jawa Timur. Secara administratif, wilayah desa ini meliputi tiga dusun utama: Dusun Sono, Dusun Klanggri, dan Dusun Tlogo. Desa ini dikenal luas sebagai lokasi pusaka peradaban Islam Jawa Timur Kompleks Makam Aulia Sono dan jejak keilmuan Pondok Pesantren Ummul Ulum yang dirintis KH. Muhayyin.',
    vision:
      'Terwujudnya Desa yang Maju, Mandiri, dan Sejahtera Berlandaskan Gotong Royong dan Kearifan Lokal.',
    missions: [
      'Menyelenggarakan tata kelola pemerintahan desa yang baik, transparan, akurat berbasis data wilayah aktif, serta ramah pelayanan publik.',
      'Meningkatkan kualitas pelayanan administrasi kependudukan warga melalui koordinasi RT/RW, loket Kantor Desa, serta integrasi SIPRAJA dan PLAVON Dukcapil Sidoarjo.',
      'Mendorong penguatan ekonomi kerakyatan dan kemandirian warga berlandaskan semangat gotong royong.',
      'Melestarikan situs Cagar Budaya Kompleks Makam Aulia Sono serta kearifan lokal sebagai identitas sejarah Desa Sidokerto, Buduran, Sidoarjo.',
    ],
    boundaries: {
      north: 'Desa Sukorejo & Desa Buduran (Kec. Buduran)',
      south: 'Desa Pagerwojo (Kec. Buduran)',
      west: 'Desa Entalsewu & Desa Sidokepung (Kec. Buduran)',
      east: 'Jl. Raya Buduran & Desa Buduran / Siwalanpanji',
    },
    maps: {
      officeQuery: 'Balai Desa Sidokerto Jl. Sono Indah No. 17 Buduran Sidoarjo',
      officeLat: -7.4285,
      officeLng: 112.7198,
      makamQuery: 'Makam Aulia Sono Jl. Kesatrian Sidokerto Buduran Sidoarjo',
      makamLat: -7.4264,
      makamLng: 112.7243,
    },
    seo: {
      metaTitle: 'Desa Sidokerto, Buduran, Sidoarjo – Portal Resmi & Pusaka Aulia Sono',
      metaDescription:
        'Portal resmi Pemerintah Desa Sidokerto, Kec. Buduran, Kab. Sidoarjo, Jawa Timur. Statistik wilayah aktif, pemerintahan desa, dan wisata religi Makam Aulia Sono.',
      localKeywords: [
        'Desa Sidokerto',
        'Desa Sidokerto Buduran Sidoarjo',
        'Pemerintah Desa Sidokerto Sidoarjo',
        'Makam Aulia Sono Sidokerto',
        'KH. Muhayyin Sono Buduran',
        'Kantor Desa Sidokerto Buduran 61252',
      ],
    },
    updatedAt: '2026-12-13T18:30:00.000Z',
  },
  stats: {
    totalDusun: 3,
    totalRw: 10,
    totalRt: 40,
    areaHectares: 171.95,
    populationEstimate: 10876,
    householdsEstimate: 3497,
    statsStatusNote:
      'Data wilayah Desa Sidokerto (Kode Kemendagri 35.15.15.2003) mencakup 3 dusun resmi (Dusun Sono, Dusun Klanggri, dan Dusun Tlogo), 10 RW, 40 RT, luas wilayah 171,95 Ha, total penduduk terbaru 10.876 jiwa, serta estimasi 3.497 KK.',
    lastValidatedBy: 'Pemerintah Desa Sidokerto',
    lastValidatedAt: 'Desember 2026',
    isTemplate: false,
    dusunList: [
      {
        id: 'dusun-sono',
        name: 'Dusun Sono',
        rwCount: 5,
        rtCount: 21,
        estimatedKk: 1865,
        notes: 'Lokasi Balai Desa di Jl. Sono Indah No. 17, BUMDes Harapan Sejahtera, serta Cagar Budaya Kompleks Makam Aulia Sono & Masjid Miftakhul Jannah.',
        isTemplate: false,
      },
      {
        id: 'dusun-klanggri',
        name: 'Dusun Klanggri',
        rwCount: 3,
        rtCount: 13,
        estimatedKk: 1200,
        notes: 'Kawasan permukiman warga, jalur Jl. Klanggri Raya, fasilitas pendidikan PAUD/KB, serta sentra usaha lokal.',
        isTemplate: false,
      },
      {
        id: 'dusun-tlogo',
        name: 'Dusun Tlogo',
        rwCount: 2,
        rtCount: 6,
        estimatedKk: 432,
        notes: 'Wilayah permukiman warga dan lingkungan RT/RW di Desa Sidokerto, Kecamatan Buduran.',
        isTemplate: false,
      },
    ],
  },
  officials: [
    {
      id: 'off-1',
      name: 'Subagyo',
      role: 'Kepala Desa Sidokerto',
      category: 'Pimpinan',
      rankOrder: 1,
      nipOrSk: 'Kepala Desa Sidokerto',
      dutySummary: 'Memimpin penyelenggaraan pemerintahan desa, pembangunan wilayah, serta pembinaan kemasyarakatan Desa Sidokerto.',
      isTemplate: false,
    },
    {
      id: 'off-2',
      name: 'Kusnan',
      role: 'Sekretaris Desa (Sekdes)',
      category: 'Sekretariat',
      rankOrder: 2,
      nipOrSk: 'Sekretariat Desa Sidokerto',
      dutySummary: 'Mengkoordinasikan administrasi pemerintahan desa, penyusunan rancangan peraturan desa, serta layanan tata usaha.',
      isTemplate: false,
    },
    {
      id: 'off-3',
      name: 'Dwi Mulyaningsih',
      role: 'Kepala Urusan Keuangan (Kaur Keuangan)',
      category: 'Sekretariat',
      rankOrder: 3,
      nipOrSk: 'Sekretariat Desa Sidokerto',
      dutySummary: 'Mengelola administrasi keuangan desa, penyusunan laporan realisasi APBDes, dan penatausahaan kas desa.',
      isTemplate: false,
    },
    {
      id: 'off-4',
      name: 'Harry Kurniawan',
      role: 'Kepala Urusan Umum & Tata Usaha (Kaur Umum & TU)',
      category: 'Sekretariat',
      rankOrder: 4,
      nipOrSk: 'Sekretariat Desa Sidokerto',
      dutySummary: 'Menangani persuratan resmi, kearsipan pemerintahan desa, inventaris aset, dan perlengkapan kantor desa.',
      isTemplate: false,
    },
    {
      id: 'off-6',
      name: 'Hariyanto',
      role: 'Kepala Seksi Pemerintahan (Kasi Pemerintahan)',
      category: 'Pelaksana Teknis',
      rankOrder: 5,
      nipOrSk: 'Pelaksana Teknis Desa Sidokerto',
      dutySummary: 'Melaksanakan manajemen tata praja pemerintahan, administrasi kependudukan, serta pembinaan RT/RW.',
      isTemplate: false,
    },
    {
      id: 'off-7',
      name: 'M. Salim Abdillah',
      role: 'Kepala Seksi Kesejahteraan (Kasi Kesejahteraan)',
      category: 'Pelaksana Teknis',
      rankOrder: 6,
      nipOrSk: 'Pelaksana Teknis Desa Sidokerto',
      dutySummary: 'Mengelola program pemberdayaan masyarakat, pembangunan sarana prasarana desa, dan sosial budaya.',
      isTemplate: false,
    },
    {
      id: 'off-8',
      name: 'Danang Setyo Tri Prabowo',
      role: 'Kepala Seksi Pelayanan (Kasi Pelayanan)',
      category: 'Pelaksana Teknis',
      rankOrder: 7,
      nipOrSk: 'Pelaksana Teknis Desa Sidokerto',
      dutySummary: 'Menangani pelayanan langsung administrasi warga, surat pengantar, serta fasilitasi kegiatan keagamaan dan wisata religi.',
      isTemplate: false,
    },
    {
      id: 'off-9',
      name: 'Renny Dwi Firmasari',
      role: 'Kepala Dusun (Kasun) Tlogo',
      category: 'Kewilayahan',
      rankOrder: 8,
      nipOrSk: 'Pelaksana Kewilayahan · Dusun Tlogo',
      dutySummary: 'Membina ketenteraman, ketertiban, serta pelaksanaan program pemerintahan dan kemasyarakatan di wilayah Dusun Tlogo.',
      isTemplate: false,
    },
    {
      id: 'off-10',
      name: 'Taufik Hidayat',
      role: 'Kepala Dusun (Kasun) Klanggri',
      category: 'Kewilayahan',
      rankOrder: 9,
      nipOrSk: 'Pelaksana Kewilayahan · Dusun Klanggri',
      dutySummary: 'Membina ketenteraman, ketertiban, serta pelaksanaan program pemerintahan dan kemasyarakatan di wilayah Dusun Klanggri.',
      isTemplate: false,
    },
  ],
  heritage: {
    title: 'Jelajah Religi & Pusaka Sidokerto',
    subtitle: 'Kompleks Makam Aulia Sono (Dusun Sono) & Jejak Sejarah Keilmuan KH. Muhayyin',
    heroImageUrl: '/assets/sidokerto/gerbang_makam_aulia_sono.jpg',
    openingDropCap:
      'Di Dusun Sono, Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo (kawasan Jl. Kesatrian / asrama Gupusjat Optronik II Puspalad TNI AD), bersemayam salah satu simpul terpenting sejarah pendidikan Islam Nusantara. Jauh sebelum berdirinya jaringan pesantren modern di Jawa Timur, kawasan ini merupakan pusat keilmuan Pondok Pesantren Ummul Ulum (Pondok Sono) yang dirintis oleh KH. Muhayyin pada awal abad ke-19.',
    narrativeParagraphs: [
      'Sebelum mendirikan pesantren di Dusun Sono, KH. Muhayyin berguru kepada pamannya, KH. Zainal Abidin, perintis dakwah Islam di Tambaksumur, Kecamatan Waru, Sidoarjo. Karena kedalaman ilmu dan keteladanan akhlaknya, KH. Muhayyin dinikahkan dengan putri gurunya, Nyai Hj. Asfiyah, lalu dibukakan lahan dan didirikan kompleks pesantren baru di Dusun Sono, Desa Sidokerto.',
      'Pada masa kejayaannya, Pondok Pesantren Sono termasyhur sebagai rujukan utama pendalaman ilmu alat—khususnya nahwu dan shorof—melalui tradisi Kitab Tashrifan Sono (yang bersumber dari karya KH. Zainal Abidin dan dikembangkan intensif oleh KH. Muhayyin serta KH. Abu Manshur). Dari rahim pesantren inilah lahir tokoh-tokoh ulama besar pendiri bangsa dan pesantren Nusantara, di antaranya Hadratussyekh KH. M. Hasyim Asy’ari (pendiri Nahdlatul Ulama & Pesantren Tebuireng Jombang), KH. Abdul Karim (pendiri Pondok Pesantren Lirboyo Kediri), serta KH. Ahmad Jazuli Utsman (Ploso, Kediri).',
      'Pada masa pendudukan tentara Jepang, bangunan fisik Pondok Pesantren Sono mengalami kehancuran akibat situasi perang. Kendati bangunannya tidak lagi berdiri utuh, area pemakaman para muassis (pendiri) terus dijaga oleh keluarga dzurriyah dan masyarakat Sidokerto—bahkan garis keturunan ulama Sono ini melahirkan wali masyhur Sidoarjo, Kiai Ali Mas’ud (Mbah Ud Pagerwojo).',
    ],
    pullQuote:
      'Pondok Sono di Desa Sidokerto bukan sekadar situs ziarah lokal, melainkan mata air sanad keilmuan ulama Nusantara yang melahirkan para pendiri pesantren besar di Indonesia.',
    pullQuoteAttribution: 'Ringkasan Arsip Sejarah & Penelusuran Tokoh Sono, Buduran, Sidoarjo',
    revitalizationNote:
      'Revitalisasi besar Kompleks Makam Aulia Sono diawali peletakan batu pertama pada 31 Agustus 2022 (5 Shafar 1444 H) oleh Kepala Staf Angkatan Darat Jenderal TNI Dr. Dudung Abdurachman dan diresmikan pada Mei 2023 bersama Pemprov Jawa Timur serta Pemkab Sidoarjo seluas ±3.956 m². Area makam ditata terpisah dari asrama militer dengan gerbang bata ekspos, Masjid Miftakhul Jannah, pendopo peziarah, serta area parkir luas.',
    visitingHours: 'Terbuka setiap hari 24 jam bagi peziarah (Ramai khusus setiap malam Jumat & Bulan Ramadan).',
    etiquetteRules: [
      'Berpakaian sopan, rapi, dan menutup aurat saat memasuki area gerbang Cagar Budaya Makam Aulia Sono.',
      'Menjaga ketenangan, kekhusyukan doa/tahlil, dan tidak merusak struktur bata ekspos maupun nisan bersejarah.',
      'Memarkirkan kendaraan pribadi atau bus rombongan di area parkir resmi pendopo peziarah yang telah disediakan.',
      'Menjaga kebersihan lingkungan kompleks makam dan area Masjid Miftakhul Jannah.',
    ],
    figures: [
      {
        id: 'fig-1',
        name: 'KH. Muhayyin',
        relation: 'Pendiri Pondok Pesantren Ummul Ulum (Sono)',
        era: 'Abad ke-18 – 19 M',
        description:
          'Ulama kharismatik perintis dakwah dan pendidikan kitab alat (nahwu-shorof) di Dusun Sono, Desa Sidokerto. Nasabnya bersambung hingga Sunan Gunung Jati dan Sunan Ampel.',
      },
      {
        id: 'fig-2',
        name: 'Nyai Hj. Asfiyah',
        relation: 'Istri KH. Muhayyin · Putri KH. Zainal Abidin Tambaksumur',
        era: 'Abad ke-18 – 19 M',
        description:
          'Pendamping setia dakwah KH. Muhayyin dalam membina santri dan membangun tradisi keilmuan keluarga besar ulama Sono.',
      },
      {
        id: 'fig-3',
        name: 'KH. Abu Manshur & KH. Zarkasyi',
        relation: 'Putra-putra KH. Muhayyin',
        era: 'Generasi Kedua Pondok Sono',
        description:
          'Penerus estafet pengajaran ilmu sharaf dan kepemimpinan di Pondok Sono. KH. Zarkasyi merupakan kakek dari waliyullah Kiai Ali Mas’ud (Mbah Ud Pagerwojo).',
      },
      {
        id: 'fig-4',
        name: 'KH. Muhammad Said bin Zarkasyi',
        relation: 'Cucu KH. Muhayyin · Ayahanda Mbah Ud Pagerwojo',
        era: 'Generasi Ketiga Pondok Sono',
        description:
          'Dimakamkan dalam satu kompleks utama bersama para ulama sepuh Sono serta menjadi penyambung garis dzurriyah menuju Kiai Ali Mas’ud (Mbah Ud).',
      },
      {
        id: 'fig-5',
        name: 'KH. Ma’shum Ahmad',
        relation: 'Cicit / Dzurriyah KH. Muhayyin',
        era: 'Keturunan Pesantren Sono',
        description:
          'Salah satu sesepuh keturunan (dzurriyah) Pondok Pesantren Sono yang turut dimakamkan di dalam kompleks utama Makam Aulia Sono.',
      },
    ],
    routes: [
      {
        id: 'route-tol',
        origin: 'Dari Gerbang Tol Sidoarjo / Surabaya–Gempol',
        duration: '± 15–20 menit',
        distance: '± 6,5 km',
        steps: [
          'Keluar dari Gerbang Tol Sidoarjo menuju arah Alun-alun / Jl. Pahlawan ke utara menuju Jalan Raya Buduran (Jl. HR. Moch. Mangundiprojo).',
          'Pastikan tujuan peta mengarah ke Kecamatan Buduran, Kabupaten Sidoarjo (bukan Sidokerto Mojowarno, Jombang).',
          'Setelah melewati area Museum Mpu Tantular / sebelum Jembatan Layang Buduran, belok kiri ke arah barat (± 1 km) masuk kawasan Jl. Kesatrian / Jl. Sono Indah, Dusun Sono.',
          'Ikuti papan penunjuk resmi menuju Gerbang Cagar Budaya Kompleks Makam Aulia Sono (RT 01/RW 05, Dusun Sono).',
        ],
      },
      {
        id: 'route-bungurasih',
        origin: 'Dari Terminal Purabaya (Bungurasih) / Bandara Juanda',
        duration: '± 25–30 menit',
        distance: '± 12–14 km',
        steps: [
          'Ambil jalur arteri Ahmad Yani – Gedangan – Buduran ke arah selatan menuju Sidoarjo Kota.',
          'Sesampainya di Kecamatan Buduran (area Pabrik Maspion / Balai Kecamatan Buduran), lanjut ke selatan melewati Jembatan Layang Buduran lalu belok kanan ke arah barat masuk Jl. Kesatrian / Dusun Sono.',
          'Bus rombongan ziarah berukuran besar dapat mengakses jalur menuju area parkir khusus Pendopo Peziarah Makam Aulia Sono.',
        ],
      },
      {
        id: 'route-stasiun',
        origin: 'Dari Stasiun Sidoarjo atau Stasiun Buduran',
        duration: '± 10–15 menit',
        distance: '± 3,8 km',
        steps: [
          'Dari Stasiun Sidoarjo bergerak ke arah utara melalui Jl. Gajah Mada atau Jl. Diponegoro menuju Buduran.',
          'Masuk ke jalan poros Desa Sidokerto menuju Dusun Sono (sekitar 10 menit menggunakan kendaraan roda dua maupun roda empat).',
          'Tersedia akses transportasi daring dan angkutan lokal langsung hingga gerbang pendopo.',
        ],
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        accessionCode: 'ARSIP 01 · CAGAR BUDAYA',
        title: 'Gerbang Bata Ekspos Kompleks Makam Aulia Sono',
        caption:
          'Gerbang candi bentar bata ekspos khas Jawa Timur yang menjadi pintu utama menuju Pendopo Peziarah, Makam Aulia Sono, dan Masjid Miftakhul Jannah.',
        category: 'Cagar Budaya',
        imageUrl: '/assets/sidokerto/gerbang_makam_aulia_sono.jpg',
        dateLabel: 'Revitalisasi 2023',
        isTemplate: false,
      },
      {
        id: 'gal-2',
        accessionCode: 'ARSIP 02 · CAGAR BUDAYA',
        title: 'Kompleks Pusara KH. Muhayyin & Para Aulia Sono',
        caption:
          'Deretan makam utama para muassis Pondok Sono: KH. Zarkasi, KH. Ma’shum Ahmad, KH. Muhayyin, Nyai Hj. Asfiyah, KH. Abu Manshur, dan KH. Said.',
        category: 'Cagar Budaya',
        imageUrl: '/assets/sidokerto/area_makam_aulia_sono.jpg',
        dateLabel: 'Kompleks Utama',
        isTemplate: false,
      },
      {
        id: 'gal-3',
        accessionCode: 'ARSIP 03 · FASILITAS',
        title: 'Area Parkir Luas & Pendopo Peziarah Dusun Sono',
        caption:
          'Halaman parkir paving luas bagi kendaraan roda empat maupun bus rombongan peziarah yang menghadap langsung ke gerbang dan pendopo.',
        category: 'Fasilitas Peziarah',
        imageUrl: '/assets/sidokerto/pendopo_parkir_makam_sono.jpg',
        dateLabel: 'Dokumentasi 2026',
        isTemplate: false,
      },
      {
        id: 'gal-4',
        accessionCode: 'ARSIP 04 · FASILITAS',
        title: 'Masjid Miftakhul Jannah Kompleks Makam Sono',
        caption:
          'Masjid berarsitektur bata merah di sisi gerbang makam yang dilengkapi area wudhu dan beranda nyaman bagi jamaah serta peziarah.',
        category: 'Fasilitas Peziarah',
        imageUrl: '/assets/sidokerto/masjid_miftakhul_jannah_sono.jpg',
        dateLabel: 'Fasilitas Ibadah',
        isTemplate: false,
      },
      {
        id: 'gal-5',
        accessionCode: 'ARSIP 05 · ARSIP SEJARAH',
        title: 'Prasasti Peletakan Batu Pertama Revitalisasi (2022)',
        caption:
          'Prasasti batu granit bertanggal Sidoarjo, 31 Agustus 2022 yang menandai dimulainya penataan kawasan wisata religi Makam Auliya’ Sono.',
        category: 'Arsip Sejarah',
        imageUrl: '/assets/sidokerto/prasasti_revitalisasi_sono.jpg',
        dateLabel: '31 Agustus 2022',
        isTemplate: false,
      },
      {
        id: 'gal-6',
        accessionCode: 'ARSIP 06 · ARSIP SEJARAH',
        title: 'Gapura Salam Ziarah & Pelataran Tahlil',
        caption:
          'Pintu gerbang hijau berkaligrafi hadits salam ziarah kubur yang menghubungkan pendopo pembacaan tahlil dengan area pusara utama.',
        category: 'Arsip Sejarah',
        imageUrl: '/assets/sidokerto/gapura_doa_makam_sono.jpg',
        dateLabel: 'Kompleks Ziarah',
        isTemplate: false,
      },
      {
        id: 'gal-7',
        accessionCode: 'ARSIP 07 · PEMERINTAHAN',
        title: 'Kantor Kepala Desa Sidokerto (Jl. Sono Indah No. 17)',
        caption:
          'Tampak depan Kantor Kepala Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo beserta pendopo pelayanan dan gerai BUMDes Harapan Sejahtera.',
        category: 'Pemerintahan',
        imageUrl: '/assets/sidokerto/balai_desa_sidokerto.jpg',
        dateLabel: 'Balai Desa',
        isTemplate: false,
      },
      {
        id: 'gal-8',
        accessionCode: 'ARSIP 08 · PEMERINTAHAN',
        title: 'Ruang Pelayanan & Arsip Potret Kepala Desa',
        caption:
          'Pintu masuk Ruang Pelayanan Balai Desa Sidokerto yang mengabadikan potret para Kepala Desa Sidokerto dari masa ke masa.',
        category: 'Pemerintahan',
        imageUrl: '/assets/sidokerto/ruang_pelayanan_sidokerto.jpg',
        dateLabel: 'Arsip Balai Desa',
        isTemplate: false,
      },
    ],
    updatedAt: '2026-12-13T18:30:00.000Z',
  },
  announcements: [
    {
      id: 'ann-1',
      title: 'Aktivasi Modul Statistik Wilayah & Revitalisasi Portal Desa Sidokerto Buduran',
      category: 'Statistik',
      publishedDate: '2026',
      summary:
        'Pemerintah Desa Sidokerto bersama tim Studi Independen Teknik Informatika UNESA mengaktifkan modul statistik 3 Dusun (Sono, Klanggri, Tlogo) serta optimasi pencarian lokal menuju Kabupaten Sidoarjo.',
      content:
        'Sebagai bagian dari penguatan citra digital wilayah dan keterbukaan informasi publik sesuai UU Nomor 6 Tahun 2014 tentang Desa, modul statistik wilayah pada portal resmi kini menampilkan data 3 Dusun (Sono, Klanggri, Tlogo), RW, RT, serta profil wilayah Desa Sidokerto. Langkah ini sekaligus menegaskan identitas Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo (kode wilayah 35.15.15.2003) agar masyarakat dan peziarah luar kota tidak keliru dengan wilayah lain di mesin pencari.',
      author: 'Pemerintah Desa & Tim UNESA',
      isFeatured: true,
    },
    {
      id: 'ann-2',
      title: 'Panduan Resmi Kunjungan Rombongan Peziarah Kompleks Makam Aulia Sono',
      category: 'Wisata Religi',
      publishedDate: '2026',
      summary:
        'Informasi rute bagi bus rombongan peziarah luar kota menuju Dusun Sono, Desa Sidokerto, Kec. Buduran, lengkap dengan fasilitas parkir dan pendopo.',
      content:
        'Bagi rombongan peziarah dari luar Kabupaten Sidoarjo yang hendak berziarah ke Makam KH. Muhayyin dan para Aulia Sono, silakan menggunakan rute resmi melalui Gerbang Tol Sidoarjo atau jalur arteri Buduran. Area parkir bus dan pendopo peziarah telah tersedia secara terbuka di kawasan Dusun Sono, Desa Sidokerto.',
      author: 'Pengelola Wisata Religi Dusun Sono',
      isFeatured: false,
    },
    {
      id: 'ann-3',
      title: 'Jadwal Layanan Administrasi Kependudukan & Surat Keterangan Warga',
      category: 'Layanan Warga',
      publishedDate: '2026',
      summary:
        'Pelayanan tatap muka di Kantor Desa Sidokerto (Jl. Sono Indah No. 17) dibuka Senin–Kamis pukul 08.00–15.30 WIB dan Jumat pukul 08.00–14.00 WIB dengan membawa surat pengantar RT/RW setempat.',
      content:
        'Warga Desa Sidokerto yang mengurus surat pengantar KTP, Kartu Keluarga, surat keterangan domisili, maupun administrasi pertanahan dapat datang langsung ke Kantor Desa pada hari Senin–Kamis pukul 08.00–15.30 WIB dan Jumat pukul 08.00–14.00 WIB. Warga juga dapat menanyakan informasi awal kapan saja melalui Asisten Digital Desa 24 jam.',
      author: 'Pelayanan Desa Sidokerto',
      isFeatured: false,
    },
  ],
  inquiries: [],
};

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
  }
}

function loadDefaults(): any {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'server', 'defaults.json'), 'utf-8'));
  } catch {
    return null;
  }
}

// Melengkapi field baru (statistik kependudukan, fasilitas dusun, Mpu Tantular, rute barat)
// pada database lama tanpa menimpa data yang sudah diisi admin.
function applyDefaults(db: DatabaseSchema): DatabaseSchema {
  const D = loadDefaults();
  if (!D) return db;
  const st = db.stats as any;
  st.neighborDesaCount ??= D.neighborDesaCount;
  st.neighborKelurahanCount ??= D.neighborKelurahanCount;
  st.population ??= D.population;
  for (const d of st.dusunList as any[]) {
    d.facilities ??= D.facilities[d.id] ?? { sd: [], tps: [], pasar: [], lainnya: [] };
    d.facilities.lainnya ??= D.facilities[d.id]?.lainnya ?? [];
  }
  // Sinkronisasi sekali jalan untuk database lama: total RT = 40 (RT tambahan di Dusun Sono),
  // jam layanan pada pengumuman, dan catatan wilayah tanpa tanda kurung.
  if (!st.rtSynced) {
    const sono = (st.dusunList as any[]).find((d) => d.id === 'dusun-sono');
    const sumRt = (st.dusunList as any[]).reduce((a, d) => a + Number(d.rtCount || 0), 0);
    if (sono && sumRt === 39) sono.rtCount = Number(sono.rtCount) + 1;
    st.totalRt = (st.dusunList as any[]).reduce((a, d) => a + Number(d.rtCount || 0), 0);
    if (typeof st.statsStatusNote === 'string') st.statsStatusNote = st.statsStatusNote.replace('39 RT', '40 RT');
    for (const d of st.dusunList as any[]) {
      if (typeof d.notes === 'string') d.notes = d.notes.replace('Balai Desa (Jl. Sono Indah No. 17),', 'Balai Desa di Jl. Sono Indah No. 17,');
    }
    for (const a of db.announcements as any[]) {
      if (typeof a.summary === 'string') {
        a.summary = a.summary.replace(
          'dibuka setiap Senin hingga Jumat dengan',
          'dibuka Senin–Kamis pukul 08.00–15.30 WIB dan Jumat pukul 08.00–14.00 WIB dengan',
        );
      }
    }
    st.rtSynced = true;
  }
  const prof = db.profile as any;
  prof.structureChartUrl ??= '';
  if (!db.heritage.routes.some((r) => r.id === D.route.id || /Mojokerto/i.test(r.origin))) {
    db.heritage.routes.push(D.route);
  }
  return db;
}

export function readDb(): DatabaseSchema {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return applyDefaults(JSON.parse(raw) as DatabaseSchema);
}

export function writeDb(data: DatabaseSchema): void {
  ensureDbFile();
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}

export function getPublicPortalData(): PortalPublicData {
  const db = readDb();
  return {
    profile: db.profile,
    stats: db.stats,
    officials: [...db.officials].sort((a, b) => a.rankOrder - b.rankOrder),
    heritage: db.heritage,
    announcements: db.announcements,
  };
}

export function updateProfile(patch: Partial<VillageProfile>): VillageProfile {
  const db = readDb();
  db.profile = {
    ...db.profile,
    ...patch,
    boundaries: {
      ...db.profile.boundaries,
      ...(patch.boundaries ?? {}),
    },
    maps: {
      ...db.profile.maps,
      ...(patch.maps ?? {}),
    },
    seo: {
      ...db.profile.seo,
      ...(patch.seo ?? {}),
    },
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return db.profile;
}

export function updateStats(patch: Partial<TerritoryStats>): TerritoryStats {
  const db = readDb();
  const nextDusun = patch.dusunList ?? db.stats.dusunList;
  const computedRw = nextDusun.reduce((acc, d) => acc + Number(d.rwCount || 0), 0);
  const computedRt = nextDusun.reduce((acc, d) => acc + Number(d.rtCount || 0), 0);

  db.stats = {
    ...db.stats,
    ...patch,
    dusunList: nextDusun,
    totalDusun: patch.totalDusun ?? nextDusun.length,
    totalRw: patch.totalRw ?? computedRw,
    totalRt: patch.totalRt ?? computedRt,
    lastValidatedAt: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
  writeDb(db);
  return db.stats;
}

export function addOfficial(payload: Omit<VillageOfficial, 'id'>): VillageOfficial {
  const db = readDb();
  const item: VillageOfficial = {
    ...payload,
    id: `off-${Date.now()}`,
  };
  db.officials.push(item);
  writeDb(db);
  return item;
}

export function updateOfficial(id: string, patch: Partial<VillageOfficial>): VillageOfficial | null {
  const db = readDb();
  const idx = db.officials.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  db.officials[idx] = { ...db.officials[idx], ...patch, id };
  writeDb(db);
  return db.officials[idx];
}

export function deleteOfficial(id: string): boolean {
  const db = readDb();
  const before = db.officials.length;
  db.officials = db.officials.filter((o) => o.id !== id);
  if (db.officials.length === before) return false;
  writeDb(db);
  return true;
}

export function updateHeritage(patch: Partial<HeritageContent>): HeritageContent {
  const db = readDb();
  db.heritage = {
    ...db.heritage,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return db.heritage;
}

export function addGalleryItem(item: Omit<HeritageContent['gallery'][number], 'id'>) {
  const db = readDb();
  const created = {
    ...item,
    id: `gal-${Date.now()}`,
  };
  db.heritage.gallery.unshift(created);
  db.heritage.updatedAt = new Date().toISOString();
  writeDb(db);
  return created;
}

export function updateGalleryItem(
  id: string,
  patch: Partial<HeritageContent['gallery'][number]>,
): HeritageContent['gallery'][number] | null {
  const db = readDb();
  const idx = db.heritage.gallery.findIndex((g) => g.id === id);
  if (idx === -1) return null;
  db.heritage.gallery[idx] = { ...db.heritage.gallery[idx], ...patch, id };
  db.heritage.updatedAt = new Date().toISOString();
  writeDb(db);
  return db.heritage.gallery[idx];
}

export function deleteGalleryItem(id: string): boolean {
  const db = readDb();
  const before = db.heritage.gallery.length;
  db.heritage.gallery = db.heritage.gallery.filter((g) => g.id !== id);
  if (db.heritage.gallery.length === before) return false;
  db.heritage.updatedAt = new Date().toISOString();
  writeDb(db);
  return true;
}

export function addAnnouncement(item: Omit<AnnouncementItem, 'id'>): AnnouncementItem {
  const db = readDb();
  const created: AnnouncementItem = {
    ...item,
    id: `ann-${Date.now()}`,
  };
  db.announcements.unshift(created);
  writeDb(db);
  return created;
}

export function updateAnnouncement(id: string, patch: Partial<AnnouncementItem>): AnnouncementItem | null {
  const db = readDb();
  const idx = db.announcements.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.announcements[idx] = { ...db.announcements[idx], ...patch, id };
  writeDb(db);
  return db.announcements[idx];
}

export function deleteAnnouncement(id: string): boolean {
  const db = readDb();
  const before = db.announcements.length;
  db.announcements = db.announcements.filter((a) => a.id !== id);
  if (db.announcements.length === before) return false;
  writeDb(db);
  return true;
}

export function listInquiries(): InquiryItem[] {
  return readDb().inquiries;
}

export function createInquiry(payload: Omit<InquiryItem, 'id' | 'status' | 'createdAt'>): InquiryItem {
  const db = readDb();
  const item: InquiryItem = {
    ...payload,
    id: `inq-${Date.now()}`,
    status: 'Baru',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(item);
  writeDb(db);
  return item;
}

export function updateInquiryStatus(id: string, status: InquiryItem['status']): InquiryItem | null {
  const db = readDb();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.inquiries[idx].status = status;
  writeDb(db);
  return db.inquiries[idx];
}

export function deleteInquiry(id: string): boolean {
  const db = readDb();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  if (db.inquiries.length === before) return false;
  writeDb(db);
  return true;
}
