import {
  BackgroundPatternId,
  PhotoFilterId,
  PosterFontStyle,
  TemplateDefinition,
} from '../types';
import { THEMED_GENERATED_PHOTOS } from '../data/themedTemplates';
import { hashTextSeed } from './posterBackgrounds';

const P = THEMED_GENERATED_PHOTOS;
type PhotoKey = keyof typeof P;

const FINE_PHOTO_RULES: { pattern: RegExp; photos: PhotoKey[] }[] = [
  { pattern: /\b(miliarder|aset|kekayaan|saham|investasi|uang|modal|profit|omzet|gaji|finansial|rich|old money|cashflow|bunga majemuk|pensiun|skyline|eksekutif)\b/i, photos: ['luxurySkyline'] },
  { pattern: /\b(juara|piala|trofi|medali|olimpiade|anugerah|penghargaan|piagam|sertifikat|prestasi|award|champion|rekor)\b/i, photos: ['trophyGold', 'ceremony'] },
  { pattern: /\b(interior|dapur|sofa|ruang tamu|renovasi|furniture|furnitur|apartemen|kamar|homestay|dekorasi|minimalis|skandinavia)\b/i, photos: ['interiorRoom', 'architecture'] },
  { pattern: /\b(pantai|karang|koral|snorkeling|diving|pulau|raja ampat|labuan|pesisir|tanjung|teluk|pasir putih|wisata bahari)\b/i, photos: ['beachCoral', 'ocean'] },
  { pattern: /\b(roket|satelit|mars|orbit|teleskop|gerhana|astronomi|meteor|nasa|kosmos|misi luar)\b/i, photos: ['rocketCosmos', 'space'] },
  { pattern: /\b(gizi|nutrisi|diet|salad|buah|piringku|kalori|vitamin|sarapan|veggie|detox|stunting|mpasi)\b/i, photos: ['healthyWellness', 'health'] },
  { pattern: /\b(robot|mikrokontroler|arduino|iot|hardware|server|cyber|siber|data|jaringan|ai|hackathon|coding|startup|aplikasi|web)\b|ui\/ux/i, photos: ['roboticsLab', 'tech'] },
  { pattern: /\b(pendakian|gunung|puncak|semeru|rinjani|bromo|mdpl|hiking|camping|persami|ekspedisi|petualang|sunrise|kabut)\b/i, photos: ['mountainSunrise', 'volcano'] },
  { pattern: /\b(lari|maraton|run|jogging|sprint|atletik|olahraga|stamina|kebugaran|senam|gym|fitness)\b/i, photos: ['marathonRunner', 'futsal'] },
  { pattern: /\b(sate|bakso|soto|nasi|lontong|rendang|kuliner|warung|makan|resep|bumbu|catering|katering|geprek|ayam|mie)\b/i, photos: ['indonesianSatay', 'kantin'] },
  { pattern: /\b(tari|wayang|pentas|budaya|seni daerah|tradisi|gamelan|panggung|teater|festival seni|adat)\b/i, photos: ['culturalDance', 'batik'] },
  { pattern: /\b(buket|bunga|florist|mawar|hampers|kado|gift|anniversary|wisuda|ucapan|terima kasih|self love)\b/i, photos: ['floristBouquet', 'wedding'] },
  { pattern: /\b(laut|penyu|ikan|samudra|bahari|ombak|nelayan|garam|mercusuar|rumput laut)\b/i, photos: ['ocean', 'beachCoral'] },
  { pattern: /\b(angkasa|bintang|galaksi|nebula|planet|bulan|tata surya|rasi)\b/i, photos: ['space', 'rocketCosmos'] },
  { pattern: /\b(rumah|arsitektur|denah|fasad|atap|ruko|properti|perumahan|hunian|kos|rab|bangunan|tipe 36|tipe 45)\b/i, photos: ['architecture', 'interiorRoom'] },
  { pattern: /\b(peta|geografi|kompas|atlas|provinsi|karst|navigasi|topografi|bujur|lintang|kartografi|sungai|curah hujan)\b/i, photos: ['geography', 'mountainSunrise'] },
  { pattern: /\b(hutan|pohon|mangrove|rimba|alam|daun|bumi|flora|fauna|adiwiyata|sampah|iklim|longsor|mata air|curug|pinus)\b/i, photos: ['forest', 'adiwiyata'] },
  { pattern: /\b(sawah|tani|padi|organik|hidroponik|pangan|panen|subak|terasering|nyepi|waisak|toga)\b/i, photos: ['agro', 'forest'] },
  { pattern: /\b(batik|tenun|anyaman|kerajinan|canting|ukir)\b/i, photos: ['batik', 'culturalDance'] },
  { pattern: /\b(lukis|seni|kanvas|desain|kriya|ilustrasi|keramik|gerabah|kaligrafi|fotografi|reels|bauhaus|pameran|mading|jurnalistik)\b/i, photos: ['art', 'culturalDance'] },
  { pattern: /\b(posyandu|imunisasi|dokter|klinik|obat|apotek|gigi|dbd|donor|pmr|p3k|tensi|gula|mental|cuci tangan|tidur|rokok|ibu hamil|lansia|sehat)\b/i, photos: ['health', 'healthyWellness'] },
  { pattern: /\b(ramadan|idul|masjid|kajian|islam|jumat berbagi|kurban|sedekah|pengajian|amal|donasi|bakti sosial|rohis)\b/i, photos: ['mosque', 'floristBouquet'] },
  { pattern: /\b(roti|kue|bakery|croissant|lapis|jajanan|snack|bolu|pastry)\b/i, photos: ['bakery', 'coffee'] },
  { pattern: /\b(kopi|kafe|cafe|espresso|latte|barista|kedai kopi)\b/i, photos: ['coffee', 'bakery'] },
  { pattern: /\b(badminton|bulu tangkis|voli|pingpong|tenis meja|catur|raket|kok)\b/i, photos: ['badminton', 'marathonRunner'] },
  { pattern: /\b(futsal|basket|bola|liga|turnamen)\b/i, photos: ['futsal', 'marathonRunner'] },
  { pattern: /\b(musik|akustik|band|podcast|playlist|lagu|konser|paduan suara|puisi|film)\b/i, photos: ['music', 'osis'] },
  { pattern: /\b(buku|perpus|literasi|cerpen|baca|ujian|matematika|debat|cerdas cermat)\b/i, photos: ['library', 'campus'] },
  { pattern: /\b(toko|umkm|laundry|barber|bengkel|kelontong|reseller|koperasi|oleh-oleh|opening|sepatu|promo|diskon)\b/i, photos: ['umkm', 'indonesianSatay'] },
  { pattern: /\b(farewell|end|reuni|kenangan|perpisahan|ultah|ulang tahun|angkatan)\b/i, photos: ['farewell', 'floristBouquet'] },
  { pattern: /\b(hut|17|merdeka|upacara|paskibra|pahlawan|guru|sejarah|silat|kerja bakti|rapat|siskamling|ronda|iuran|posko)\b/i, photos: ['ceremony', 'culturalDance'] },
  { pattern: /\b(ppdb|kampus|sekolah|beasiswa|magang|interview|cv|ijazah|rapor|piket|lab|kelas)\b/i, photos: ['campus', 'library'] },
];

