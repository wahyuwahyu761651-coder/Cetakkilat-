import { GENERATED_PHOTOS } from '../data/presets';
import { BackgroundPatternId } from '../types';

export interface ThemeMatchResult {
  photoId: keyof typeof GENERATED_PHOTOS;
  photoUrl: string;
  bgPattern: BackgroundPatternId;
  paletteId: string;
  label: string;
}

const RULES: {
  pattern: RegExp;
  photoId: keyof typeof GENERATED_PHOTOS;
  bgPattern: BackgroundPatternId;
  paletteId: string;
  label: string;
}[] = [
  {
    pattern: /\b(miliarder|aset|kekayaan|saham|investasi|uang|modal|profit|omzet|gaji|finansial|rich|old money|cashflow|skyline|eksekutif)\b/i,
    photoId: 'luxurySkyline',
    bgPattern: 'sunburst',
    paletteId: 'grafit-tegas',
    label: 'Bisnis & Miliarder',
  },
  {
    pattern: /juara|piala|trofi|medali|olimpiade|anugerah|penghargaan|piagam|sertifikat|prestasi|award|champion|rekor/i,
    photoId: 'trophyGold',
    bgPattern: 'sunburst',
    paletteId: 'nila-resmi',
    label: 'Juara & Penghargaan',
  },
  {
    pattern: /interior|dapur|sofa|ruang tamu|furniture|furnitur|apartemen|kamar|homestay|dekorasi|minimalis|skandinavia/i,
    photoId: 'interiorRoom',
    bgPattern: 'blueprint_grid',
    paletteId: 'arsitektur-hangat',
    label: 'Interior & Hunian',
  },
  {
    pattern: /pantai|karang|koral|snorkeling|diving|raja ampat|labuan|tanjung|teluk|pasir putih|wisata bahari/i,
    photoId: 'beachCoral',
    bgPattern: 'ocean_waves',
    paletteId: 'samudra-dalam',
    label: 'Pantai & Terumbu Karang',
  },
  {
    pattern: /roket|satelit|mars|orbit|teleskop|gerhana|astronomi|meteor|kosmos|misi luar/i,
    photoId: 'rocketCosmos',
    bgPattern: 'starfield',
    paletteId: 'angkasa-nebula',
    label: 'Roket & Astronomi',
  },
  {
    pattern: /gizi|nutrisi|diet|salad|buah|piringku|kalori|vitamin|sarapan|veggie|detox|stunting|mpasi/i,
    photoId: 'healthyWellness',
    bgPattern: 'botanical_leaves',
    paletteId: 'hijau-adiwiyata',
    label: 'Gizi & Hidup Sehat',
  },
  {
    pattern: /robot|mikrokontroler|arduino|iot|hardware|server|cyber|siber|hackathon|startup/i,
    photoId: 'roboticsLab',
    bgPattern: 'blueprint_grid',
    paletteId: 'grafit-tegas',
    label: 'Robotik & Startup',
  },
  {
    pattern: /pendakian|semeru|rinjani|mdpl|hiking|ekspedisi|petualang|sunrise|kabut/i,
    photoId: 'mountainSunrise',
    bgPattern: 'topo_map',
    paletteId: 'senja-volcano',
    label: 'Puncak & Pendakian',
  },
  {
    pattern: /lari|maraton|jogging|sprint|atletik|stamina|kebugaran|senam|gym|fitness/i,
    photoId: 'marathonRunner',
    bgPattern: 'diagonal_stripes',
    paletteId: 'merah-putih',
    label: 'Lari & Kebugaran',
  },
  {
    pattern: /sate|lontong|rendang|kuliner|warung|resep|bumbu/i,
    photoId: 'indonesianSatay',
    bgPattern: 'paper_grain',
    paletteId: 'kunyit-kantin',
    label: 'Kuliner Nusantara',
  },
  {
    pattern: /tari|wayang|gamelan|seni daerah|festival seni|teater/i,
    photoId: 'culturalDance',
    bgPattern: 'sunburst',
    paletteId: 'maroon-kampus',
    label: 'Tari & Seni Budaya',
  },
  {
    pattern: /buket|florist|mawar|hampers|kado|gift|anniversary/i,
    photoId: 'floristBouquet',
    bgPattern: 'paper_grain',
    paletteId: 'arsitektur-hangat',
    label: 'Florist & Hadiah',
  },
  {
    pattern: /laut|penyu|pantai|karang|koral|ikan|samudra|bahari|pesisir|snorkeling|nelayan|ombak|garam|mercusuar|rumput laut|pulau/i,
    photoId: 'ocean',
    bgPattern: 'ocean_waves',
    paletteId: 'samudra-dalam',
    label: 'Lautan & Bahari',
  },
  {
    pattern: /angkasa|bintang|galaksi|nebula|planet|roket|bulan|meteor|gerhana|teleskop|astronomi|satelit|mars|tata surya|kosmos|orbit|rasi/i,
    photoId: 'space',
    bgPattern: 'starfield',
    paletteId: 'angkasa-nebula',
    label: 'Angkasa & Astronomi',
  },
  {
    pattern: /rumah|denah|arsitektur|interior|dapur|renovasi|kos\b|ruko|properti|perumahan|hunian|fasad|atap|pagar|kanopi|taman kering|kolam ikan|rab|cad|maket|furniture|bangunan|tipe 36|tipe 45/i,
    photoId: 'architecture',
    bgPattern: 'blueprint_grid',
    paletteId: 'arsitektur-hangat',
    label: 'Rumah & Arsitektur',
  },
  {
    pattern: /peta|geografi|kompas|atlas|provinsi|karst|navigasi|zona waktu|topografi|bujur|lintang|kartografi|sungai|curah hujan/i,
    photoId: 'geography',
    bgPattern: 'topo_map',
    paletteId: 'peta-klasik',
    label: 'Geografi & Peta',
  },
  {
    pattern: /gunung|bromo|vulkan|kaldera|pendakian|sabana|danau|komodo|gempa|cincin api|mdpl/i,
    photoId: 'volcano',
    bgPattern: 'topo_map',
    paletteId: 'senja-volcano',
    label: 'Gunung & Vulkanik',
  },
  {
    pattern: /sawah|tani|padi|organik|hidroponik|pangan|panen|subak|terasering|nyepi|waisak|toga|tanaman obat|gowes|panahan/i,
    photoId: 'agro',
    bgPattern: 'botanical_leaves',
    paletteId: 'hutan-rimba',
    label: 'Pertanian & Alam Hijau',
  },
  {
    pattern: /hutan|pohon|mangrove|rimba|alam|daun|bumi|flora|fauna|adiwiyata|sampah|iklim|longsor|mata air|curug|pinus|camping|persami/i,
    photoId: 'forest',
    bgPattern: 'botanical_leaves',
    paletteId: 'hutan-rimba',
    label: 'Hutan & Lingkungan',
  },
  {
    pattern: /batik|wayang|tari|tenun|adat|anyaman|budaya|tradisi|kerajinan|canting/i,
    photoId: 'batik',
    bgPattern: 'paper_grain',
    paletteId: 'peta-klasik',
    label: 'Batik & Budaya',
  },
  {
    pattern: /lukis|seni|kanvas|desain|kriya|ilustrasi|keramik|gerabah|teater|kaligrafi|fotografi|reels|bauhaus|pameran|mading|jurnalistik/i,
    photoId: 'art',
    bgPattern: 'geo_bauhaus',
    paletteId: 'maroon-kampus',
    label: 'Seni & Kreatif',
  },
  {
    pattern: /sehat|posyandu|imunisasi|stunting|dokter|klinik|obat|apotek|gigi|dbd|donor|pmr|p3k|tensi|gula|mental|gizi|piringku|cuci tangan|tidur|rokok|ibu hamil|lansia/i,
    photoId: 'health',
    bgPattern: 'dot_matrix',
    paletteId: 'hijau-adiwiyata',
    label: 'Kesehatan & Posyandu',
  },
  {
    pattern: /coding|web|siber|data|ui\/ux|robot|aplikasi|startup|hackathon|komputer|jaringan|cloud|server|3d|animasi|freelance|digital|webinar|servis hp|laptop/i,
    photoId: 'tech',
    bgPattern: 'blueprint_grid',
    paletteId: 'grafit-tegas',
    label: 'Teknologi & Karier',
  },
  {
    pattern: /ramadan|idul|masjid|kajian|islam|jumat berbagi|kurban|sedekah|pengajian|amal|donasi|bakti sosial|rohis/i,
    photoId: 'mosque',
    bgPattern: 'sunburst',
    paletteId: 'hijau-adiwiyata',
    label: 'Ibadah & Sosial',
  },
  {
    pattern: /nikah|walimah|bunga|wedding|aqiqah|syukuran|natal|imlek|tahun baru|hampers|florist|buket|salon|cantik/i,
    photoId: 'wedding',
    bgPattern: 'paper_grain',
    paletteId: 'maroon-kampus',
    label: 'Acara & Perayaan',
  },
  {
    pattern: /roti|kue|bakery|croissant|lapis|jajanan|snack|bolu|pastry/i,
    photoId: 'bakery',
    bgPattern: 'paper_grain',
    paletteId: 'espresso-kafe',
    label: 'Bakery & Kue',
  },
  {
    pattern: /kopi|kafe|cafe|espresso|latte|barista|kedai kopi/i,
    photoId: 'coffee',
    bgPattern: 'paper_grain',
    paletteId: 'espresso-kafe',
    label: 'Kopi & Kafe',
  },
  {
    pattern: /geprek|bakso|soto|ayam|mie|catering|katering|kantin|nasi|makan|warung|frozen|bazar|bumbu/i,
    photoId: 'kantin',
    bgPattern: 'sunburst',
    paletteId: 'kunyit-kantin',
    label: 'Kuliner & Kantin',
  },
  {
    pattern: /toko|umkm|laundry|barber|bengkel|kelontong|reseller|koperasi|oleh-oleh|opening|sepatu|promo|diskon/i,
    photoId: 'umkm',
    bgPattern: 'diagonal_stripes',
    paletteId: 'arsitektur-hangat',
    label: 'Toko & UMKM',
  },
  {
    pattern: /badminton|bulu tangkis|voli|pingpong|tenis meja|catur|raket|kok/i,
    photoId: 'badminton',
    bgPattern: 'diagonal_stripes',
    paletteId: 'biru-osis',
    label: 'Bulu Tangkis & Indoor',
  },
  {
    pattern: /futsal|basket|bola|lari|run|liga|turnamen|olahraga|senam/i,
    photoId: 'futsal',
    bgPattern: 'diagonal_stripes',
    paletteId: 'biru-osis',
    label: 'Olahraga & Kompetisi',
  },
  {
    pattern: /musik|akustik|band|podcast|playlist|lagu|konser|paduan suara|puisi|film/i,
    photoId: 'music',
    bgPattern: 'sunburst',
    paletteId: 'senja-volcano',
    label: 'Musik & Audio',
  },
  {
    pattern: /buku|perpus|literasi|cerpen|baca|ujian|matematika|debat|cerdas cermat/i,
    photoId: 'library',
    bgPattern: 'paper_grain',
    paletteId: 'nila-resmi',
    label: 'Literasi & Belajar',
  },
  {
    pattern: /farewell|end\b|wisuda|reuni|kenangan|perpisahan|ultah|ulang tahun|angkatan/i,
    photoId: 'farewell',
    bgPattern: 'dot_matrix',
    paletteId: 'grafit-tegas',
    label: 'Kenangan & Wisuda',
  },
  {
    pattern: /hut|17|merdeka|upacara|paskibra|pahlawan|guru|sejarah|silat|kerja bakti|rapat|siskamling|ronda|iuran|posko/i,
    photoId: 'ceremony',
    bgPattern: 'sunburst',
    paletteId: 'merah-putih',
    label: 'Nasional & Warga',
  },
  {
    pattern: /ppdb|kampus|sekolah|beasiswa|magang|interview|cv|ijazah|rapor|piket|lab|kelas/i,
    photoId: 'campus',
    bgPattern: 'dot_matrix',
    paletteId: 'biru-osis',
    label: 'Sekolah & Kampus',
  },
];

export function matchThemeAssetsByText(title: string, subtitle = ''): ThemeMatchResult | null {
  const combined = `${title} ${subtitle}`.trim();
  if (!combined) return null;
  for (const rule of RULES) {
    if (rule.pattern.test(combined)) {
      return {
        photoId: rule.photoId,
        photoUrl: GENERATED_PHOTOS[rule.photoId],
        bgPattern: rule.bgPattern,
        paletteId: rule.paletteId,
        label: rule.label,
      };
    }
  }
  return null;
}
