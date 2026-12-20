import {
  AspectRatioId,
  BackgroundPatternId,
  PhotoFilterId,
  PosterFontStyle,
  TemplateCategory,
  TemplateDefinition,
  TemplateLayoutId,
} from '../types';
import { THEMED_GENERATED_PHOTOS } from './themedTemplates';

const P = THEMED_GENERATED_PHOTOS;

type TopicEntry = {
  slug: string;
  label: string;
  insight: string; // unique topic-specific sentence/fact
  place: string;
  org: string;
  photo: string;
};

type DomainPack = {
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  palettes: string[];
  patterns: BackgroundPatternId[];
  fonts: PosterFontStyle[];
  filters: PhotoFilterId[];
  topics: TopicEntry[];
};

const ANGLES: {
  id: string;
  badge: string;
  titleFn: (t: TopicEntry) => string;
  subFn: (t: TopicEntry) => string;
  ctaFn: (t: TopicEntry) => string;
  layoutPool: TemplateLayoutId[];
  ratioPool: AspectRatioId[];
  kickerPrefix: string;
  dateHint: string;
  timeHint: string;
  priceHint?: string;
}[] = [
  {
    id: 'edukasi',
    badge: 'Panduan',
    titleFn: (t) => `Panduan Lengkap ${t.label}`,
    subFn: (t) => `${t.insight} Pelajari langkah praktis dan ringkasan utamanya bersama ${t.org}.`,
    ctaFn: (t) => `Simpan Info ${t.label}`,
    layoutPool: ['pengumuman_resmi', 'adiwiyata_sampah', 'ppdb_rekrutmen'],
    ratioPool: ['4:5', 'A4', 'A3'],
    kickerPrefix: 'Edukasi & Literasi',
    dateHint: 'Edisi 2026',
    timeHint: 'Baca 3 Menit',
  },
  {
    id: 'event',
    badge: 'Acara',
    titleFn: (t) => `Festival & Kelas ${t.label}`,
    subFn: (t) => `Hadir langsung untuk berbagi pengalaman seputar ${t.label.toLowerCase()}. ${t.insight}`,
    ctaFn: () => 'Daftar Peserta Sekarang',
    layoutPool: ['osis_event', 'magazine_cover', 'welcome_end'],
    ratioPool: ['4:5', '16:9', 'A2', 'A1'],
    kickerPrefix: 'Agenda Spesial',
    dateHint: 'Sabtu, Bulan Ini',
    timeHint: '09.00 – 14.00 WIB',
  },
  {
    id: 'kutipan',
    badge: 'Inspirasi',
    titleFn: (t) => `Wawasan Utama: ${t.label}`,
    subFn: (t) => `"${t.insight}" — Catatan kurasi dari ${t.org} di ${t.place}.`,
    ctaFn: (t) => `Bagikan Pesan ${t.label}`,
    layoutPool: ['brutalist_quote', 'retro_polaroid', 'ucapan_hari_besar'],
    ratioPool: ['1:1', '9:16', 'A3', 'A0'],
    kickerPrefix: 'Kutipan & Refleksi',
    dateHint: 'Seri Inspirasi',
    timeHint: 'Arsip Digital',
  },
  {
    id: 'promo',
    badge: 'Layanan',
    titleFn: (t) => `Layanan & Program ${t.label}`,
    subFn: (t) => `Solusi rapi dan terpercaya untuk kebutuhan ${t.label.toLowerCase()} di ${t.place}. ${t.insight}`,
    ctaFn: () => 'Hubungi & Pesan Cepat',
    layoutPool: ['kantin_promo', 'menu_board', 'ppdb_rekrutmen'],
    ratioPool: ['1:1', '4:5', '3:1', 'A4'],
    kickerPrefix: 'Info Layanan Resmi',
    dateHint: 'Buka Setiap Hari',
    timeHint: '08.00 – 17.00 WIB',
    priceHint: 'Terjangkau',
  },
  {
    id: 'kampanye',
    badge: 'Gerakan',
    titleFn: (t) => `Aksi Bersama ${t.label}`,
    subFn: (t) => `Ajak teman, keluarga, dan warga ${t.place} ikut mendukung gerakan ${t.label.toLowerCase()}. ${t.insight}`,
    ctaFn: () => 'Ikut Bergabung Hari Ini',
    layoutPool: ['anti_bullying', 'magazine_cover', 'split_versus'],
    ratioPool: ['9:16', '16:9', 'A2', 'A1'],
    kickerPrefix: 'Kampanye Nusantara',
    dateHint: 'Gerakan 2026',
    timeHint: 'Terbuka Umum',
  },
];

