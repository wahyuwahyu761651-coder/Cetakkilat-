import { QuoteThemeId } from '../types';
import { GENERATED_PHOTOS } from './presets';

export interface QuoteThemeDef {
  id: QuoteThemeId;
  label: string;
  shortLabel: string;
  description: string;
  bgPhoto: string;
  gradientCss: string;
  overlayCss: string;
  accentColor: string;
  textColor: string;
  subColor: string;
  canvasColors: [string, string, string];
  sampleQuote: string;
  sampleAuthor: string;
}

export interface PresetQuote {
  id: string;
  author: string;
  category: 'Miliarder' | 'Warren Buffett' | 'Timothy Ronald' | 'Gabriel Rey' | 'Ardy Hakim';
  text: string;
  recommendedTheme: QuoteThemeId;
}

/**
 * 10 BRAND NEW, DISTINCT quote themes with exact 1-to-1 photo matching:
 * 1. Buku = close-up buku saja tanpa orang (bukan perpustakaan)
 * 2. Pemandangan Dubai = Dubai siang Burj Khalifa
 * 3. Jaksel = Jakarta Selatan (skyline SCBD Sudirman senja & rooftop)
 * 4. Masjid Senja = masjid matahari terbenam
 * 5. Gunung = pegunungan berkabut
 * 6. Lautan Dalam = bawah laut dalam biru gelap (bukan Laut Malam)
 * 7. Kota Dubai = Dubai malam lampu gedung Burj Khalifa
 * 8. Perpustakaan = ruangan rak buku luas (beda dari Buku)
 * 9. Meja Kerja Engineer = meja laptop peralatan teknik
 * 10. Langit Bintang = langit malam penuh bintang
 */
export const NEW_QUOTE_IMAGES = {
  buku: '/src/assets/images/quote_buku_closeup_1797758826312.jpg',
  pemandanganDubai: '/src/assets/images/quote_dubai_day_1797758827415.jpg',
  jaksel: '/src/assets/images/quote_jaksel_jakarta_1797759391422.jpg',
  masjidSenja: GENERATED_PHOTOS.mosque,
  gunung: GENERATED_PHOTOS.mountainSunrise,
  lautanDalam: '/src/assets/images/quote_lautan_dalam_1797758826198.jpg',
  kotaDubai: '/src/assets/images/quote_kota_dubai_night_1797758825640.jpg',
  perpustakaan: '/src/assets/images/quote_perpustakaan_hall_1797758828959.jpg',
  mejaEngineer: '/src/assets/images/quote_meja_engineer_1797758826528.jpg',
  langitBintang: GENERATED_PHOTOS.space,
} as const;

export const DUBAI_BANNER_NIGHT = NEW_QUOTE_IMAGES.kotaDubai;