const PATTERN_BY_CATEGORY: Record<string, BackgroundPatternId[]> = {
  geografi: ['topo_map', 'paper_grain', 'sunburst'],
  lautan: ['ocean_waves', 'starfield', 'dot_matrix'],
  arsitektur: ['blueprint_grid', 'geo_bauhaus', 'diagonal_stripes'],
  seni: ['geo_bauhaus', 'paper_grain', 'sunburst'],
  kesehatan: ['dot_matrix', 'botanical_leaves', 'paper_grain'],
  teknologi: ['blueprint_grid', 'dot_matrix', 'diagonal_stripes'],
  komunitas: ['sunburst', 'paper_grain', 'diagonal_stripes'],
  olahraga: ['diagonal_stripes', 'sunburst', 'dot_matrix'],
  kelas: ['dot_matrix', 'blueprint_grid', 'geo_bauhaus'],
  osis: ['sunburst', 'diagonal_stripes', 'geo_bauhaus'],
  pengumuman: ['paper_grain', 'dot_matrix', 'blueprint_grid'],
  umkm: ['sunburst', 'paper_grain', 'diagonal_stripes'],
  kampanye: ['diagonal_stripes', 'geo_bauhaus', 'botanical_leaves'],
  kreatif: ['geo_bauhaus', 'dot_matrix', 'starfield'],
  quotes: ['starfield', 'sunburst', 'diagonal_stripes', 'paper_grain', 'topo_map', 'geo_bauhaus'],
  penghargaan: ['sunburst', 'paper_grain', 'dot_matrix', 'blueprint_grid'],
  laporan: ['paper_grain', 'blueprint_grid', 'dot_matrix'],
};

