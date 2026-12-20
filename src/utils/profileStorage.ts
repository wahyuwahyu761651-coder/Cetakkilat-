import { MusicTrack, UserProfile } from '../types';
import { GENERATED_PHOTOS } from '../data/presets';

const PROFILE_KEY = 'cetakkilat_profile_v2';
const CUSTOM_TRACKS_KEY = 'cetakkilat_music_tracks_v1';
const LIKED_TRACKS_KEY = 'cetakkilat_liked_tracks_v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'CetakKilat',
  handle: '@cetakkilat',
  role: 'Pemilik & Kreator CetakKilat',
  bio: 'Desain Cepat, Hasil Kilat! Buat poster HD tanpa watermark, edit foto, putar musik, dan kelola tools harian.',
  location: 'Indonesia',
  institution: 'CetakKilat Studio',
  website: 'cetakkilat.app',
  email: '',
  avatarDataUrl: null, // Default gray avatar — NO person photo
  bannerMode: 'photo',
  bannerPhotoUrl: null, // Starts clean dark navy/city gradient until user sets photo/video
  bannerVideoUrl: null,
  bannerVideoLocalKey: null,
  bannerDim: 0.42,
  bannerMuted: true,
  useBannerAsAppBg: false,
  glassIntensity: 'medium',
  accentColor: '#FACC15',
};

export const BUILTIN_TRACKS: MusicTrack[] = [
  {
    id: 'synth-senja',
    title: 'Senja di Studio',
    artist: 'Lo-Fi Chill Beats',
    album: 'Fokus Desain Vol. 1',
    durationSec: 180,
    coverUrl: GENERATED_PHOTOS.coffee,
    genre: 'Lo-Fi Chill',
    source: 'synth',
    bpm: 74,
    moodKey: 0,
    lyrics: [
      { timeSec: 0, text: 'Cahaya senja menyapa meja kerja' },
      { timeSec: 12, text: 'Ide mengalir pelan tanpa tergesa' },
      { timeSec: 25, text: 'Satu goresan warna jadi cerita' },
      { timeSec: 40, text: 'Fokus berkarya hingga malam tiba' },
      { timeSec: 60, text: 'Instrumental Lo-Fi · Santai & Tenang' },
    ],
  },
  {
    id: 'synth-hujan',
    title: 'Hujan di Jendela',
    artist: 'Kopi & Kanvas',
    album: 'Ambient Pagi',
    durationSec: 210,
    coverUrl: GENERATED_PHOTOS.interiorRoom,
    genre: 'Ambient Piano',
    source: 'synth',
    bpm: 66,
    moodKey: 1,
    lyrics: [
      { timeSec: 0, text: 'Rintik hujan mengetuk kaca jendela' },
      { timeSec: 15, text: 'Aroma kopi hangat menemani karya' },
      { timeSec: 32, text: 'Instrumental Ambient · Mode Fokus' },
    ],
  },
  {
    id: 'synth-pantai',
    title: 'Angin Laut Tenang',
    artist: 'Nusantara Chill',
    album: 'Horizon Biru',
    durationSec: 195,
    coverUrl: GENERATED_PHOTOS.beachCoral,
    genre: 'Tropical Chill',
    source: 'synth',
    bpm: 80,
    moodKey: 2,
    lyrics: [
      { timeSec: 0, text: 'Ombak tenang di tepi cakrawala' },
      { timeSec: 18, text: 'Hembusan angin membawa energi baru' },
      { timeSec: 40, text: 'Instrumental Tropical · Santai' },
    ],
  },
  {
    id: 'synth-malam',
    title: 'Dubai Malam - Lofi Musik',
    artist: 'Beat Malam',
    album: 'Late Night Editing',
    durationSec: 204,
    coverUrl: GENERATED_PHOTOS.luxurySkyline,
    genre: 'Midnight Beats',
    source: 'synth',
    bpm: 84,
    moodKey: 3,
    lyrics: [
      { timeSec: 0, text: 'Lampu kota berpendar di langit malam' },
      { timeSec: 18, text: 'Ritme tenang untuk desain tanpa batas' },
      { timeSec: 42, text: 'Instrumental Midnight Lo-Fi' },
    ],
  },
  {
    id: 'synth-angkasa',
    title: 'Mengambang di Kosmos',
    artist: 'Synth Gelap',
    album: 'Orbit Tenang',
    durationSec: 225,
    coverUrl: GENERATED_PHOTOS.space,
    genre: 'Dream Synth',
    source: 'synth',
    bpm: 62,
    moodKey: 4,
    lyrics: [
      { timeSec: 0, text: 'Bintang jauh berkedip di ruang hampa' },
      { timeSec: 20, text: 'Instrumental Dream Synth · Fokus Dalam' },
    ],
  },
  {
    id: 'synth-fokus',
    title: 'Langkah Produktif',
    artist: 'Studio Pagi',
    album: 'Sprint Kreatif',
    durationSec: 168,
    coverUrl: GENERATED_PHOTOS.mountainSunrise,
    genre: 'Chill Groove',
    source: 'synth',
    bpm: 92,
    moodKey: 5,
    lyrics: [
      { timeSec: 0, text: 'Mulai hari dengan langkah pasti' },
      { timeSec: 18, text: 'Tuntaskan karya satu per satu' },
      { timeSec: 36, text: 'Instrumental Groove · Produktif' },
    ],
  },
];

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_USER_PROFILE, ...parsed };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadCustomTracks(): MusicTrack[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TRACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomTracks(tracks: MusicTrack[]): void {
  try {
    localStorage.setItem(CUSTOM_TRACKS_KEY, JSON.stringify(tracks));
  } catch {
    // Ignore quota issues
  }
}

export function loadLikedTrackIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKED_TRACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLikedTrackIds(ids: string[]): void {
  try {
    localStorage.setItem(LIKED_TRACKS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore quota issues
  }
}