const PACKS: DomainPack[] = [
  {
    category: 'seni',
    categoryLabel: 'Seni & Budaya',
    palettes: ['maroon-kampus', 'peta-klasik', 'senja-volcano', 'grafit-tegas'],
    patterns: ['paper_grain', 'geo_bauhaus', 'sunburst', 'botanical_leaves'],
    fonts: ['editorial', 'display', 'condensed'],
    filters: ['warm', 'contrast', 'fade', 'none'],
    topics: [
      { slug: 'batik_tulis', label: 'Batik Tulis Nusantara', insight: 'Setiap goresan malam canting merekam doa dan identitas daerah asal pengrajin.', place: 'Solo & Pekalongan', org: 'Sanggar Batik Warisan', photo: P.batik },
      { slug: 'lukis_kanvas', label: 'Seni Lukis Kanvas', insight: 'Warna akrilik dan sapuan kuas bebas menyalurkan emosi tanpa batas kata.', place: 'Galeri Seni Rupa', org: 'Komunitas Perupa Muda', photo: P.art },
      { slug: 'tari_tradisi', label: 'Tari Tradisional Daerah', insight: 'Gerak lentur dan ritme gamelan menjaga kisah leluhur tetap hidup di panggung modern.', place: 'Pendopo Budaya', org: 'Sanggar Tari Nusantara', photo: P.batik },
      { slug: 'teater_panggung', label: 'Teater & Seni Peran', insight: 'Latihan vokal dan improvisasi melatih keberanian berekspresi di depan publik.', place: 'Gedung Kesenian', org: 'Kelompok Teater Pelajar', photo: P.art },
      { slug: 'musik_akustik', label: 'Pentas Musik Akustik', insight: 'Perpaduan petikan gitar hangat dan lirik jujur menciptakan suasana akrab di senja hari.', place: 'Panggung Taman', org: 'Kolektif Musik Kampus', photo: P.music },
      { slug: 'anyaman_rotan', label: 'Kerajinan Anyaman Rotan', insight: 'Tangan terampil perajin lokal mengubah serat alam menjadi karya bernilai ekonomi tinggi.', place: 'Sentra Kriya Desa', org: 'Asosiasi Pengrajin Lokal', photo: P.batik },
      { slug: 'wayang_kulit', label: 'Apresiasi Wayang Kulit', insight: 'Bayangan layar kelir sarat pesan kebijaksanaan hidup, kepemimpinan, dan persaudaraan.', place: 'Balai Budaya Kota', org: 'Paguyuban Dalang Muda', photo: P.batik },
      { slug: 'fotografi_jalan', label: 'Fotografi Jalanan', insight: 'Sudut cahaya sederhana mampu menangkap kisah sehari-hari kota yang sering terlewat.', place: 'Kota Tua & Pasar', org: 'Klub Lensa Nusantara', photo: P.art },
      { slug: 'kaligrafi_khat', label: 'Seni Kaligrafi & Tipografi', insight: 'Keseimbangan proporsi huruf melahirkan ketenangan visual yang bernilai estetika tinggi.', place: 'Studio Aksara', org: 'Forum Kaligrafi Kreatif', photo: P.art },
      { slug: 'puisi_sastra', label: 'Malam Baca Puisi', insight: 'Rangkaian diksi sederhana sanggup menyuarakan harapan, kritik sosial, dan kenangan.', place: 'Ruang Sastra Terbuka', org: 'Komunitas Penulis Muda', photo: P.music },
      { slug: 'pameran_kriya', label: 'Pameran Kriya Kontemporer', insight: 'Kolaborasi material alam dan desain modern membuka pasar kreatif hingga mancanegara.', place: 'Hall Pameran Utama', org: 'Kurator Kriya Indonesia', photo: P.art },
      { slug: 'desain_grafis', label: 'Dasar Desain Grafis', insight: 'Hierarki huruf, ruang kosong, dan kontras warna menentukan seberapa jelas pesan terbaca.', place: 'Studio Visual Digital', org: 'Komunitas Desainer Lokal', photo: P.art },
      { slug: 'ilustrasi_warna', label: 'Ilustrasi Karakter Lokal', insight: 'Kisah dongeng dan figur Nusantara siap tampil segar dalam format komik serta stiker.', place: 'Meja Gambar Kreatif', org: 'Kolektif Ilustrator ID', photo: P.art },
      { slug: 'animasi_pendek', label: 'Studio Animasi 2D', insight: 'Dua puluh empat bingkai per detik menghidupkan sketsa statis menjadi cerita bergerak.', place: 'Lab Multimedia Kreatif', org: 'Klub Animator Muda', photo: P.tech },
      { slug: 'film_dokumenter', label: 'Pemutaran Film Pendek', insight: 'Lensa kamera menjadi jembatan empati untuk menceritakan realitas masyarakat sekitar.', place: 'Aula Pemutaran Mini', org: 'Sineas Pelajar Mandiri', photo: P.music },
      { slug: 'festival_budaya', label: 'Festival Seni & Budaya', insight: 'Keberagaman lagu, pakaian adat, dan kuliner daerah merajut kebanggaan bersama.', place: 'Alun-Alun Kota', org: 'Dewan Kebudayaan Daerah', photo: P.batik },
      { slug: 'tenun_ikat', label: 'Tenun Ikat Tradisional', insight: 'Pewarna alami dari akar dan daun menghasilkan corak tenun yang tahan puluhan tahun.', place: 'Sentra Tenun Timur', org: 'Koperasi Penenun Mandiri', photo: P.batik },
      { slug: 'keramik_tanah', label: 'Workshop Keramik & Gerabah', insight: 'Putaran tanah liat mengajarkan kesabaran, ketelitian bentuk, dan rasa syukur berkarya.', place: 'Studio Tembikar Hangat', org: 'Rumah Seni Gerabah', photo: P.art },
    ],
  },
  {
    category: 'kesehatan',
    categoryLabel: 'Kesehatan & Posyandu',
    palettes: ['hijau-adiwiyata', 'nila-resmi', 'samudra-dalam', 'biru-osis'],
    patterns: ['dot_matrix', 'botanical_leaves', 'paper_grain', 'none'],
    fonts: ['display', 'condensed', 'mono'],
    filters: ['none', 'fade', 'contrast'],
    topics: [
      { slug: 'imunisasi_balita', label: 'Imunisasi Dasar Balita', insight: 'Vaksin lengkap melindungi buah hati dari penyakit berat sejak usia dini.', place: 'Posyandu Melati RW 04', org: 'Kader Posyandu & Puskesmas', photo: P.health },
      { slug: 'cegah_stunting', label: 'Pencegahan Stunting Anak', insight: 'Asupan protein hewani, ASI eksklusif, dan sanitasi bersih kunci tumbuh kembang optimal.', place: 'Balai Desa Sehat', org: 'Tim Gizi Masyarakat', photo: P.health },
      { slug: 'donor_darah', label: 'Aksi Donor Darah Rutin', insight: 'Satu kantong darah yang didonorkan dapat membantu menyelamatkan hingga tiga nyawa.', place: 'Unit Transfusi PMI', org: 'Relawan Kemanusiaan', photo: P.health },
      { slug: 'waspada_dbd', label: 'Gerakan 3M Plus DBD', insight: 'Menguras, menutup, dan mendaur ulang wadah air memutus siklus nyamuk demam berdarah.', place: 'Lingkungan Perumahan', org: 'Jumantik Warga Sehat', photo: P.health },
      { slug: 'cuci_tangan', label: 'Cuci Tangan 6 Langkah', insight: 'Air mengalir dan sabun selama 20 detik terbukti mencegah penularan kuman berbahaya.', place: 'Kantin & Toilet Umum', org: 'UKS & Promkes Sekolah', photo: P.health },
      { slug: 'isi_piringku', label: 'Gizi Seimbang Isi Piringku', insight: 'Setengah piring sayur dan buah ditambah lauk bergizi menjaga energi sepanjang hari.', place: 'Klinik Gizi Keluarga', org: 'Ahli Gizi Nusantara', photo: P.health },
      { slug: 'mental_health', label: 'Ruang Peduli Kesehatan Mental', insight: 'Bercerita saat lelah bukan tanda lemah, melainkan langkah berani menjaga diri sendiri.', place: 'Ruang Konseling Aman', org: 'Layanan Konselor Sebaya', photo: P.health },
      { slug: 'senam_lansia', label: 'Senam Sehat Lansia', insight: 'Peregangan ringan setiap pagi membantu menjaga sendi lentur, jantung kuat, dan suasana hati.', place: 'Halaman Balai RW', org: 'Komunitas Lansia Bugar', photo: P.health },
      { slug: 'cek_tensi_gula', label: 'Pemeriksaan Tensi & Gula Darah', insight: 'Deteksi dini hipertensi dan diabetes memudahkan pencegahan sebelum komplikasi muncul.', place: 'Klinik Pratama Sehat', org: 'Tenaga Medis Puskesmas', photo: P.health },
      { slug: 'kesehatan_gigi', label: 'Sikat Gigi Pagi & Malam', insight: 'Periksa gigi tiap enam bulan menjaga senyum sehat bebas karies pada anak dan dewasa.', place: 'Poli Gigi Ramah Anak', org: 'Persatuan Dokter Gigi', photo: P.health },
      { slug: 'apotek_siaga', label: 'Layanan Apotek & Konsultasi Obat', insight: 'Selalu gunakan antibiotik sesuai resep dokter dan periksa tanggal kedaluwarsa obat.', place: 'Apotek Sehat Mandiri', org: 'Apoteker Penanggung Jawab', photo: P.health },
      { slug: 'bebas_asap_rokok', label: 'Kawasan Tanpa Asap Rokok', insight: 'Udara bersih di sekitar sekolah dan taman melindungi paru-paru generasi masa depan.', place: 'Area Publik & Sekolah', org: 'Satgas Kawasan Sehat', photo: P.health },
      { slug: 'hidrasi_air', label: 'Cukup Minum Air Putih', insight: 'Delapan gelas air bersih setiap hari membantu fokus belajar dan kerja ginjal tetap ringan.', place: 'Meja Kerja & Kelas', org: 'Kampanye Hidup Segar', photo: P.health },
      { slug: 'posyandu_remaja', label: 'Jadwal Posyandu Remaja', insight: 'Cek tinggi badan, kadar Hb bebas anemia, serta edukasi gizi seimbang bagi pelajar.', place: 'Aula Remaja Sehat', org: 'Kader Kesehatan Remaja', photo: P.health },
      { slug: 'ibu_hamil_sehat', label: 'Kelas Ibu Hamil Sehat', insight: 'Pemeriksaan kehamilan rutin dan tablet tambah darah mendukung persalinan aman.', place: 'Ruang KIA Puskesmas', org: 'Bidan Desa & Tim Medis', photo: P.health },
      { slug: 'p3k_darurat', label: 'Kotak P3K & Pertolongan Pertama', insight: 'Penanganan cepat pada luka ringan dan pingsan mencegah risiko cedera lebih lanjut.', place: 'Pos UKS & Kantor', org: 'Korps Relawan PMR', photo: P.health },
      { slug: 'tidur_berkualitas', label: 'Pola Tidur Cukup 8 Jam', insight: 'Istirahat malam teratur memperkuat daya ingat, imunitas tubuh, dan kendali emosi.', place: 'Panduan Keluarga', org: 'Forum Dokter Edukasi', photo: P.health },
      { slug: 'gaya_hidup_aktif', label: 'Bergerak Aktif 30 Menit', insight: 'Berjalan kaki, bersepeda, atau naik tangga mengurangi stres serta risiko penyakit kronis.', place: 'Taman Kota Hijau', org: 'Gerakan Masyarakat Sehat', photo: P.health },
    ],
  },
  {
    category: 'teknologi',
    categoryLabel: 'Teknologi & Karier',
    palettes: ['grafit-tegas', 'angkasa-nebula', 'biru-osis', 'nila-resmi'],
    patterns: ['blueprint_grid', 'dot_matrix', 'diagonal_stripes', 'starfield'],
    fonts: ['mono', 'condensed', 'display'],
    filters: ['contrast', 'none', 'mono'],
    topics: [
      { slug: 'coding_web', label: 'Bootcamp Web & Coding', insight: 'Membangun halaman interaktif dari HTML, CSS, hingga TypeScript membuka peluang karier global.', place: 'Lab Komputer Utama', org: 'Komunitas Developer ID', photo: P.tech },
      { slug: 'keamanan_siber', label: 'Literasi Keamanan Siber', insight: 'Aktifkan verifikasi dua langkah dan kenali tautan phishing sebelum mengisi data pribadi.', place: 'Seminar Online Nasional', org: 'Tim Edukasi Cyber Safe', photo: P.tech },
      { slug: 'literasi_data', label: 'Analisis Data & Spreadsheet', insight: 'Kemampuan membaca tabel, grafik, dan angka membuat keputusan usaha jauh lebih terarah.', place: 'Ruang Pelatihan Digital', org: 'Akademi Data Terbuka', photo: P.tech },
      { slug: 'ui_ux_dasar', label: 'Desain UI/UX Pemula', insight: 'Produk digital yang nyaman lahir dari empati mendengar kesulitan pengguna sehari-hari.', place: 'Coworking Space Kota', org: 'Forum Desainer Produk', photo: P.tech },
      { slug: 'robotika_arduino', label: 'Klub Robotika & IoT', insight: 'Sensor sederhana dan mikrokontroler dapat membantu irigasi kebun serta lampu hemat energi.', place: 'Bengkel Sains & Elektro', org: 'Ekskul Robotika Muda', photo: P.tech },
      { slug: 'jaringan_komputer', label: 'Praktik Jaringan Komputer', insight: 'Konfigurasi router rapi dan manajemen bandwidth memastikan koneksi kantor selalu stabil.', place: 'Lab TKJ & Server', org: 'Himpunan Teknisi Muda', photo: P.tech },
      { slug: 'portofolio_karier', label: 'Membangun Portofolio Kerja', insight: 'Tiga studi kasus nyata jauh lebih meyakinkan rekruter dibanding daftar teori panjang.', place: 'Aula Karier Kampus', org: 'Pusat Pengembangan Karier', photo: P.tech },
      { slug: 'cv_interview', label: 'Bedah CV & Simulasi Interview', insight: 'Gunakan angka hasil kerja konkret dan jawab pertanyaan dengan struktur ringkas serta jujur.', place: 'Ruang Seminar Karier', org: 'Komunitas HR Edukasi', photo: P.campus },
      { slug: 'beasiswa_studi', label: 'Info Beasiswa Dalam & Luar Negeri', insight: 'Siapkan esai tujuan belajar, surat rekomendasi, dan sertifikat bahasa sejak enam bulan sebelumnya.', place: 'Auditorium Pendidikan', org: 'Forum Penerima Beasiswa', photo: P.campus },
      { slug: 'magang_industri', label: 'Program Magang & Praktik Kerja', insight: 'Pengalaman proyek nyata selama kuliah mempercepat adaptasi saat terjun ke dunia kerja.', place: 'Bursa Kerja Digital', org: 'Jaringan Alumni Kampus', photo: P.campus },
      { slug: 'wirausaha_digital', label: 'Bisnis Online & Pemasaran Digital', insight: 'Foto produk jujur, deskripsi jelas, dan layanan cepat meningkatkan kepercayaan pembeli online.', place: 'Studio Bisnis Kreatif', org: 'Asosiasi UMKM Digital', photo: P.tech },
      { slug: 'podcast_edukasi', label: 'Produksi Podcast & Audio', insight: 'Mikrofon jernih dan naskah terstruktur membuat obrolan bermanfaat nyaman didengar di perjalanan.', place: 'Studio Rekaman Mini', org: 'Kreator Audio Nusantara', photo: P.tech },
      { slug: 'cloud_server', label: 'Pengenalan Cloud Computing', insight: 'Server awan memungkinkan aplikasi kecil melayani ribuan pengguna tanpa membeli rak fisik.', place: 'Kelas Arsitektur IT', org: 'Komunitas Cloud Lokal', photo: P.tech },
      { slug: 'aplikasi_mobile', label: 'Pembuatan Aplikasi Mobile', insight: 'Aplikasi ringan dan hemat kuota jauh lebih disukai pengguna smartphone di seluruh daerah.', place: 'Hub Inovasi Kampus', org: 'Developer Mobile Club', photo: P.tech },
      { slug: 'hackathon_lokal', label: 'Hackathon Inovasi Daerah', insight: 'Dua puluh empat jam kolaborasi lintas disiplin untuk menciptakan solusi masalah kota sekitar.', place: 'Technopark Kota', org: 'Inkubator Startup Muda', photo: P.tech },
      { slug: 'freelance_kreatif', label: 'Panduan Karier Freelancer', insight: 'Kontrak tertulis, jadwal revisi jelas, dan disiplin waktu menjaga reputasi jangka panjang.', place: 'Webinar Akhir Pekan', org: 'Serikat Pekerja Kreatif', photo: P.tech },
      { slug: 'startup_lokal', label: 'Inkubasi Startup & Pitch Deck', insight: 'Mulai dari masalah nyata yang dirasakan pelanggan, validasi cepat, lalu tingkatkan skala.', place: 'Ruang Presentasi Hub', org: 'Mentor Bisnis Muda', photo: P.tech },
      { slug: 'desain_3d', label: 'Modeling 3D & Render Visual', insight: 'Visual tiga dimensi membantu arsitek, desainer produk, dan animator mempresentasikan ide.', place: 'Lab Komputer Grafis', org: 'Studio 3D Nusantara', photo: P.tech },
    ],
  },
  {
    category: 'komunitas',
    categoryLabel: 'Warga & Hari Besar',
    palettes: ['hijau-adiwiyata', 'merah-putih', 'nila-resmi', 'peta-klasik'],
    patterns: ['sunburst', 'paper_grain', 'botanical_leaves', 'diagonal_stripes'],
    fonts: ['editorial', 'display', 'condensed'],
    filters: ['warm', 'none', 'fade'],
    topics: [
      { slug: 'kerja_bakti', label: 'Kerja Bakti Minggu Bersih', insight: 'Membersihkan selokan dan taman bersama mencegah banjir sekaligus mempererat silaturahmi.', place: 'Lingkungan RT 03 / RW 05', org: 'Pengurus RT & Warga', photo: P.ceremony },
      { slug: 'rapat_warga', label: 'Musyawarah & Rapat Warga', insight: 'Keputusan lingkungan menjadi adil dan transparan bila dibicarakan terbuka bersama warga.', place: 'Balai Pertemuan RW', org: 'Pengurus RW Harmoni', photo: P.ceremony },
      { slug: 'siskamling_ronda', label: 'Jadwal Ronda & Siskamling', insight: 'Keamanan kampung terjaga melalui kepedulian bergiliran antar tetangga setiap malam.', place: 'Pos Kamling Utama', org: 'Koordinator Keamanan RT', photo: P.ceremony },
      { slug: 'hut_ri_lomba', label: 'Semarak Lomba 17 Agustus', insight: 'Tawa lomba rakyat menumbuhkan persatuan lintas generasi di setiap sudut kampung.', place: 'Lapangan Warga Merdeka', org: 'Karang Taruna 17-an', photo: P.ceremony },
      { slug: 'ramadan_kareem', label: 'Marhaban Ya Ramadan', insight: 'Bulan penuh berkah untuk melatih kesabaran, memperbanyak kebaikan, dan saling berbagi.', place: 'Masjid Agung Al-Ikhlas', org: 'Takmir & Remaja Masjid', photo: P.mosque },
      { slug: 'idul_fitri', label: 'Selamat Hari Raya Idul Fitri', insight: 'Mohon maaf lahir dan batin atas segala khilaf, semoga damai dan syukur menyertai keluarga.', place: 'Silaturahmi Keluarga Besar', org: 'Pengurus Jamaah & Warga', photo: P.mosque },
      { slug: 'idul_adha', label: 'Idul Adha & Pembagian Kurban', insight: 'Semangat keikhlasan dan kepedulian hadir nyata lewat berbagi daging kurban kepada sesama.', place: 'Halaman Masjid Utama', org: 'Panitia Kurban 1448 H', photo: P.mosque },
      { slug: 'kajian_rutin', label: 'Kajian & Pengajian Rutin', insight: 'Menambah ilmu dan ketenangan hati bersama ustaz dan tetangga di akhir pekan.', place: 'Serambi Masjid Al-Ikhlas', org: 'Majelis Taklim Warga', photo: P.mosque },
      { slug: 'sedekah_jumat', label: 'Program Jumat Berbagi', insight: 'Nasi bungkus hangat dan donasi kecil meringankan beban pekerja harian di sekitar kita.', place: 'Gerbang Masjid & Pasar', org: 'Komunitas Berbagi Berkah', photo: P.mosque },
      { slug: 'tahun_baru', label: 'Selamat Tahun Baru 2027', insight: 'Melangkah ke lembaran baru dengan rencana lebih matang, kesehatan terjaga, dan hati lapang.', place: 'Pesan Awal Tahun', org: 'Keluarga Besar Komunitas', photo: P.wedding },
      { slug: 'natal_damai', label: 'Ucapan Selamat Hari Natal', insight: 'Semoga kasih, damai sejahtera, dan kebahagiaan senantiasa memenuhi rumah Anda.', place: 'Pesan Persaudaraan', org: 'Forum Kerukunan Warga', photo: P.wedding },
      { slug: 'imlek_berkah', label: 'Selamat Tahun Baru Imlek', insight: 'Semoga keberkahan, kesehatan, dan kemakmuran mengalir sepanjang tahun yang baru.', place: 'Pesan Kebinekaan', org: 'Komunitas Warga Harmoni', photo: P.wedding },
      { slug: 'hari_nyepi', label: 'Selamat Hari Suci Nyepi', insight: 'Keheningan menjadi ruang menata ulang pikiran demi harmoni diri, alam, dan sesama.', place: 'Pesan Toleransi', org: 'Forum Lintas Agama', photo: P.agro },
      { slug: 'hari_waisak', label: 'Selamat Hari Tri Suci Waisak', insight: 'Semoga kebijaksanaan dan cinta kasih menerangi langkah hidup seluruh makhluk.', place: 'Pesan Kedamaian', org: 'Paguyuban Warga Bersatu', photo: P.agro },
      { slug: 'iuran_transparan', label: 'Laporan Keuangan & Iuran RT', insight: 'Rincian kas bulanan yang terbuka membangun kepercayaan penuh di antara seluruh warga.', place: 'Papan Pengumuman RT', org: 'Bendahara RT 03', photo: P.ceremony },
      { slug: 'posko_bencana', label: 'Posko Peduli & Bantuan Warga', insight: 'Selimut, air bersih, dan makanan siap saji segera disalurkan kepada saudara terdampak.', place: 'Balai Posko Siaga', org: 'Relawan Tanggap Sosial', photo: P.ceremony },
      { slug: 'undangan_walimah', label: 'Undangan Pernikahan & Walimah', insight: 'Dengan penuh rasa syukur kami mengundang doa restu dalam hari bahagia kami.', place: 'Gedung Taman Melati', org: 'Kedua Mempelai & Keluarga', photo: P.wedding },
      { slug: 'syukuran_aqiqah', label: 'Undangan Syukuran & Aqiqah', insight: 'Mohon doa agar buah hati tumbuh sehat, berbakti, dan membawa kebaikan bagi sesama.', place: 'Kediaman Keluarga', org: 'Keluarga Besar Bapak/Ibu', photo: P.wedding },
    ],
  },
  {
    category: 'olahraga',
    categoryLabel: 'Olahraga & Wisata',
    palettes: ['biru-osis', 'merah-putih', 'senja-volcano', 'samudra-dalam'],
    patterns: ['diagonal_stripes', 'dot_matrix', 'sunburst', 'topo_map'],
    fonts: ['condensed', 'display', 'mono'],
    filters: ['contrast', 'none', 'warm'],
    topics: [
      { slug: 'turnamen_futsal', label: 'Liga Futsal Persahabatan', insight: 'Kerja sama tim, sportivitas, dan stamina menentukan juara sejati di lapangan.', place: 'GOR Indoor Kota', org: 'Panitia Liga Futsal', photo: P.futsal },
      { slug: 'kejuaraan_badminton', label: 'Turnamen Bulu Tangkis Terbuka', insight: 'Refleks cepat dan fokus pada setiap reli kok menjadi kebanggaan olahraga Indonesia.', place: 'Hall Badminton Pratama', org: 'Persatuan Bulu Tangkis', photo: P.badminton },
      { slug: 'lomba_voli', label: 'Piala Bola Voli Antar Desa', insight: 'Komunikasi antar pemain bertahan dan smash tajam memeriahkan sorak penonton sore hari.', place: 'Lapangan Desa Sentosa', org: 'Karang Taruna Olahraga', photo: P.badminton },
      { slug: 'fun_run_5k', label: 'Event Fun Run 5K Kota', insight: 'Berlari santai di udara pagi menyehatkan jantung sekaligus memperluas pertemanan baru.', place: 'Car Free Day Utama', org: 'Komunitas Pelari Pagi', photo: P.futsal },
      { slug: 'gowes_bareng', label: 'Sepeda Santai & Gowes Bareng', insight: 'Kayuhan santai mengurangi emisi kendaraan sekaligus menikmati pemandangan hijau kota.', place: 'Start Taman Pahlawan', org: 'Klub Sepeda Nusantara', photo: P.agro },
      { slug: 'basket_3x3', label: 'Kompetisi Basket 3×3', insight: 'Permainan cepat penuh energi yang menguji akurasi tembakan dan kekompakan tiga pemain.', place: 'Lapangan Terbuka Kota', org: 'Komunitas Basket Muda', photo: P.futsal },
      { slug: 'tenis_meja', label: 'Kejuaraan Tenis Meja Warga', insight: 'Putaran bola presisi dan strategi penempatan membuat pertandingan kian seru ditonton.', place: 'Balai Olahraga Warga', org: 'Klub Pingpong Rukun', photo: P.badminton },
      { slug: 'pencak_silat', label: 'Kejuaraan Pencak Silat Daerah', insight: 'Seni bela diri warisan bangsa memadukan ketangkasan fisik, disiplin, dan keluhuran budi.', place: 'Gelanggang Olahraga', org: 'Padepokan Silat Mandiri', photo: P.ceremony },
      { slug: 'renang_pelajar', label: 'Lomba Renang Gaya Bebas', insight: 'Olahraga air melatih kapasitas paru-paru dan kekuatan otot tanpa memberi beban berlebih pada sendi.', place: 'Kolam Renang Tirta', org: 'Klub Akuatik Daerah', photo: P.ocean },
      { slug: 'senam_pagi', label: 'Senam Kebugaran Akhir Pekan', insight: 'Gerakan energik berirama musik pagi membangkitkan semangat seluruh anggota keluarga.', place: 'Alun-Alun Timur', org: 'Instruktur Senam Kota', photo: P.badminton },
      { slug: 'catur_terbuka', label: 'Turnamen Catur Cepat', insight: 'Ketajaman berpikir tiga langkah ke depan mengasah kesabaran dan strategi menghadapi masalah.', place: 'Pendopo Komunitas', org: 'Klub Catur Nusantara', photo: P.badminton },
      { slug: 'panahan_tradisi', label: 'Latihan Panahan Tradisional', insight: 'Napas tenang dan fokus pandangan melatih kestabilan emosi sebelum melepaskan anak panah.', place: 'Lapangan Hijau Selatan', org: 'Komunitas Pemanah ID', photo: P.agro },
      { slug: 'trip_bromo', label: 'Open Trip Sunrise Bromo', insight: 'Menyaksikan lautan pasir berbisik dan mentari terbit keemasan di balik puncak gunung api.', place: 'Probolinggo, Jawa Timur', org: 'Biro Wisata Nusantara', photo: P.volcano },
      { slug: 'trip_raja_ampat', label: 'Paket Wisata Bahari Pulau Timur', insight: 'Air laut jernih sebening kaca dan bukit karst hijau memikat penyelam dari seluruh dunia.', place: 'Papua Barat Daya', org: 'Bahari Eco Tour', photo: P.ocean },
      { slug: 'wisata_candi', label: 'Jelajah Sejarah & Candi', insight: 'Relief batu kuno bercerita tentang keagungan arsitektur dan peradaban masa lampau.', place: 'Yogyakarta & Magelang', org: 'Pemandu Heritage Lokal', photo: P.agro },
      { slug: 'trekking_curug', label: 'Trekking Air Terjun & Hutan', insight: 'Gemericik air pegunungan dan udara sejuk pinus menyegarkan pikiran setelah pekan sibuk.', place: 'Kawasan Bukit Sejuk', org: 'Komunitas Jelajah Alam', photo: P.forest },
      { slug: 'camping_keluarga', label: 'Kemah Ceria Akhir Pekan', insight: 'Bermalam di bawah langit berbintang membangun kenangan hangat bersama keluarga terdekat.', place: 'Bumi Perkemahan Pinus', org: 'Pengelola Camp Hijau', photo: P.forest },
      { slug: 'festival_layang', label: 'Festival Layang-Layang Pantai', insight: 'Angin pesisir menerbangkan ratusan warna layangan tradisional menghiasi langit sore.', place: 'Pantai Selatan Indah', org: 'Komunitas Layang Daerah', photo: P.ocean },
    ],
  },
  {
    category: 'umkm',
    categoryLabel: 'Kantin & UMKM',
    palettes: ['kunyit-kantin', 'espresso-kafe', 'merah-putih', 'arsitektur-hangat'],
    patterns: ['paper_grain', 'dot_matrix', 'sunburst', 'diagonal_stripes'],
    fonts: ['display', 'editorial', 'condensed'],
    filters: ['warm', 'none', 'contrast'],
    topics: [
      { slug: 'toko_roti', label: 'Bakery & Croissant Hangat', insight: 'Dipanggang segar setiap subuh menggunakan mentega pilihan agar renyah di luar lembut di dalam.', place: 'Outlet Jalan Melati', org: 'Dapur Roti Hangat', photo: P.bakery },
      { slug: 'kue_lapis', label: 'Kue Lapis & Jajanan Pasar', insight: 'Resep tradisional santan kental dan pandan asli cocok untuk suguhan rapat maupun oleh-oleh.', place: 'Sentra Kuliner Pagi', org: 'Dapur Kue Nusantara', photo: P.bakery },
      { slug: 'kopi_susu', label: 'Kedai Kopi Susu Gula Aren', insight: 'Biji kopi sangrai lokal dipadukan gula aren murni menghasilkan rasa manis gurih seimbang.', place: 'Pojok Kopi Kota', org: 'Kedai Sangrai Lokal', photo: P.coffee },
      { slug: 'nasi_kotak', label: 'Warung Makan & Nasi Kotak', insight: 'Porsi mengenyangkan dengan pilihan lauk lengkap, sambal segar, dan kemasan higienis.', place: 'Jl. Sudirman No. 24', org: 'Warung Berkah Rasa', photo: P.kantin },
      { slug: 'bakso_soto', label: 'Bakso Urat & Soto Hangat', insight: 'Kuah kaldu bening yang direbus perlahan memberi kehangatan pas saat jam makan siang.', place: 'Kios Pasar Bersih', org: 'Pondok Bakso Mantap', photo: P.kantin },
      { slug: 'ayam_bakar', label: 'Ayam Bakar Bumbu Kecap', insight: 'Marinasi rempah semalaman meresap sempurna hingga ke tulang sebelum dipanggang di atas bara.', place: 'Ruko Kuliner Barat', org: 'Dapur Nusantara Asli', photo: P.kantin },
      { slug: 'frozen_food', label: 'Frozen Food Praktis Rumahan', insight: 'Siap goreng dalam lima menit untuk sarapan cepat anak sekolah tanpa bahan pengawet.', place: 'Layanan Antar Kota', org: 'Agen Frozen Sejahtera', photo: P.kantin },
      { slug: 'hampers_spesial', label: 'Hampers Kue & Oleh-Oleh', insight: 'Kemasan kotak pita eksklusif lengkap kartu ucapan pribadi untuk momen hari raya.', place: 'Galeri Oleh-Oleh Lokal', org: 'Karya Rasa Hampers', photo: P.bakery },
      { slug: 'katering_harian', label: 'Katering Rumahan Mingguan', insight: 'Menu berganti setiap hari agar makan siang keluarga dan kantor tetap sehat serta praktis.', place: 'Area Pengiriman Dalam Kota', org: 'Katering Sehat Ibu', photo: P.kantin },
      { slug: 'toko_kelontong', label: 'Toko Sembako & Kebutuhan Harian', insight: 'Stok lengkap beras, minyak, gas, dan kebutuhan dapur dengan harga bersahabat setiap hari.', place: 'Simpang Perumahan Blok A', org: 'Toko Maju Bersama', photo: P.umkm },
      { slug: 'reseller_produk', label: 'Program Reseller & Mitra UMKM', insight: 'Modal ringan dengan materi promosi siap pakai memudahkan pemula mulai berjualan dari rumah.', place: 'Jaringan Mitra Nasional', org: 'Distributor Produk Lokal', photo: P.umkm },
      { slug: 'laundry_express', label: 'Laundry Kiloan & Express', insight: 'Pakaian dicuci terpisah, wangi tahan lama, dan disetrika rapi siap antar depan rumah.', place: 'Jl. Diponegoro No. 9', org: 'Laundry Bersih Wangi', photo: P.umkm },
      { slug: 'barbershop_pria', label: 'Barbershop & Cukur Rapi', insight: 'Potongan rambut presisi sesuai bentuk wajah lengkap handuk hangat dan suasana nyaman.', place: 'Ruko Niaga Lantai 1', org: 'Studio Cukur Pria', photo: P.umkm },
      { slug: 'salon_kecantikan', label: 'Perawatan Rambut & Wajah', insight: 'Produk aman terdaftar BPOM bersama tenaga berpengalaman di ruang perawatan yang tenang.', place: 'Jl. Kartini No. 15', org: 'Rumah Cantik Alami', photo: P.wedding },
      { slug: 'bengkel_motor', label: 'Bengkel & Servis Motor Berkala', insight: 'Ganti oli rutin, cek rem, dan perawatan rantai menjaga perjalanan kerja selalu aman.', place: 'Jl. Raya Timur Km 3', org: 'Bengkel Jaya Motor', photo: P.umkm },
      { slug: 'servis_hp', label: 'Servis HP & Laptop Bergaransi', insight: 'Diagnosa transparan di depan pelanggan dengan suku cadang berkualitas dan pengerjaan cepat.', place: 'Pusat Elektronik Lantai 2', org: 'Klinik Gadget Mandiri', photo: P.tech },
      { slug: 'toko_bunga', label: 'Florist & Buket Wisuda', insight: 'Rangkaian bunga segar dan pita elegan menyempurnakan momen kelulusan orang tersayang.', place: 'Pasar Bunga Kota', org: 'Atelier Bunga Melati', photo: P.wedding },
      { slug: 'oleh_oleh_lokal', label: 'Galeri Kopi & Oleh-Oleh Daerah', insight: 'Mendukung produk kerajinan dan camilan UMKM lokal memperkuat ekonomi keluarga sekitar.', place: 'Jalan Wisata Utama', org: 'Sentra UMKM Nusantara', photo: P.umkm },
    ],
  },
  {
    category: 'geografi',
    categoryLabel: 'Geografi & Alam',
    palettes: ['hutan-rimba', 'peta-klasik', 'senja-volcano', 'samudra-dalam'],
    patterns: ['topo_map', 'botanical_leaves', 'paper_grain', 'sunburst'],
    fonts: ['editorial', 'display', 'mono'],
    filters: ['warm', 'none', 'contrast'],
    topics: [
      { slug: 'sawah_terasering', label: 'Sawah Terasering Subak', insight: 'Sistem irigasi tradisional menjaga kestabilan lereng dan keadilan air antar petani.', place: 'Bali & Jawa Tengah', org: 'Pusat Kajian Agraria', photo: P.agro },
      { slug: 'pertanian_organik', label: 'Pertanian Organik Ramah Tanah', insight: 'Pupuk kompos alami memulihkan kesuburan tanah dan menghasilkan panen yang lebih sehat.', place: 'Desa Agrowisata', org: 'Kelompok Tani Hijau', photo: P.agro },
      { slug: 'hidroponik_rumah', label: 'Kebun Hidroponik Perkotaan', insight: 'Lahan sempit di halaman rumah cukup untuk memanen selada, pakcoy, dan cabai segar.', place: 'Rooftop & Teras Warga', org: 'Komunitas Urban Farming', photo: P.agro },
      { slug: 'ketahanan_pangan', label: 'Ketahanan Pangan Nusantara', insight: 'Diversifikasi pangan lokal seperti singkong, sagu, dan jagung memperkuat kemandirian bangsa.', place: 'Lumbung Pangan Desa', org: 'Forum Tani Nusantara', photo: P.agro },
      { slug: 'peta_provinsi', label: 'Atlas 38 Provinsi Indonesia', insight: 'Lebih dari 17.000 pulau membentang dari Sabang hingga Merauke dalam satu kesatuan wilayah.', place: 'Ruang Atlas & Peta', org: 'Tim Literasi Geografi', photo: P.geography },
      { slug: 'mitigasi_longsor', label: 'Waspada Tanah Longsor Lereng', insight: 'Akar pohon berbatang keras menahan tanah tetap stabil saat curah hujan tinggi turun.', place: 'Wilayah Perbukitan', org: 'Relawan Siaga Bencana', photo: P.forest },
      { slug: 'hutan_pinus', label: 'Konservasi Hutan Pegunungan', insight: 'Kanopi pepohonan menyerap air hujan ke tanah dan menjaga mata air warga tetap mengalir.', place: 'Kawasan Lindung Hulu', org: 'Balai Konservasi Alam', photo: P.forest },
      { slug: 'gunung_api_aktif', label: 'Vulkanologi & Tanah Subur', insight: 'Abu vulkanik kaya mineral menyuburkan kebun sayur dan kopi di lereng gunung Indonesia.', place: 'Sabuk Cincin Api', org: 'Laboratorium Geologi', photo: P.volcano },
      { slug: 'iklim_musim', label: 'Pola Angin Muson & Musim', insight: 'Pergantian angin barat dan timur mengatur musim hujan serta kemarau di khatulistiwa.', place: 'Kajian Klimatologi', org: 'Klub Sains Kebumian', photo: P.geography },
      { slug: 'kebun_raya', label: 'Koleksi Kebun Raya Nusantara', insight: 'Ribuam spesimen pohon langka dirawat sebagai ruang riset, edukasi, dan paru-paru kota.', place: 'Bogor & Cibodas', org: 'Sahabat Kebun Raya', photo: P.forest },
      { slug: 'sungai_bersih', label: 'Gerakan Rawat Mata Air', insight: 'Menjaga hulu sungai bebas limbah menjamin pasokan air bersih bagi jutaan penduduk hilir.', place: 'Daerah Aliran Sungai', org: 'Koalisi Sungai Lestari', photo: P.forest },
      { slug: 'geologi_karst', label: 'Bentang Alam Perbukitan Karst', insight: 'Gua kapur alami menyimpan cadangan air tanah bersih dan menjadi habitat penting kelelawar.', place: 'Pegunungan Sewu & Maros', org: 'Tim Ekspedisi Karst', photo: P.geography },
      { slug: 'kompas_navigasi', label: 'Teknik Kompas & Orientasi Medan', insight: 'Membaca azimuth dan titik kontur peta memastikan perjalanan alam bebas tetap di jalur aman.', place: 'Pos Latihan Lapangan', org: 'Pecinta Alam Nusantara', photo: P.geography },
      { slug: 'padang_sabana', label: 'Ekosistem Sabana Indonesia Timur', insight: 'Hamparan rumput keemasan di musim kemarau menjadi rumah unik bagi satwa herbivora liar.', place: 'Sumba & Baluran', org: 'Arsip Geografi Alam', photo: P.volcano },
      { slug: 'danau_vulkanik', label: 'Pesona Danau Kaldera Vulkanik', insight: 'Ledakan purba ribuan tahun silam membentuk danau luas dengan pemandangan tebing dramatis.', place: 'Toba & Kelimutu', org: 'Jurnal Alam Nusantara', photo: P.volcano },
      { slug: 'tanaman_obat', label: 'Taman Tanaman Obat Keluarga', insight: 'Jahe, kunyit, serai, dan temulawak mudah ditanam di pekarangan untuk jamu harian.', place: 'Kebun Warga Sehat', org: 'Kader Toga Desa', photo: P.agro },
      { slug: 'curah_hujan', label: 'Pencatatan Curah Hujan Lokal', insight: 'Data hujan mingguan membantu petani menentukan waktu tanam paling tepat dan hemat risiko.', place: 'Pos Pengamat Cuaca', org: 'Forum Pertanian Muda', photo: P.geography },
      { slug: 'hari_hutan', label: 'Peringatan Hari Hutan Sedunia', insight: 'Satu pohon dewasa menghasilkan oksigen harian dan mendinginkan udara kota di sekitarnya.', place: 'Hutan Kota Terbuka', org: 'Aliansi Hijau Indonesia', photo: P.forest },
    ],
  },
  {
    category: 'lautan',
    categoryLabel: 'Lautan & Angkasa',
    palettes: ['samudra-dalam', 'angkasa-nebula', 'nila-resmi', 'grafit-tegas'],
    patterns: ['ocean_waves', 'starfield', 'dot_matrix', 'none'],
    fonts: ['editorial', 'mono', 'condensed'],
    filters: ['contrast', 'none', 'warm'],
    topics: [
      { slug: 'rumput_laut', label: 'Budidaya Rumput Laut Pesisir', insight: 'Komoditas biru Indonesia bernilai ekspor tinggi untuk pangan, kosmetik, dan bioplastik.', place: 'Pesisir Sulawesi & Bali', org: 'Koperasi Pembudidaya', photo: P.ocean },
      { slug: 'nelayan_modern', label: 'Pemberdayaan Nelayan Nusantara', insight: 'Peta zona tangkap berbasis satelit menghemat bahan bakar sekaligus menjaga stok ikan.', place: 'Pelabuhan Perikanan', org: 'Himpunan Nelayan Mandiri', photo: P.ocean },
      { slug: 'taman_bunaken', label: 'Eksplorasi Taman Laut Bunaken', insight: 'Dinding terumbu karang vertikal menjadi salah satu surga menyelam terbaik di dunia.', place: 'Sulawesi Utara', org: 'Pusat Konservasi Laut', photo: P.ocean },
      { slug: 'konservasi_penyu', label: 'Pelepasan Tukik & Penyu Laut', insight: 'Melindungi sarang telur penyu di pasir pantai membantu populasi satwa laut ini pulih.', place: 'Pantai Konservasi', org: 'Relawan Bahari Lestari', photo: P.ocean },
      { slug: 'mercusuar_pantai', label: 'Sejarah Mercusuar Nusantara', insight: 'Menara suar memandu kapal melewati selat sempit di perairan kepulauan sejak abad ke-19.', place: 'Selat Sunda & Madura', org: 'Arsip Navigasi Laut', photo: P.ocean },
      { slug: 'petani_garam', label: 'Tambak Garam Rakyat Tradisional', insight: 'Panas matahari tropis mengkristalkan air laut menjadi garam murni kaya mineral.', place: 'Pesisir Madura & Rembang', org: 'Koperasi Petambak Garam', photo: P.ocean },
      { slug: 'pasar_ikan_segar', label: 'Pasar Ikan Segar & Higienis', insight: 'Rantai dingin es menjaga kualitas protein laut tetap prima hingga dapur rumah tangga.', place: 'Sentra Ikan Harian', org: 'Asosiasi Pangan Biru', photo: P.ocean },
      { slug: 'arus_samudra', label: 'Jalur Arus Lintas Indonesia', insight: 'Pertemuan Samudra Pasifik dan Hindia membawa nutrisi melimpah bagi perairan dalam.', place: 'Selat Makassar & Lombok', org: 'Riset Oseanografi', photo: P.ocean },
      { slug: 'energi_laut', label: 'Energi Ombak & Angin Laut', insight: 'Potensi energi terbarukan di wilayah kepulauan membuka jalan listrik bersih daerah terpencil.', place: 'Pesisir Selatan Jawa', org: 'Forum Energi Biru', photo: P.ocean },
      { slug: 'hujan_meteor', label: 'Jadwal Hujan Meteor Tahunan', insight: 'Menatap langit cerah jauh dari lampu kota memperlihatkan puluhan bintang jatuh per jam.', place: 'Bukit Observasi Gelap', org: 'Komunitas Pengamat Langit', photo: P.space },
      { slug: 'fase_bulan', label: 'Kalender Fase Bulan Purnama', insight: 'Perubahan bentuk bulan tiap malam memandu kalender hijriah, pasang laut, dan fotografi malam.', place: 'Langit Nusantara', org: 'Klub Astronomi Kota', photo: P.space },
      { slug: 'komet_asteroid', label: 'Fakta Komet & Sabuk Asteroid', insight: 'Bola es dan batuan purba ini menyimpan petunjuk awal terbentuknya Tata Surya 4,6 miliar tahun lalu.', place: 'Planetarium Sains', org: 'Himpunan Astronomi Muda', photo: P.space },
      { slug: 'satelit_ri', label: 'Peran Satelit Telekomunikasi', insight: 'Sinyal satelit menghubungkan internet pendidikan di ribuan pulau dan pelosok pegunungan.', place: 'Stasiun Bumi Nasional', org: 'Edukasi Antariksa ID', photo: P.space },
      { slug: 'gerhana_cincin', label: 'Panduan Gerhana Matahari Cincin', insight: 'Gunakan kacamata filter surya bersertifikat agar pengamatan gerhana tetap aman bagi mata.', place: 'Lintasan Gerhana RI', org: 'Tim Observasi Sains', photo: P.space },
      { slug: 'planetarium_anak', label: 'Kunjungan Planetarium & Sains', insight: 'Proyektor kubah bintang memperkenalkan jarak antar galaksi dengan cara menyenangkan.', place: 'Gedung Planetarium', org: 'Edukator Sains Antariksa', photo: P.space },
      { slug: 'eksplorasi_mars', label: 'Riset Rover & Planet Mars', insight: 'Robot penjelajah menganalisis bebatuan merah mencari jejak air purba di permukaan Mars.', place: 'Kuliah Umum Sains', org: 'Forum Antariksa Kampus', photo: P.space },
      { slug: 'teleskop_pemula', label: 'Cara Memilih Teleskop Pemula', insight: 'Diameter lensa dan tripod kokoh lebih penting daripada sekadar angka perbesaran tinggi.', place: 'Toko & Lab Optik', org: 'Komunitas Teleskop ID', photo: P.space },
      { slug: 'langit_khatulistiwa', label: 'Astrofotografi Bima Sakti', insight: 'Tripod stabil dan eksposur panjang merekam pita cahaya jutaan bintang di langit selatan.', place: 'Pegunungan Minim Cahaya', org: 'Klub Astrofoto Nusantara', photo: P.space },
    ],
  },
  {
    category: 'arsitektur',
    categoryLabel: 'Rumah & Arsitektur',
    palettes: ['arsitektur-hangat', 'grafit-tegas', 'espresso-kafe', 'hutan-rimba'],
    patterns: ['blueprint_grid', 'paper_grain', 'geo_bauhaus', 'botanical_leaves'],
    fonts: ['editorial', 'mono', 'display'],
    filters: ['warm', 'none', 'fade'],
    topics: [
      { slug: 'rumah_t36', label: 'Desain Rumah Tipe 36', insight: 'Tata ruang ringkas tanpa sekat berlebih membuat hunian mungil terasa jauh lebih lega.', place: 'Lahan 6 × 10 m', org: 'Studio Hunian Ringkas', photo: P.architecture },
      { slug: 'rumah_t45', label: 'Konsep Rumah Tipe 45 Tropis', insight: 'Dua kamar tidur terang dengan taman belakang memberikan kenyamanan keluarga muda.', place: 'Lahan 6 × 12 m', org: 'Arsitek Tropis Lokal', photo: P.architecture },
      { slug: 'rumah_2lantai', label: 'Inspirasi Rumah 2 Lantai', insight: 'Pemisahan area tamu di lantai bawah dan ruang privasi di atas memaksimalkan lahan kota.', place: 'Kavling Perkotaan', org: 'Studio Ruang Vertikal', photo: P.architecture },
      { slug: 'fasad_minimalis', label: 'Fasad Kayu & Kisi Minimalis', insight: 'Kisi kayu vertikal menahan terik matahari sore sekaligus memberi karakter elegan pada rumah.', place: 'Inspirasi Eksterior', org: 'Kolektif Desain Fasad', photo: P.architecture },
      { slug: 'atap_limas', label: 'Atap Limas Iklim Hujan', insight: 'Kemiringan atap ideal dan talang lebar melindungi dinding luar dari tampias hujan tropis.', place: 'Desain Atap Nusantara', org: 'Konsultan Konstruksi', photo: P.architecture },
      { slug: 'ruang_keluarga', label: 'Interior Ruang Keluarga Hangat', insight: 'Sofa berbahan linen terang dan pencahayaan hangat mendorong momen berkumpul tanpa gawai.', place: 'Area Tengah Rumah', org: 'Desainer Interior ID', photo: P.architecture },
      { slug: 'kamar_anak', label: 'Kamar Anak Terang & Aman', insight: 'Furnitur sudut tumpul dan rak setinggi jangkauan melatih kemandirian anak sejak kecil.', place: 'Ruang Tidur Keluarga', org: 'Studio Interior Ramah', photo: P.architecture },
      { slug: 'dapur_bersih', label: 'Tata Letak Dapur Minimalis', insight: 'Segitiga kerja kompor, bak cuci, dan kulkas mempercepat aktivitas memasak setiap hari.', place: 'Ukuran 2,5 × 3 m', org: 'Kitchen Plan Studio', photo: P.architecture },
      { slug: 'teras_balkon', label: 'Teras Depan & Balkon Santai', insight: 'Dua kursi rotan dan pot tanaman hijau menyulap teras sempit jadi sudut baca favorit.', place: 'Area Outdoor Rumah', org: 'Lanskap & Teras ID', photo: P.architecture },
      { slug: 'pagar_kanopi', label: 'Inspirasi Pagar & Kanopi Modern', insight: 'Rangka baja ringan dan atap transparan UV melindungi kendaraan tanpa menggelapkan ruang tamu.', place: 'Carport Minimalis', org: 'Bengkel Konstruksi Rapi', photo: P.architecture },
      { slug: 'taman_kering', label: 'Taman Kering Batu & Kaktus', insight: 'Solusi halaman hijau rapi yang minim penyiraman dan cocok untuk pemilik rumah sibuk.', place: 'Sudut Samping Rumah', org: 'Tukang Taman Kreatif', photo: P.architecture },
      { slug: 'kolam_ikan', label: 'Kolam Ikan Minimalis Halaman', insight: 'Gemericik air tenang dari filter sederhana menambah kesejukan visual di ruang makan.', place: 'Taman Belakang 2×3 m', org: 'Studio Taman Air', photo: P.architecture },
      { slug: 'ruko_usaha', label: 'Desain Ruko & Toko 2 Lantai', insight: 'Etalase kaca lebar di lantai dasar menarik pengunjung sementara lantai atas nyaman untuk stok.', place: 'Jalan Niaga Utama', org: 'Arsitek Komersial', photo: P.umkm },
      { slug: 'kos_mahasiswa', label: 'Konsep Kos Bersih & Estetik', insight: 'Ventilasi baik, meja belajar layak, dan pencahayaan cukup menjadi daya tarik utama penghuni.', place: 'Kawasan Dekat Kampus', org: 'Manajemen Properti ID', photo: P.architecture },
      { slug: 'renovasi_mandi', label: 'Renovasi Kamar Mandi Kering', insight: 'Sekat kaca shower dan keramik antiselip menjaga kamar mandi aman serta mudah dibersihkan.', place: 'Proyek Renovasi Cepat', org: 'Tim Renovasi Rumah', photo: P.architecture },
      { slug: 'rumah_kayu', label: 'Arsitektur Rumah Kayu Modern', insight: 'Struktur kayu terolah dengan fondasi beton panggung terasa sejuk, ringan, dan ramah lingkungan.', place: 'Hunian Vila & Desa', org: 'Studio Kriya Kayu', photo: P.architecture },
      { slug: 'pencahayaan_alami', label: 'Trik Skylight & Ventilasi Silang', insight: 'Bukaan atas dan jendela berseberangan memangkas penggunaan lampu dan kipas di siang hari.', place: 'Prinsip Rumah Sehat', org: 'Riset Arsitektur Tropis', photo: P.architecture },
      { slug: 'rab_bangunan', label: 'Panduan Menyusun RAB Renovasi', insight: 'Sisihkan dana cadangan minimal 10% agar proyek berjalan tenang tanpa kendala biaya mendadak.', place: 'Perencanaan Pra-Bangun', org: 'Konsultan Biaya Sipil', photo: P.architecture },
    ],
  },
  {
    category: 'kelas',
    categoryLabel: 'Kelas & Mading',
    palettes: ['biru-osis', 'nila-resmi', 'hijau-adiwiyata', 'maroon-kampus'],
    patterns: ['paper_grain', 'dot_matrix', 'blueprint_grid', 'diagonal_stripes'],
    fonts: ['display', 'mono', 'editorial'],
    filters: ['none', 'warm', 'fade'],
    topics: [
      { slug: 'piket_mingguan', label: 'Ketertiban Piket Mingguan', insight: 'Kelas bersih menciptakan suasana fokus belajar dan membuat guru serta siswa nyaman.', place: 'Ruang Kelas Utama', org: 'Seksi Kebersihan Kelas', photo: P.campus },
      { slug: 'aturan_lab', label: 'Tata Tertib Laboratorium', insight: 'Gunakan jas praktikum dan ikuti arahan guru demi keselamatan selama percobaan berlangsung.', place: 'Lab Sains & Kimia', org: 'Kepala Laboratorium', photo: P.campus },
      { slug: 'panduan_perpus', label: 'Panduan Pinjam Buku Perpustakaan', insight: 'Rawat sampul buku dan kembalikan tepat waktu agar teman lain juga dapat membacanya.', place: 'Perpustakaan Sekolah', org: 'Tim Pustakawan', photo: P.library },
      { slug: 'persiapan_ujian', label: 'Tips Persiapan Ujian Semester', insight: 'Buat rangkuman ringkas dan latihan soal rutin agar terhindar dari sistem kebut semalam.', place: 'Papan Mading Kelas', org: 'Guru Bimbingan Belajar', photo: P.library },
      { slug: 'ambil_rapor', label: 'Info Pembagian Rapor Semester', insight: 'Kehadiran orang tua menjadi momen evaluasi bersama untuk mendukung potensi unik siswa.', place: 'Ruang Wali Kelas', org: 'Kurikulum Sekolah', photo: P.campus },
      { slug: 'lomba_cerpen', label: 'Lomba Menulis Cerpen Pelajar', insight: 'Tuangkan imajinasi dan cerita keseharianmu menjadi karya fiksi terbaik tahun ini.', place: 'Bulan Bahasa Sekolah', org: 'Ekskul Literasi', photo: P.library },
      { slug: 'english_club', label: 'Pertemuan Klub Bahasa Inggris', insight: 'Latihan percakapan santai tanpa takut salah membangun kepercayaan diri berbahasa global.', place: 'Ruang Bahasa Lantai 2', org: 'English Conversation Club', photo: P.campus },
      { slug: 'belajar_mtk', label: 'Klinik Belajar Matematika', insight: 'Memahami konsep dasar jauh lebih mudah daripada menghafal rumus tanpa mengetahui maknanya.', place: 'Ruang Kelas Tambahan', org: 'Tutor Sebaya Matematika', photo: P.library },
      { slug: 'praktik_biologi', label: 'Pengamatan Mikroskop Biologi', insight: 'Melihat langsung struktur sel daun memperkaya pemahaman materi yang dipelajari di kelas.', place: 'Laboratorium Biologi', org: 'Guru IPA & Asisten', photo: P.forest },
      { slug: 'diskusi_sejarah', label: 'Diskusi Sejarah Kemerdekaan', insight: 'Mengenal perjuangan pahlawan menumbuhkan rasa hormat dan tanggung jawab menjaga persatuan.', place: 'Ruang Multimedia IPS', org: 'Klub Sejarah Nusantara', photo: P.ceremony },
      { slug: 'jurnalistik_mading', label: 'Redaksi Mading & Jurnalistik', insight: 'Berita sekolah yang akurat dan foto menarik menghidupkan ruang baca lorong kelas.', place: 'Lorong Utama Gedung A', org: 'Tim Pers Pelajar', photo: P.art },
      { slug: 'pelatihan_pmr', label: 'Latihan Rutin Palang Merah Remaja', insight: 'Keterampilan tandu darurat dan pertolongan pertama membentuk siswa tanggap kemanusiaan.', place: 'Halaman UKS Sekolah', org: 'Ekskul PMR Wira', photo: P.health },
      { slug: 'paskibra_latihan', label: 'Latihan Paskibra & PBB', insight: 'Kekompakan langkah dan sikap tegas menanamkan kedisiplinan serta cinta tanah air.', place: 'Lapangan Upacara', org: 'Satuan Paskibra Sekolah', photo: P.ceremony },
      { slug: 'koperasi_siswa', label: 'Promo Koperasi Siswa', insight: 'Menyediakan buku tulis, alat gambar, dan atribut seragam lengkap dengan harga pelajar.', place: 'Koperasi Gedung B', org: 'Pengurus Kopsis', photo: P.umkm },
      { slug: 'ambil_ijazah', label: 'Pengumuman Cap Tiga Jari & Ijazah', insight: 'Pastikan memeriksa ejaan nama dan tanggal lahir dengan teliti sebelum penandatanganan.', place: 'Ruang Tata Usaha', org: 'Administrasi Akademik', photo: P.campus },
      { slug: 'reuni_alumni', label: 'Temu Kangen & Reuni Alumni', insight: 'Bertemu kembali setelah bertahun-tahun membawa cerita baru, tawa hangat, dan jejaring bermanfaat.', place: 'Aula Besar Sekolah', org: 'Ikatan Alumni Angkatan', photo: P.farewell },
      { slug: 'wisuda_perpisahan', label: 'Pelepasan & Wisuda Angkatan', insight: 'Satu babak pendidikan berakhir manis sebagai awal perjalanan baru menuju cita-cita besar.', place: 'Auditorium Utama', org: 'Panitia Wisuda 2026', photo: P.farewell },
      { slug: 'ekskul_paduan', label: 'Pentas Paduan Suara Sekolah', insight: 'Harmoni suara sopran, alto, tenor, dan bass membuktikan indahnya bekerja dalam kesatuan.', place: 'Panggung Aula Barat', org: 'Ekskul Paduan Suara', photo: P.music },
    ],
  },
];

