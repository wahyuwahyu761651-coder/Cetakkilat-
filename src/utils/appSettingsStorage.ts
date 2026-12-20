import {
  DigitalAlarm,
  MusicTrack,
  NoteItem,
  PrayerRegion,
  SavingsGoal,
} from '../types';

const KEYS = {
  ytApiKey: 'cetakkilat_yt_api_key_v1',
  premiumEnabled: 'cetakkilat_premium_enabled_v1',
  offlineMode: 'cetakkilat_manual_offline_v1',
  favTemplates: 'cetakkilat_fav_templates_v1',
  recentTemplates: 'cetakkilat_recent_templates_v1',
  musicHistory: 'cetakkilat_music_history_v1',
  savings: 'cetakkilat_savings_v1',
  notes: 'cetakkilat_notes_v1',
  prayerRegion: 'cetakkilat_prayer_region_v1',
  prayerAlarmEnabled: 'cetakkilat_prayer_alarm_enabled_v1',
  digitalAlarmEnabled: 'cetakkilat_digital_alarm_enabled_v1',
  digitalAlarms: 'cetakkilat_digital_alarms_v1',
  lastProjectId: 'cetakkilat_last_project_id_v1',
} as const;

export const DEFAULT_PRAYER_REGION: PrayerRegion = {
  id: 'jakarta-pusat',
  name: 'Jakarta Pusat',
  province: 'DKI Jakarta',
  lat: -6.1862,
  lng: 106.8341,
  utcOffset: 7,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota gracefully
  }
}

// Permanent YouTube API Key (never hardcoded, saved in localStorage only)
export function loadSavedYoutubeApiKey(): string {
  try {
    return localStorage.getItem(KEYS.ytApiKey) || '';
  } catch {
    return '';
  }
}

export function saveYoutubeApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) localStorage.removeItem(KEYS.ytApiKey);
    else localStorage.setItem(KEYS.ytApiKey, trimmed);
  } catch {
    // Ignore storage errors
  }
}

export function clearYoutubeApiKey(): void {
  try {
    localStorage.removeItem(KEYS.ytApiKey);
  } catch {
    // Ignore storage errors
  }
}

export function getEffectiveYoutubeApiKey(): string {
  const saved = loadSavedYoutubeApiKey();
  if (saved) return saved;
  const envKey = (import.meta.env as Record<string, string | undefined>).VITE_YOUTUBE_API_KEY;
  return envKey ? envKey.trim() : '';
}

export function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 6) return '••••••';
  return `••••${trimmed.slice(-4)}`;
}

// Premium (Rp0 free forever — defaults to true, OWNER badge follows this toggle)
export function loadPremiumEnabled(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.premiumEnabled);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}
export function savePremiumEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.premiumEnabled, String(enabled));
  } catch {
    // ignore
  }
}

// Manual Mode Offline toggle (defaults to false = Online!)
export function loadManualOfflineMode(): boolean {
  try {
    return localStorage.getItem(KEYS.offlineMode) === 'true';
  } catch {
    return false;
  }
}
export function saveManualOfflineMode(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.offlineMode, String(enabled));
  } catch {
    // ignore
  }
}

export function loadFavoriteTemplateIds(): string[] {
  return safeRead<string[]>(KEYS.favTemplates, []);
}
export function saveFavoriteTemplateIds(ids: string[]): void {
  safeWrite(KEYS.favTemplates, ids.slice(0, 200));
}

export function loadRecentTemplateIds(): string[] {
  return safeRead<string[]>(KEYS.recentTemplates, []);
}
export function saveRecentTemplateIds(ids: string[]): void {
  safeWrite(KEYS.recentTemplates, ids.slice(0, 40));
}

export function loadMusicHistory(): MusicTrack[] {
  return safeRead<MusicTrack[]>(KEYS.musicHistory, []);
}
export function saveMusicHistory(items: MusicTrack[]): void {
  safeWrite(KEYS.musicHistory, items.slice(0, 60));
}

export function loadSavingsGoals(): SavingsGoal[] {
  return safeRead<SavingsGoal[]>(KEYS.savings, [
    {
      id: 'sav-1',
      title: 'Beli Laptop Desain',
      targetAmount: 10000000,
      savedAmount: 2500000,
      deadline: '2026-12-31',
      updatedAt: new Date().toISOString(),
    },
  ]);
}
export function saveSavingsGoals(items: SavingsGoal[]): void {
  safeWrite(KEYS.savings, items);
}

export function loadNotes(): NoteItem[] {
  return safeRead<NoteItem[]>(KEYS.notes, [
    {
      id: 'note-1',
      title: 'Ide Konten Minggu Ini',
      body: '1. Poster promo akhir pekan\n2. Quote motivasi pagi\n3. Jadwal piket & tugas baru',
      updatedAt: new Date().toISOString(),
    },
  ]);
}
export function saveNotes(items: NoteItem[]): void {
  safeWrite(KEYS.notes, items);
}

export function loadPrayerRegion(): PrayerRegion {
  return safeRead<PrayerRegion>(KEYS.prayerRegion, DEFAULT_PRAYER_REGION);
}
export function savePrayerRegion(region: PrayerRegion): void {
  safeWrite(KEYS.prayerRegion, region);
}

export function loadPrayerAlarmEnabled(): boolean {
  try {
    return localStorage.getItem(KEYS.prayerAlarmEnabled) === 'true';
  } catch {
    return false;
  }
}
export function savePrayerAlarmEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.prayerAlarmEnabled, String(enabled));
  } catch {
    // ignore
  }
}

export function loadDigitalAlarmEnabled(): boolean {
  try {
    return localStorage.getItem(KEYS.digitalAlarmEnabled) === 'true';
  } catch {
    return false;
  }
}
export function saveDigitalAlarmEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.digitalAlarmEnabled, String(enabled));
  } catch {
    // ignore
  }
}

export function loadDigitalAlarms(): DigitalAlarm[] {
  return safeRead<DigitalAlarm[]>(KEYS.digitalAlarms, [
    {
      id: 'alm-subuh',
      label: 'Bangun Pagi & Fokus',
      time: '05:00',
      enabled: false,
      lockscreen: true,
      repeatDaily: true,
    },
  ]);
}
export function saveDigitalAlarms(items: DigitalAlarm[]): void {
  safeWrite(KEYS.digitalAlarms, items);
}