const FONT_POOL: PosterFontStyle[] = ['display', 'editorial', 'condensed', 'mono'];
const FILTER_POOL: PhotoFilterId[] = ['none', 'warm', 'contrast', 'fade', 'none'];

const PRESERVE_EXACT_IDS = new Set([
  'jadwal_piket',
  'jadwal_pelajaran',
  'struktur_kelas',
  'welcome_end',
  'ucapan_hari_besar',
  'sertifikat_lomba',
  'osis_event',
  'pengumuman_resmi',
  'kantin_promo',
  'anti_bullying',
  'adiwiyata_sampah',
  'ppdb_rekrutmen',
  'lost_and_found',
]);

/**
 * Diversifies photo selection, 3D background motif, typography style, and photo tone
 * across all 1,116 templates deterministically so every card matches its own text and looks distinct like Canva.
 */
export function diversifyCatalogTemplates(templates: TemplateDefinition[]): TemplateDefinition[] {
  return templates.map((tpl) => {
    if (PRESERVE_EXACT_IDS.has(tpl.id) || tpl.layoutId === 'laporan_resmi') {
      return tpl;
    }

    const seed = hashTextSeed(`${tpl.id}::${tpl.defaultContent.title}::${tpl.defaultContent.subtitle}`);
    const combined = `${tpl.name} ${tpl.defaultContent.title} ${tpl.defaultContent.subtitle} ${tpl.defaultContent.kicker}`;

    let nextPhoto = tpl.defaultContent.photoDataUrl;
    if (tpl.supportsPhoto && tpl.defaultContent.showPhoto) {
      for (const rule of FINE_PHOTO_RULES) {
        if (rule.pattern.test(combined)) {
          const pickedKey = rule.photos[seed % rule.photos.length];
          nextPhoto = P[pickedKey];
          break;
        }
      }
    }

    const patPool = PATTERN_BY_CATEGORY[tpl.category] || ['paper_grain', 'dot_matrix', 'sunburst'];
    const nextPattern =
      tpl.defaultContent.bgPattern === 'none'
        ? 'none'
        : tpl.id.startsWith('id_')
          ? patPool[(seed >>> 3) % patPool.length]
          : tpl.defaultContent.bgPattern || patPool[(seed >>> 3) % patPool.length];

    const nextFont =
      tpl.defaultContent.fontStyle || FONT_POOL[(seed >>> 5) % FONT_POOL.length];

    const nextFilter =
      tpl.supportsPhoto && tpl.defaultContent.showPhoto && !tpl.defaultContent.photoFilter
        ? FILTER_POOL[(seed >>> 7) % FILTER_POOL.length]
        : tpl.defaultContent.photoFilter;

    return {
      ...tpl,
      defaultContent: {
        ...tpl.defaultContent,
        photoDataUrl: nextPhoto,
        bgPattern: nextPattern,
        fontStyle: nextFont,
        photoFilter: nextFilter,
        depth3d: tpl.defaultContent.depth3d ?? true,
      },
    };
  });
}
