/**
 * CetakKilat 3-Tier System: Gratis (with polite daily limits), Premium (unlimited), Owner (Rp0 forever)
 * Pure offline client-side persistence via localStorage. No API keys required.
 */

export type UserTier = 'gratis' | 'premium' | 'owner';

export type LimitFeatureKey =
  | 'download_poster'
  | 'save_project'
  | 'remove_bg'
  | 'quotes_ocr'
  | 'video_export'
  | 'pasfoto'
  | 'id_massal'
  | 'undangan'
  | 'studio_lagu'
  | 'asisten';

export interface LimitConfig {
  download_poster: number;
  save_project: number;
  remove_bg: number;
  quotes_ocr: number;
  video_export: number;
  pasfoto: number;
  id_massal: number;
  undangan: number;
  studio_lagu: number;
  asisten: number;
}

export const DEFAULT_GRATIS_LIMITS: LimitConfig = {
  download_poster: 5,
  save_project: 10,
  remove_bg: 3,
  quotes_ocr: 5,
  video_export: 2,
  pasfoto: 3,
  id_massal: 5,
  undangan: 1,
  studio_lagu: 1,
  asisten: 10,
};

export const LIMIT_LABELS: Record<LimitFeatureKey, { label: string; unit: string }> = {
  download_poster: { label: 'Download Template Poster', unit: 'x/hari' },
  save_project: { label: 'Simpan Proyek', unit: 'proyek' },
  remove_bg: { label: 'Hapus Background', unit: 'x/hari' },
  quotes_ocr: { label: 'Quotes OCR', unit: 'x/hari' },
  video_export: { label: 'Video Template (720p)', unit: 'x/hari' },
  pasfoto: { label: 'Pas Foto', unit: 'x/hari' },
  id_massal: { label: 'ID Massal', unit: 'nama' },
  undangan: { label: 'Undangan Digital', unit: 'undangan' },
  studio_lagu: { label: 'Download Studio Lagu', unit: 'x/hari' },
  asisten: { label: 'Asisten Pintar', unit: 'tanya/hari' },
};

export interface PremiumPackage {
  id: '7d' | '30d' | '1y' | 'lifetime';
  label: string;
  durationDays: number | null; // null = forever
  price: number;
}

export const DEFAULT_PACKAGES: PremiumPackage[] = [
  { id: '7d', label: '7 Hari', durationDays: 7, price: 15000 },
  { id: '30d', label: '30 Hari', durationDays: 30, price: 39000 },
  { id: '1y', label: '1 Tahun', durationDays: 365, price: 199000 },
  { id: 'lifetime', label: 'Selamanya', durationDays: null, price: 499000 },
];

export interface PromoCodeItem {
  code: string;
  discountPercent: number;
  minAmount: number;
  expiresAt: string;
  active: boolean;
  isActivation?: boolean;
  grantDays?: number | null;
}

export interface PremiumOrderItem {
  id: string;
  customerName: string;
  packageLabel: string;
  packageId: PremiumPackage['id'];
  amount: number;
  proofDataUrl?: string | null;
  status: 'menunggu' | 'disetujui' | 'ditolak';
  createdAt: string;
}

export interface PremiumMemberItem {
  id: string;
  name: string;
  tier: UserTier;
  expiresAt: string | null; // null = selamanya
  active: boolean;
}

export interface TierState {
  tier: UserTier;
  expiresAt: string | null;
  trialUsed: boolean;
  dailyDate: string; // YYYY-MM-DD
  usage: Record<LimitFeatureKey, number>;
  limits: LimitConfig;
  packages: PremiumPackage[];
  promoCodes: PromoCodeItem[];
  premiumOrders: PremiumOrderItem[];
  members: PremiumMemberItem[];
}

const TIER_KEY = 'cetakkilat_tier_state_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getEmptyUsage(): Record<LimitFeatureKey, number> {
  return {
    download_poster: 0,
    save_project: 0,
    remove_bg: 0,
    quotes_ocr: 0,
    video_export: 0,
    pasfoto: 0,
    id_massal: 0,
    undangan: 0,
    studio_lagu: 0,
    asisten: 0,
  };
}

export function createDefaultTierState(): TierState {
  return {
    tier: 'owner', // Owner Rp0 selamanya by default (user can preview Gratis/Premium too!)
    expiresAt: null,
    trialUsed: false,
    dailyDate: todayKey(),
    usage: getEmptyUsage(),
    limits: { ...DEFAULT_GRATIS_LIMITS },
    packages: [...DEFAULT_PACKAGES],
    promoCodes: [
      {
        code: 'KILAT10',
        discountPercent: 10,
        minAmount: 15000,
        expiresAt: '2028-12-31',
        active: true,
      },
      {
        code: 'VIPKILAT',
        discountPercent: 100,
        minAmount: 0,
        expiresAt: '2028-12-31',
        active: true,
        isActivation: true,
        grantDays: 30,
      },
    ],
    premiumOrders: [],
    members: [
      {
        id: 'mem-owner',
        name: 'CetakKilat (Owner)',
        tier: 'owner',
        expiresAt: null,
        active: true,
      },
      {
        id: 'mem-demo-1',
        name: 'Toko Berkah Grafika',
        tier: 'premium',
        expiresAt: '2027-06-30',
        active: true,
      },
    ],
  };
}

