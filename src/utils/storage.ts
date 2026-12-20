import { BrandKit, SavedDraft } from '../types';
import { DEFAULT_BRAND_KIT } from '../data/presets';

const BRAND_KEY = 'cetakkilat_brand_v1';
const DRAFTS_KEY = 'cetakkilat_drafts_v1';

export function loadBrandKit(): BrandKit {
  try {
    const raw = localStorage.getItem(BRAND_KEY);
    if (!raw) return DEFAULT_BRAND_KIT;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_BRAND_KIT, ...parsed };
  } catch {
    return DEFAULT_BRAND_KIT;
  }
}

export function saveBrandKit(brand: BrandKit): void {
  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify(brand));
  } catch {
    // Storage quota exceeded (e.g., very large logo)
  }
}

const UPLOADS_KEY = 'cetakkilat_uploads_v1';

export interface UploadedPhotoItem {
  id: string;
  name: string;
  dataUrl: string;
  addedAt: string;
}

export function loadUploadedPhotos(): UploadedPhotoItem[] {
  try {
    const raw = localStorage.getItem(UPLOADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUploadedPhotos(items: UploadedPhotoItem[]): void {
  try {
    localStorage.setItem(UPLOADS_KEY, JSON.stringify(items.slice(0, 16)));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: SavedDraft[]): void {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota issues safely
  }
}