export const QUOTE_THEMES: QuoteThemeDef[] = [
  {
    id: 'buku',
    label: '1. Buku',
    shortLabel: 'Buku',
    description: 'Close-up tumpukan buku tanpa orang',
    bgPhoto: NEW_QUOTE_IMAGES.buku,
    gradientCss: 'linear-gradient(155deg, #2C1E14 0%, #573B26 52%, #1A120B 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(16,10,5,0.32) 0%, rgba(12,8,4,0.82) 100%)',
    accentColor: '#FBBF24',
    textColor: '#FEF3C7',
    subColor: '#FDE68A',
    canvasColors: ['#2C1E14', '#5C3A21', '#140E09'],
    sampleQuote: 'Satu halaman setiap hari mampu mengubah cara pandangmu selamanya.',
    sampleAuthor: 'Warren Buffett',
  },
  {
    id: 'pemandangan_dubai',
    label: '2. Pemandangan Dubai',
    shortLabel: 'Dubai',
    description: 'Dubai siang dengan Burj Khalifa',
    bgPhoto: NEW_QUOTE_IMAGES.pemandanganDubai,
    gradientCss: 'linear-gradient(160deg, #0D1B2A 0%, #1B3A5F 48%, #B45309 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(8,14,28,0.22) 0%, rgba(6,11,22,0.84) 100%)',
    accentColor: '#FACC15',
    textColor: '#FFFFFF',
    subColor: '#FDE047',
    canvasColors: ['#0F2038', '#1E3A5F', '#0A0F1E'],
    sampleQuote: 'Bermimpilah setinggi langit; langkah disiplin akan membawamu ke puncak.',
    sampleAuthor: 'Pesan Miliarder',
  },
  {
    id: 'jaksel',
    label: '3. Jaksel',
    shortLabel: 'Jaksel',
    description: 'Jakarta Selatan · Skyline SCBD Sudirman senja',
    bgPhoto: NEW_QUOTE_IMAGES.jaksel,
    gradientCss: 'linear-gradient(160deg, #0D1B2E 0%, #1E3A5F 52%, #080D18 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(8,14,28,0.22) 0%, rgba(6,11,22,0.84) 100%)',
    accentColor: '#22D3EE',
    textColor: '#F8FAFC',
    subColor: '#67E8F9',
    canvasColors: ['#0F172A', '#1E3A5F', '#080D18'],
    sampleQuote: 'Di tengah gemerlap Jakarta Selatan, fokus bangun karya nyata yang berdampak besar.',
    sampleAuthor: 'Timothy Ronald',
  },
  {
    id: 'masjid_senja',
    label: '4. Masjid Senja',
    shortLabel: 'Masjid Senja',
    description: 'Masjid saat matahari terbenam',
    bgPhoto: NEW_QUOTE_IMAGES.masjidSenja,
    gradientCss: 'linear-gradient(160deg, #3B1F2B 0%, #7C2D12 45%, #0F172A 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(35,14,24,0.28) 0%, rgba(10,12,24,0.84) 100%)',
    accentColor: '#FBBF24',
    textColor: '#FFFBEB',
    subColor: '#FCD34D',
    canvasColors: ['#3B1D2A', '#9A3412', '#101426'],
    sampleQuote: 'Tenangkan hati di waktu senja; setiap doa yang tulus selalu menemukan jalan.',
    sampleAuthor: 'Ardy Hakim',
  },
  {
    id: 'gunung',
    label: '5. Gunung',
    shortLabel: 'Gunung',
    description: 'Pegunungan tinggi berkabut',
    bgPhoto: NEW_QUOTE_IMAGES.gunung,
    gradientCss: 'linear-gradient(160deg, #1E293B 0%, #0F766E 55%, #0B1120 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(15,23,42,0.26) 0%, rgba(8,14,24,0.84) 100%)',
    accentColor: '#34D399',
    textColor: '#F8FAFC',
    subColor: '#A7F3D0',
    canvasColors: ['#1E3A5F', '#0F766E', '#09111D'],
    sampleQuote: 'Puncak tertinggi hanya dicapai oleh mereka yang tidak menyerah di tengah kabut.',
    sampleAuthor: 'Gabriel Rey',
  },
  {
    id: 'laut_malam',
    label: '6. Lautan Dalam',
    shortLabel: 'Lautan Dalam',
    description: 'Bawah laut dalam biru gelap',
    bgPhoto: NEW_QUOTE_IMAGES.lautanDalam,
    gradientCss: 'linear-gradient(165deg, #031528 0%, #06395E 52%, #010814 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(2,14,32,0.28) 0%, rgba(1,8,20,0.86) 100%)',
    accentColor: '#38BDF8',
    textColor: '#F0F9FF',
    subColor: '#7DD3FC',
    canvasColors: ['#041E3A', '#064E77', '#010612'],
    sampleQuote: 'Kedalaman ketenangan melampaui riuh ombak di permukaan.',
    sampleAuthor: 'Gabriel Rey',
  },
  {
    id: 'kota_dubai',
    label: '7. Kota Dubai',
    shortLabel: 'Kota Dubai',
    description: 'Dubai malam lampu gedung Burj Khalifa',
    bgPhoto: NEW_QUOTE_IMAGES.kotaDubai,
    gradientCss: 'linear-gradient(155deg, #090D18 0%, #1E293B 46%, #854D0E 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(9,13,24,0.28) 0%, rgba(7,10,20,0.86) 100%)',
    accentColor: '#FACC15',
    textColor: '#FFFFFF',
    subColor: '#FDE047',
    canvasColors: ['#0B1120', '#1E3A5F', '#070B14'],
    sampleQuote: 'Disiplin saat orang lain terlelap adalah harga untuk kebebasan masa depan.',
    sampleAuthor: 'Timothy Ronald',
  },
  {
    id: 'perpustakaan',
    label: '8. Perpustakaan',
    shortLabel: 'Perpustakaan',
    description: 'Ruangan rak buku luas & klasik',
    bgPhoto: NEW_QUOTE_IMAGES.perpustakaan,
    gradientCss: 'linear-gradient(155deg, #1F1711 0%, #3F2D1D 52%, #110C08 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(22,14,9,0.34) 0%, rgba(12,8,5,0.86) 100%)',
    accentColor: '#F59E0B',
    textColor: '#FEFCE8',
    subColor: '#FDE68A',
    canvasColors: ['#291E16', '#4A3423', '#120C08'],
    sampleQuote: 'Risiko terbesar datang dari tidak tahu apa yang sedang kamu lakukan.',
    sampleAuthor: 'Warren Buffett',
  },
  {
    id: 'meja_engineer',
    label: '9. Meja Kerja Engineer',
    shortLabel: 'Engineer',
    description: 'Laptop & peralatan teknik di meja kerja',
    bgPhoto: NEW_QUOTE_IMAGES.mejaEngineer,
    gradientCss: 'linear-gradient(160deg, #0A1628 0%, #0E344F 50%, #07101C 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(8,18,34,0.32) 0%, rgba(4,10,20,0.88) 100%)',
    accentColor: '#22D3EE',
    textColor: '#ECFEFF',
    subColor: '#67E8F9',
    canvasColors: ['#0C1D35', '#0E3A5D', '#060D1A'],
    sampleQuote: 'Kerja presisi hari ini menciptakan sistem yang bekerja untukmu esok hari.',
    sampleAuthor: 'Timothy Ronald',
  },
  {
    id: 'langit_bintang',
    label: '10. Langit Bintang',
    shortLabel: 'Bintang',
    description: 'Langit malam penuh bintang berkilau',
    bgPhoto: NEW_QUOTE_IMAGES.langitBintang,
    gradientCss: 'linear-gradient(165deg, #09071A 0%, #1E1B4B 52%, #050814 100%)',
    overlayCss: 'linear-gradient(180deg, rgba(10,8,28,0.28) 0%, rgba(5,7,18,0.85) 100%)',
    accentColor: '#FACC15',
    textColor: '#FFFFFF',
    subColor: '#C4B5FD',
    canvasColors: ['#0B0A24', '#1E1B4B', '#050814'],
    sampleQuote: 'Waktu adalah aset termahal; gunakan untuk berkarya dan memberi manfaat.',
    sampleAuthor: 'Pesan Miliarder',
  },
];