export function loadTierState(): TierState {
  try {
    const raw = localStorage.getItem(TIER_KEY);
    if (!raw) return createDefaultTierState();
    const parsed = JSON.parse(raw) as Partial<TierState>;
    const today = todayKey();
    const base = createDefaultTierState();

    // Auto reset daily counters at 00:00
    const isSameDay = parsed.dailyDate === today;

    // Auto revert expired premium back to gratis (projects are never deleted!)
    let nextTier: UserTier = parsed.tier || base.tier;
    let nextExp: string | null = parsed.expiresAt ?? null;
    if (nextTier === 'premium' && nextExp) {
      if (new Date(nextExp).getTime() < Date.now()) {
        nextTier = 'gratis';
        nextExp = null;
      }
    }

    return {
      ...base,
      ...parsed,
      tier: nextTier,
      expiresAt: nextExp,
      dailyDate: today,
      usage: isSameDay ? { ...getEmptyUsage(), ...(parsed.usage || {}) } : getEmptyUsage(),
      limits: { ...DEFAULT_GRATIS_LIMITS, ...(parsed.limits || {}) },
      packages: Array.isArray(parsed.packages) && parsed.packages.length > 0 ? parsed.packages : base.packages,
      promoCodes: Array.isArray(parsed.promoCodes) ? parsed.promoCodes : base.promoCodes,
      premiumOrders: Array.isArray(parsed.premiumOrders) ? parsed.premiumOrders : [],
      members: Array.isArray(parsed.members) && parsed.members.length > 0 ? parsed.members : base.members,
    };
  } catch {
    return createDefaultTierState();
  }
}

export function saveTierState(state: TierState): void {
  try {
    localStorage.setItem(TIER_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getRemainingLimit(state: TierState, key: LimitFeatureKey): {
  unlimited: boolean;
  used: number;
  max: number;
  remaining: number;
} {
  if (state.tier === 'premium' || state.tier === 'owner') {
    return { unlimited: true, used: state.usage[key] || 0, max: 9999, remaining: 9999 };
  }
  const max = state.limits[key] ?? DEFAULT_GRATIS_LIMITS[key];
  const used = state.usage[key] || 0;
  return { unlimited: false, used, max, remaining: Math.max(0, max - used) };
}

export function getResetCountdownText(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getDaysUntilExpiry(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// App Preferences (Accessibility, Battery Saver, Language, Notifications, PIN)
export interface LockscreenPrefs {
  jam: boolean;
  alarm: boolean;
  azan: boolean;
  ngaji: boolean;
  lagu: boolean;
  dimAlwaysOn: boolean;
}

export interface AppPrefs {
  onboardingDone: boolean;
  lang: 'id' | 'en';
  theme: 'dark' | 'light';
  fontScale: 'small' | 'medium' | 'large';
  batterySaver: boolean;
  animationsOff: boolean;
  liquidGlass: boolean;
  autoSaveGallery: boolean;
  bluetoothPrinterName: string | null;
  pinCode: string | null; // simple local PIN for locking sensitive data
  notif: {
    sholat: boolean;
    belajar: boolean;
    pesanan: boolean;
    tagihan: boolean;
    backup: boolean;
  };
  lockscreen: LockscreenPrefs;
  favoriteModuleIds: string[];
  recentModuleIds: string[];
}

const PREFS_KEY = 'cetakkilat_app_prefs_v1';

export const DEFAULT_APP_PREFS: AppPrefs = {
  onboardingDone: true, // keep immediate access smooth; user can replay tutorial anytime!
  lang: 'id',
  theme: 'dark',
  fontScale: 'medium',
  batterySaver: true, // HP kentang friendly default!
  animationsOff: true, // heavy 3D/AR/anim off by default!
  liquidGlass: true, // Liquid Glass strictly on bottom nav, mini player, floating cards & search popup
  autoSaveGallery: true,
  bluetoothPrinterName: null,
  pinCode: null,
  notif: {
    sholat: true,
    belajar: false,
    pesanan: true,
    tagihan: true,
    backup: false,
  },
  lockscreen: {
    jam: true,
    alarm: true,
    azan: true,
    ngaji: false,
    lagu: true,
    dimAlwaysOn: false,
  },
  favoriteModuleIds: ['m20', 'm6', 'm8', 'm30'],
  recentModuleIds: ['m20', 'm1', 'm6'],
};

export function loadAppPrefs(): AppPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_APP_PREFS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_APP_PREFS,
      ...parsed,
      notif: { ...DEFAULT_APP_PREFS.notif, ...(parsed.notif || {}) },
      lockscreen: { ...DEFAULT_APP_PREFS.lockscreen, ...(parsed.lockscreen || {}) },
      favoriteModuleIds: Array.isArray(parsed.favoriteModuleIds)
        ? parsed.favoriteModuleIds
        : DEFAULT_APP_PREFS.favoriteModuleIds,
      recentModuleIds: Array.isArray(parsed.recentModuleIds)
        ? parsed.recentModuleIds
        : DEFAULT_APP_PREFS.recentModuleIds,
    };
  } catch {
    return DEFAULT_APP_PREFS;
  }
}

export function saveAppPrefs(prefs: AppPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
