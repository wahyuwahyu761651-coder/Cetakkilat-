import { PrayerRegion } from '../types';

export interface PrayerTimesResult {
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  label: string;
  zone: string;
}

export const INDONESIA_PRAYER_REGIONS: PrayerRegion[] = [
  { id: 'jakarta-pusat', name: 'Jakarta Pusat', province: 'DKI Jakarta', lat: -6.1862, lng: 106.8341, utcOffset: 7 },
  { id: 'jakarta-selatan', name: 'Jakarta Selatan (Jaksel)', province: 'DKI Jakarta', lat: -6.2615, lng: 106.8106, utcOffset: 7 },
  { id: 'jakarta-barat', name: 'Jakarta Barat', province: 'DKI Jakarta', lat: -6.1683, lng: 106.7589, utcOffset: 7 },
  { id: 'jakarta-timur', name: 'Jakarta Timur', province: 'DKI Jakarta', lat: -6.225, lng: 106.9004, utcOffset: 7 },
  { id: 'jakarta-utara', name: 'Jakarta Utara', province: 'DKI Jakarta', lat: -6.1384, lng: 106.8639, utcOffset: 7 },
  { id: 'bandung', name: 'Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191, utcOffset: 7 },
  { id: 'bekasi', name: 'Bekasi', province: 'Jawa Barat', lat: -6.2383, lng: 106.9756, utcOffset: 7 },
  { id: 'bogor', name: 'Bogor', province: 'Jawa Barat', lat: -6.5971, lng: 106.806, utcOffset: 7 },
  { id: 'depok', name: 'Depok', province: 'Jawa Barat', lat: -6.4025, lng: 106.7942, utcOffset: 7 },
  { id: 'tangerang', name: 'Tangerang', province: 'Banten', lat: -6.1783, lng: 106.6319, utcOffset: 7 },
  { id: 'serang', name: 'Serang', province: 'Banten', lat: -6.1201, lng: 106.1503, utcOffset: 7 },
  { id: 'cirebon', name: 'Cirebon', province: 'Jawa Barat', lat: -6.732, lng: 108.5523, utcOffset: 7 },
  { id: 'garut', name: 'Garut', province: 'Jawa Barat', lat: -7.2279, lng: 107.9087, utcOffset: 7 },
  { id: 'tasikmalaya', name: 'Tasikmalaya', province: 'Jawa Barat', lat: -7.3274, lng: 108.2207, utcOffset: 7 },
  { id: 'karawang', name: 'Karawang', province: 'Jawa Barat', lat: -6.3227, lng: 107.3376, utcOffset: 7 },
  { id: 'sukabumi', name: 'Sukabumi', province: 'Jawa Barat', lat: -6.9277, lng: 106.93, utcOffset: 7 },
  { id: 'semarang', name: 'Semarang', province: 'Jawa Tengah', lat: -6.9667, lng: 110.4167, utcOffset: 7 },
  { id: 'surakarta', name: 'Surakarta (Solo)', province: 'Jawa Tengah', lat: -7.5755, lng: 110.8243, utcOffset: 7 },
  { id: 'magelang', name: 'Magelang', province: 'Jawa Tengah', lat: -7.4797, lng: 110.2177, utcOffset: 7 },
  { id: 'purwokerto', name: 'Purwokerto / Banyumas', province: 'Jawa Tengah', lat: -7.4244, lng: 109.2302, utcOffset: 7 },
  { id: 'tegal', name: 'Tegal', province: 'Jawa Tengah', lat: -6.8694, lng: 109.1402, utcOffset: 7 },
  { id: 'pekalongan', name: 'Pekalongan', province: 'Jawa Tengah', lat: -6.8898, lng: 109.6746, utcOffset: 7 },
  { id: 'yogyakarta', name: 'Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695, utcOffset: 7 },
  { id: 'sleman', name: 'Sleman', province: 'DI Yogyakarta', lat: -7.7166, lng: 110.3556, utcOffset: 7 },
  { id: 'bantul', name: 'Bantul', province: 'DI Yogyakarta', lat: -7.8881, lng: 110.3289, utcOffset: 7 },
  { id: 'surabaya', name: 'Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521, utcOffset: 7 },
  { id: 'malang', name: 'Malang', province: 'Jawa Timur', lat: -7.9666, lng: 112.6326, utcOffset: 7 },
  { id: 'sidoarjo', name: 'Sidoarjo', province: 'Jawa Timur', lat: -7.4478, lng: 112.7183, utcOffset: 7 },
  { id: 'gresik', name: 'Gresik', province: 'Jawa Timur', lat: -7.1566, lng: 112.6555, utcOffset: 7 },
  { id: 'kediri', name: 'Kediri', province: 'Jawa Timur', lat: -7.848, lng: 112.0178, utcOffset: 7 },
  { id: 'jember', name: 'Jember', province: 'Jawa Timur', lat: -8.1721, lng: 113.7007, utcOffset: 7 },
  { id: 'banyuwangi', name: 'Banyuwangi', province: 'Jawa Timur', lat: -8.2192, lng: 114.3691, utcOffset: 7 },
  { id: 'medan', name: 'Medan', province: 'Sumatera Utara', lat: 3.5952, lng: 98.6722, utcOffset: 7 },
  { id: 'aceh', name: 'Banda Aceh', province: 'Aceh', lat: 5.5483, lng: 95.3238, utcOffset: 7 },
  { id: 'padang', name: 'Padang', province: 'Sumatera Barat', lat: -0.9471, lng: 100.4172, utcOffset: 7 },
  { id: 'pekanbaru', name: 'Pekanbaru', province: 'Riau', lat: 0.5071, lng: 101.4478, utcOffset: 7 },
  { id: 'batam', name: 'Batam', province: 'Kepulauan Riau', lat: 1.0456, lng: 104.0305, utcOffset: 7 },
  { id: 'palembang', name: 'Palembang', province: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754, utcOffset: 7 },
  { id: 'lampung', name: 'Bandar Lampung', province: 'Lampung', lat: -5.3971, lng: 105.2668, utcOffset: 7 },
  { id: 'jambi', name: 'Jambi', province: 'Jambi', lat: -1.6101, lng: 103.6131, utcOffset: 7 },
  { id: 'pontianak', name: 'Pontianak', province: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425, utcOffset: 7 },
  { id: 'palangkaraya', name: 'Palangka Raya', province: 'Kalimantan Tengah', lat: -2.2161, lng: 113.914, utcOffset: 7 },
  { id: 'banjarmasin', name: 'Banjarmasin', province: 'Kalimantan Selatan', lat: -3.3186, lng: 114.5944, utcOffset: 8 },
  { id: 'balikpapan', name: 'Balikpapan', province: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529, utcOffset: 8 },
  { id: 'samarinda', name: 'Samarinda', province: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536, utcOffset: 8 },
  { id: 'denpasar', name: 'Denpasar', province: 'Bali', lat: -8.6705, lng: 115.2126, utcOffset: 8 },
  { id: 'mataram', name: 'Mataram', province: 'NTB', lat: -8.5833, lng: 116.1167, utcOffset: 8 },
  { id: 'kupang', name: 'Kupang', province: 'NTT', lat: -10.1772, lng: 123.607, utcOffset: 8 },
  { id: 'makassar', name: 'Makassar', province: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327, utcOffset: 8 },
  { id: 'manado', name: 'Manado', province: 'Sulawesi Utara', lat: 1.4748, lng: 124.8421, utcOffset: 8 },
  { id: 'palu', name: 'Palu', province: 'Sulawesi Tengah', lat: -0.8917, lng: 119.8707, utcOffset: 8 },
  { id: 'kendari', name: 'Kendari', province: 'Sulawesi Tenggara', lat: -3.9985, lng: 122.5129, utcOffset: 8 },
  { id: 'ambon', name: 'Ambon', province: 'Maluku', lat: -3.6954, lng: 128.1814, utcOffset: 9 },
  { id: 'jayapura', name: 'Jayapura', province: 'Papua', lat: -2.5916, lng: 140.669, utcOffset: 9 },
  { id: 'sorong', name: 'Sorong', province: 'Papua Barat Daya', lat: -0.8762, lng: 131.2558, utcOffset: 9 },
  { id: 'ciputat', name: 'Ciputat', province: 'Tangerang Selatan', lat: -6.3088, lng: 106.7534, utcOffset: 7 },
  { id: 'cibinong', name: 'Cibinong', province: 'Kab. Bogor', lat: -6.4816, lng: 106.8543, utcOffset: 7 },
  { id: 'cimahi', name: 'Cimahi', province: 'Jawa Barat', lat: -6.8722, lng: 107.5425, utcOffset: 7 },
  { id: 'kebayoran-baru', name: 'Kebayoran Baru', province: 'Jakarta Selatan', lat: -6.2442, lng: 106.7985, utcOffset: 7 },
  { id: 'tebet', name: 'Tebet', province: 'Jakarta Selatan', lat: -6.2297, lng: 106.8562, utcOffset: 7 },
  { id: 'kemang', name: 'Kemang', province: 'Jakarta Selatan', lat: -6.2607, lng: 106.8136, utcOffset: 7 },
  { id: 'kelapa-gading', name: 'Kelapa Gading', province: 'Jakarta Utara', lat: -6.1612, lng: 106.9056, utcOffset: 7 },
];

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

function fmtHour(h: number): string {
  const normalized = ((h % 24) + 24) % 24;
  const hh = Math.floor(normalized);
  const mm = Math.round((normalized - hh) * 60);
  const finalH = mm === 60 ? (hh + 1) % 24 : hh;
  const finalM = mm === 60 ? 0 : mm;
  return `${String(finalH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
}

/**
 * Lightweight Kemenag-style astronomical prayer time calculation (works fully offline!).
 */
export function calculatePrayerTimes(region: PrayerRegion, date = new Date()): PrayerTimesResult {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jd =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  const d = jd - 2451545.0;
  const g = ((357.529 + 0.98560028 * d) % 360 + 360) % 360;
  const q = ((280.459 + 0.98564736 * d) % 360 + 360) % 360;
  const L = ((q + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g))) % 360 + 360) % 360;
  const e = 23.439 - 0.00000036 * d;
  const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));

  let ra = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
  ra = ((ra % 24) + 24) % 24;
  let eqT = q / 15 - ra;
  if (eqT > 12) eqT -= 24;
  if (eqT < -12) eqT += 24;

  // Always show WIB (UTC+7) offset conversion or local zone note clearly
  const zoneOffset = 7; // WIB default per user specification
  const transit = 12 + zoneOffset - region.lng / 15 - eqT;

  const hourAngle = (angle: number) => {
    const cosH =
      (Math.sin(toRad(angle)) - Math.sin(toRad(region.lat)) * Math.sin(toRad(decl))) /
      (Math.cos(toRad(region.lat)) * Math.cos(toRad(decl)));
    const clamped = Math.min(1, Math.max(-1, cosH));
    return toDeg(Math.acos(clamped)) / 15;
  };

  const asharAngle = toDeg(Math.atan(1 / (1 + Math.tan(toRad(Math.abs(region.lat - decl))))));

  const subuh = transit - hourAngle(-20) + 2 / 60;
  const dzuhur = transit + 2 / 60;
  const ashar = transit + hourAngle(asharAngle) + 2 / 60;
  const maghrib = transit + hourAngle(-0.833) + 2 / 60;
  const isya = transit + hourAngle(-18) + 2 / 60;

  return {
    subuh: fmtHour(subuh),
    dzuhur: fmtHour(dzuhur),
    ashar: fmtHour(ashar),
    maghrib: fmtHour(maghrib),
    isya: fmtHour(isya),
    label: `${region.name}, ${region.province}`,
    zone: 'WIB',
  };
}

export async function searchPrayerRegionsOnline(
  query: string,
  options: { manualOffline: boolean; isOnline: boolean }
): Promise<{ regions: PrayerRegion[]; error?: string; offlineFallback?: boolean }> {
  const q = query.trim().toLowerCase();
  const localMatches = q
    ? INDONESIA_PRAYER_REGIONS.filter(
        (r) => r.name.toLowerCase().includes(q) || r.province.toLowerCase().includes(q)
      )
    : INDONESIA_PRAYER_REGIONS;

  if (options.manualOffline) {
    return {
      regions: localMatches,
      error: 'Mode Offline aktif, matikan Mode Offline untuk mencari wilayah online.',
      offlineFallback: true,
    };
  }
  if (!options.isOnline || q.length < 3) {
    return { regions: localMatches };
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&countrycodes=id&limit=8&q=${encodeURIComponent(query)}`
    );
    if (!res.ok) return { regions: localMatches };
    const data = (await res.json()) as Array<{
      place_id: number;
      display_name: string;
      lat: string;
      lon: string;
    }>;
    const onlineMatches: PrayerRegion[] = data.map((item) => {
      const parts = item.display_name.split(',').map((s) => s.trim());
      return {
        id: `osm-${item.place_id}`,
        name: parts[0] || query,
        province: parts.slice(1, 3).join(', ') || 'Indonesia',
        lat: Number(item.lat),
        lng: Number(item.lon),
        utcOffset: 7,
      };
    });
    const merged = [...onlineMatches];
    for (const loc of localMatches) {
      if (!merged.some((m) => m.name.toLowerCase() === loc.name.toLowerCase())) {
        merged.push(loc);
      }
    }
    return { regions: merged.slice(0, 20) };
  } catch {
    return { regions: localMatches };
  }
}