export const PRESET_QUOTES: PresetQuote[] = [
  {
    id: 'q-wb-1',
    author: 'Warren Buffett',
    category: 'Warren Buffett',
    text: 'Investasi terbaik yang pernah bisa kamu lakukan adalah investasi pada dirimu sendiri.',
    recommendedTheme: 'buku',
  },
  {
    id: 'q-wb-2',
    author: 'Warren Buffett',
    category: 'Warren Buffett',
    text: 'Risiko datang dari tidak tahu apa yang sedang kamu lakukan. Belajarlah sebelum melangkah.',
    recommendedTheme: 'perpustakaan',
  },
  {
    id: 'q-wb-3',
    author: 'Warren Buffett',
    category: 'Warren Buffett',
    text: 'Jangan menabung apa yang tersisa setelah belanja, tapi belanjakan apa yang tersisa setelah menabung.',
    recommendedTheme: 'pemandangan_dubai',
  },
  {
    id: 'q-tr-1',
    author: 'Timothy Ronald',
    category: 'Timothy Ronald',
    text: 'Disiplin saat orang lain memilih nyaman adalah harga untuk kebebasan masa depan.',
    recommendedTheme: 'kota_dubai',
  },
  {
    id: 'q-tr-2',
    author: 'Timothy Ronald',
    category: 'Timothy Ronald',
    text: 'Uang datang kepada mereka yang membangun nilai nyata setiap hari tanpa alasan.',
    recommendedTheme: 'meja_engineer',
  },
  {
    id: 'q-tr-3',
    author: 'Timothy Ronald',
    category: 'Timothy Ronald',
    text: 'Fokus membangun skill berpenghasilan tinggi sebelum sibuk mengejar gaya hidup.',
    recommendedTheme: 'jaksel',
  },
  {
    id: 'q-gr-1',
    author: 'Gabriel Rey',
    category: 'Gabriel Rey',
    text: 'Konsistensi di kedalaman sunyi selalu melahirkan hasil besar yang dilihat semua orang.',
    recommendedTheme: 'laut_malam',
  },
  {
    id: 'q-gr-2',
    author: 'Gabriel Rey',
    category: 'Gabriel Rey',
    text: 'Pemenang tidak menunggu waktu yang sempurna; mereka memanfaatkan momentum hari ini.',
    recommendedTheme: 'gunung',
  },
  {
    id: 'q-ah-1',
    author: 'Ardy Hakim',
    category: 'Ardy Hakim',
    text: 'Tenangkan pikiran, rapikan langkah, dan biarkan kerja nyata berbicara lebih keras.',
    recommendedTheme: 'masjid_senja',
  },
  {
    id: 'q-ah-2',
    author: 'Ardy Hakim',
    category: 'Ardy Hakim',
    text: 'Setiap kegagalan kecil adalah data berharga untuk lompatan berikutnya.',
    recommendedTheme: 'langit_bintang',
  },
  {
    id: 'q-ml-1',
    author: 'Pesan Miliarder',
    category: 'Miliarder',
    text: 'Bangun kebiasaan yang diam-diam memisahkanmu dari rata-rata dalam 5 tahun ke depan.',
    recommendedTheme: 'pemandangan_dubai',
  },
  {
    id: 'q-ml-2',
    author: 'Pesan Miliarder',
    category: 'Miliarder',
    text: 'Waktu adalah aset termahal. Gunakan untuk berkarya, belajar, dan orang tersayang.',
    recommendedTheme: 'langit_bintang',
  },
];