function buildCatalog(): TemplateDefinition[] {
  const result: TemplateDefinition[] = [];
  let idx = 0;

  for (const pack of PACKS) {
    for (let ti = 0; ti < pack.topics.length; ti++) {
      const topic = pack.topics[ti];
      for (let ai = 0; ai < ANGLES.length; ai++) {
        const angle = ANGLES[ai];
        const layoutId = angle.layoutPool[(ti + ai) % angle.layoutPool.length];
        const paletteId = pack.palettes[(ti + ai) % pack.palettes.length];
        const bgPattern = pack.patterns[(ti + ai * 2) % pack.patterns.length];
        const fontStyle = pack.fonts[(ti + ai) % pack.fonts.length];
        const photoFilter = pack.filters[(ti + ai) % pack.filters.length];
        const defaultRatio = angle.ratioPool[(ti + ai) % angle.ratioPool.length];
        const id = `id_${pack.category}_${topic.slug}_${angle.id}`;
        const name = angle.titleFn(topic);
        const subtitle = angle.subFn(topic);

        const supportsPhoto =
          layoutId === 'magazine_cover' ||
          layoutId === 'welcome_end' ||
          layoutId === 'retro_polaroid' ||
          layoutId === 'osis_event' ||
          layoutId === 'kantin_promo' ||
          layoutId === 'adiwiyata_sampah' ||
          layoutId === 'ppdb_rekrutmen' ||
          layoutId === 'ucapan_hari_besar' ||
          layoutId === 'split_versus';

        const isMenu = layoutId === 'menu_board';
        const isPoints =
          layoutId === 'pengumuman_resmi' ||
          layoutId === 'anti_bullying' ||
          layoutId === 'adiwiyata_sampah' ||
          layoutId === 'ppdb_rekrutmen';

        result.push({
          id,
          layoutId,
          name,
          category: pack.category,
          categoryLabel: pack.categoryLabel,
          shortDesc: `${angle.badge} praktis untuk ${topic.label.toLowerCase()} (${topic.place}).`,
          defaultPaletteId: paletteId,
          defaultRatio,
          supportsPhoto,
          supportsPrice: Boolean(angle.priceHint) && (layoutId === 'kantin_promo' || layoutId === 'adiwiyata_sampah'),
          supportsPoints: isPoints,
          supportsSigner: layoutId === 'pengumuman_resmi' || layoutId === 'ucapan_hari_besar',
          supportsQris: layoutId === 'kantin_promo',
          supportsMenu: isMenu,
          defaultContent: {
            kicker: `${angle.kickerPrefix} · ${topic.org}`,
            title: name,
            subtitle,
            dateText: angle.dateHint,
            timeText: angle.timeHint,
            locationText: topic.place,
            ctaLabel: layoutId === 'split_versus' ? topic.label.split(' ')[0].toUpperCase() : angle.ctaFn(topic),
            contactText: layoutId === 'split_versus' ? 'PARTAI UTAMA' : topic.org,
            priceText: angle.priceHint ?? '',
            docNumber: layoutId === 'pengumuman_resmi' ? `DOC/${String(idx + 101).padStart(4, '0')}/2026` : '',
            signerName: layoutId === 'pengumuman_resmi' || layoutId === 'ucapan_hari_besar' ? topic.org : '',
            signerRole: layoutId === 'pengumuman_resmi' || layoutId === 'ucapan_hari_besar' ? topic.place : '',
            recipientName: '',
            points: isPoints
              ? [
                  `Pahami inti utama seputar ${topic.label.toLowerCase()}.`,
                  `Terapkan langkah sederhana di ${topic.place}.`,
                  `Bagikan informasi ini kepada rekan & komunitas.`,
                ]
              : ['', '', ''],
            scheduleDays: [],
            orgRoles: [],
            menuItems: isMenu
              ? [
                  { label: `Paket Dasar ${topic.label.split(' ')[0]}`, detail: `Layanan utama di ${topic.place}`, value: 'Info' },
                  { label: `Konsultasi ${topic.org}`, detail: 'Pendampingan ramah & ringkas', value: 'Gratis' },
                  { label: `Materi & Panduan`, detail: 'Format digital siap cetak', value: 'Tersedia' },
                ]
              : [],
            photoDataUrl: supportsPhoto ? topic.photo : null,
            showPhoto: supportsPhoto,
            showLogo: true,
            showQr: true,
            qrLabel: `Info ${topic.label.split(' ').slice(0, 2).join(' ')}`,
            qrCodeValue: `https://cek-resmi.sekolah.id/SMAN1-BDG/${id}`,
            showQrisBadge: layoutId === 'kantin_promo',
            fontStyle,
            photoFilter,
            overlayStrength: 0.52,
            uppercaseTitle: layoutId === 'brutalist_quote' && ai % 2 === 0,
            showOuterFrame: ai === 2 || layoutId === 'magazine_cover',
            bgPattern,
            bgPatternOpacity: 0.14 + (ai % 3) * 0.03,
            layers: [],
          },
        });
        idx++;
      }
    }
  }

  return result;
}

export const INDONESIA_CATALOG_900: TemplateDefinition[] = buildCatalog();
