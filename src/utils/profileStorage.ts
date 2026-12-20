import { MusicTrack, UserProfile } from '../types';
import { GENERATED_PHOTOS } from '../data/presets';

const PROFILE_KEY = 'cetakkilat_profile_v3';
const CUSTOM_TRACKS_KEY = 'cetakkilat_music_tracks_v1';
const LIKED_TRACKS_KEY = 'cetakkilat_liked_tracks_v1';

export const DUBAI_SKYLINE_BANNER = '/src/assets/images/quote_kota_dubai_night_1797758825640.jpg';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'CetakKilat',
  handle: '@cetakkilat',
  role: 'OWNER · Premium',
  bio: 'Desain Cepat, Hasil Kilat!',
  location: 'Indonesia',
  institution: 'CetakKilat Studio',
  website: 'https://cetakkilat.netlify.app/',
  email: 'owner@cetakkilat.netlify.app',
  avatarDataUrl: null, // Default gray avatar ring kuning (no person photo)
  bannerMode: 'photo',
  bannerPhotoUrl: DUBAI_SKYLINE_BANNER, // Dubai night skyline matching Ref 5!
  bannerVideoUrl: null,
  bannerVideoLocalKey: null,
  bannerDim: 0.36,
  bannerMuted: true,
  useBannerAsAppBg: false,
  glassIntensity: 'medium',
  accentColor: '#FACC15',
};

export const REFERENCE_FEATURED_TRACKS: MusicTrack[] = [
  {
    id: 'ref-hindia-evaluasi',
    title: 'Hindia - Evaluasi',
    artist: 'Hindia',
    album: 'YouTube',
    durationSec: 238,
    coverUrl: '/src/assets/images/quote_kota_dubai_night_1797758825640.jpg',
    genre: 'Indie Indonesia',
    source: 'synth',
    bpm: 84,
    moodKey: 3,
    lyrics: [
      { timeSec: 0, text: 'Bilur yang kau rasa akan segera sembuh' },
      { timeSec: 15, text: 'Setiap langkah baru butuh waktu untuk tumbuh' },
      { timeSec: 32, text: 'Jangan terlalu keras menilai diri sendiri' },
      { timeSec: 50, text: 'Putar via YouTube API Key untuk audio penuh resmi' },
    ],
  },
  {
    id: 'ref-nadin-bertaut',
    title: 'Nadin Amizah - Bertaut',
    artist: 'Nadin Amizah',
    album: 'YouTube',
    durationSec: 252,
    coverUrl: '/src/assets/images/quote_buku_closeup_1797758826312.jpg',
    genre: 'Folk Pop',
    source: 'synth',
    bpm: 68,
    moodKey: 1,
    lyrics: [
      { timeSec: 0, text: 'Hangat cerita selalu bertaut dalam doa' },
      { timeSec: 18, text: 'Putar via YouTube API Key untuk audio penuh resmi' },
    ],
  },
  {
    id: 'ref-hivi-mata',
    title: 'Hivi! - Mata Ke Hati',
    artist: 'Hivi!',
    album: 'YouTube',
    durationSec: 207,
    coverUrl: GENERATED_PHOTOS.music,
    genre: 'Pop Ceria',
    source: 'synth',
    bpm: 92,
    moodKey: 5,
    lyrics: [
      { timeSec: 0, text: 'Senyum hangat yang menenangkan hari' },
      { timeSec: 18, text: 'Putar via YouTube API Key untuk audio penuh resmi' },
    ],
  },
  {
    id: 'ref-tulus-hati',
    title: 'Tulus - Hati-Hati di Jalan',
    artist: 'Tulus',
    album: 'YouTube',
    durationSec: 303,
    coverUrl: '/src/assets/images/quote_dubai_day_1797758827415.jpg',
    genre: 'Pop Ballad',
    source: 'synth',
    bpm: 74,
    moodKey: 0,
    lyrics: [
      { timeSec: 0, text: 'Perjalanan panjang penuh pelajaran berharga' },
      { timeSec: 20, text: 'Putar via YouTube API Key untuk audio penuh resmi' },
    ],
  },
];

export const BUILTIN_TRACKS: MusicTrack[] = [
  {
    id: 'synth-senja',
    title: 'Musik Santai',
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
      { timeSec: 14, text: 'Ide mengalir pelan tanpa tergesa' },
      { timeSec: 30, text: 'Instrumental Lo-Fi · Bisa Offline' },
    ],
  },
  {
    id: 'synth-birthday',
    title: 'Musik Latar Happy Birthday',
    artist: 'Piano · Ceria',
    album: 'Latar Editor',
    durationSec: 135,
    coverUrl: GENERATED_PHOTOS.floristBouquet,
    genre: 'Piano Ceria',
    source: 'synth',
    bpm: 96,
    moodKey: 5,
    lyrics: [
      { timeSec: 0, text: 'Instrumental Piano Ceria · Siap Edit Poster' },
    ],
  },
  {
    id: 'synth-lofi-santai',
    title: 'Lofi Santai',
    artist: 'Chill Beats · Playlist',
    album: 'Proyek Editing',
    durationSec: 195,
    coverUrl: '/src/assets/images/quote_lautan_dalam_1797758826198.jpg',
    genre: 'Chill Beats',
    source: 'synth',
    bpm: 80,
    moodKey: 2,
    lyrics: [
      { timeSec: 0, text: 'Instrumental Chill Beats · Bisa Offline' },
    ],
  },
  {
    id: 'synth-malam',
    title: 'Dubai Malam - Lofi Musik',
    artist: 'Santai · Sedang Diputar',
    album: 'Late Night Editing',
    durationSec: 204,
    coverUrl: DUBAI_SKYLINE_BANNER,
    genre: 'Midnight Beats',
    source: 'synth',
    bpm: 84,
    moodKey: 3,
    lyrics: [
      { timeSec: 0, text: 'Lampu kota Dubai berpendar di langit malam' },
      { timeSec: 18, text: 'Instrumental Midnight Lo-Fi · Bisa Offline' },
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
      { timeSec: 0, text: 'Instrumental Dream Synth · Bisa Offline' },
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
    bpm: 90,
    moodKey: 1,
    lyrics: [
      { timeSec: 0, text: 'Instrumental Groove · Bisa Offline' },
    ],
  },
];

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
      bannerPhotoUrl: parsed.bannerPhotoUrl || DUBAI_SKYLINE_BANNER,
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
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
    // ignore
  }
}

export function loadLikedTrackIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKED_TRACKS_KEY);
    if (!raw) return ['ref-hindia-evaluasi'];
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
    // ignore
  }
}