export function drawQuotePosterToCanvas(
  canvas: HTMLCanvasElement,
  quoteText: string,
  author: string,
  themeId: QuoteThemeId,
  brandLabel = 'CetakKilat'
): Promise<void> {
  const theme = QUOTE_THEMES.find((t) => t.id === themeId) || QUOTE_THEMES[0];
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve();

  const renderTextAndDecor = () => {
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(6, 10, 20, 0.34)');
    scrim.addColorStop(0.5, 'rgba(6, 10, 20, 0.56)');
    scrim.addColorStop(1, 'rgba(6, 10, 20, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = `${theme.accentColor}66`;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    ctx.fillStyle = theme.accentColor;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(theme.shortLabel.toUpperCase(), W / 2, 130);

    ctx.fillStyle = `${theme.accentColor}CC`;
    ctx.font = '800 130px "Playfair Display", Georgia, serif';
    ctx.fillText('“', W / 2, 340);

    ctx.fillStyle = theme.textColor;
    ctx.font = '700 58px "Playfair Display", Georgia, serif';
    const maxW = W - 200;
    const words = (quoteText.trim() || theme.sampleQuote).split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineHeight = 82;
    const startY = Math.max(430, H / 2 - (lines.length * lineHeight) / 2 + 20);
    lines.slice(0, 9).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, startY + idx * lineHeight);
    });

    const divY = startY + Math.min(lines.length, 9) * lineHeight + 36;
    ctx.fillStyle = theme.accentColor;
    ctx.fillRect(W / 2 - 56, divY, 112, 5);

    ctx.fillStyle = theme.subColor;
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`— ${author.trim() || theme.sampleAuthor}`, W / 2, divY + 70);

    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(brandLabel, W / 2, H - 102);
  };

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.canvasColors[0]);
  bgGrad.addColorStop(0.55, theme.canvasColors[1]);
  bgGrad.addColorStop(1, theme.canvasColors[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const imgRatio = img.width / img.height;
        const canvasRatio = W / H;
        let dw = W;
        let dh = H;
        let dx = 0;
        let dy = 0;
        if (imgRatio > canvasRatio) {
          dw = H * imgRatio;
          dx = (W - dw) / 2;
        } else {
          dh = W / imgRatio;
          dy = (H - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
      } catch {
        // fallback gradient already drawn
      }
      renderTextAndDecor();
      resolve();
    };
    img.onerror = () => {
      renderTextAndDecor();
      resolve();
    };
    img.src = theme.bgPhoto;
  });
}
