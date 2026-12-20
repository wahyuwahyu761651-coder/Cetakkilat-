import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Heart,
  KeyRound,
  ListMusic,
  Loader2,
  MoreVertical,
  Music2,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { LyricLine, MusicTrack } from '../types';
import { REFERENCE_FEATURED_TRACKS } from '../utils/profileStorage';
import { fetchTrackLyrics, searchYoutubeSongs } from '../utils/youtubeService';
import { GENERATED_PHOTOS } from '../data/presets';

interface MusikViewProps {
  profileName?: string;
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  hasApiKey: boolean;
  savedApiKeyPreview: string;
  builtinTracks: MusicTrack[];
  customTracks: MusicTrack[];
  historyTracks: MusicTrack[];
  likedIds: string[];
  currentTrack: MusicTrack;
  isPlaying: boolean;
  currentTime: number;
  duration?: number;
  externalLyricsTrack: MusicTrack | null;
  onClearExternalLyrics: () => void;
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenApiKeyModal: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onToggleLike: (track: MusicTrack) => void;
  onUploadAudio: (file: File) => void;
  onDeleteCustomTrack: (id: string) => void;
  onNext?: () => void;
  onPrev?: () => void;
}

type SpotifyChip = 'Semua' | 'Musik' | 'Playlist' | 'Islami' | 'Galau' | 'Semangat' | 'Fokus';

const CHIPS: SpotifyChip[] = ['Semua', 'Musik', 'Playlist', 'Islami', 'Galau', 'Semangat', 'Fokus'];

const TOP_INDONESIA: MusicTrack[] = [
  {
    id: 'top-1-sialan',
    title: 'Sialan',
    artist: 'Juicy Luicy',
    album: 'Top Lagu Indonesia #1',
    durationSec: 224,
    coverUrl: '/src/assets/images/quote_dubai_day_1797758827415.jpg',
    genre: 'Galau',
    source: 'synth',
    bpm: 88,
    moodKey: 2,
    lyrics: [
      { timeSec: 0, text: 'Kenapa masih teringat senyummu malam ini' },
      { timeSec: 16, text: 'Instrumental Synth · Sambungkan API Key untuk audio resmi' },
    ],
  },
  {
    id: 'top-2-sore',
    title: 'Sore-Sore',
    artist: 'Tiara Andini',
    album: 'Top Lagu Indonesia #2',
    durationSec: 208,
    coverUrl: '/src/assets/images/quote_jaksel_jakarta_1797759391422.jpg',
    genre: 'Musik',
    source: 'synth',
    bpm: 94,
    moodKey: 5,
    lyrics: [{ timeSec: 0, text: 'Langit sore di kota Jakarta menemani langkah' }],
  },
  {
    id: 'top-3-komang',
    title: 'Komang',
    artist: 'Raim Laode',
    album: 'Top Lagu Indonesia #3',
    durationSec: 222,
    coverUrl: '/src/assets/images/quote_lautan_dalam_1797758826198.jpg',
    genre: 'Galau',
    source: 'synth',
    bpm: 72,
    moodKey: 0,
    lyrics: [{ timeSec: 0, text: 'Sebab kau terlalu indah dari sekedar kata' }],
  },
  {
    id: 'top-4-hamba',
    title: 'Hamba Kan Menunggu',
    artist: 'Opick',
    album: 'Islami',
    durationSec: 245,
    coverUrl: '/src/assets/images/quote_kota_dubai_night_1797758825640.jpg',
    genre: 'Islami',
    source: 'synth',
    bpm: 68,
    moodKey: 4,
    lyrics: [{ timeSec: 0, text: 'Tenang hati dalam doa dan dzikir malam' }],
  },
  {
    id: 'top-5-runtuh',
    title: 'Runtuh',
    artist: 'Feby Putri',
    album: 'Galau',
    durationSec: 215,
    coverUrl: '/src/assets/images/quote_buku_closeup_1797758826312.jpg',
    genre: 'Galau',
    source: 'synth',
    bpm: 70,
    moodKey: 1,
    lyrics: [{ timeSec: 0, text: 'Tak perlu selalu kuat, istirahat sejenak' }],
  },
  {
    id: 'top-6-debu',
    title: 'Sampai Jadi Debu',
    artist: 'Banda Neira',
    album: 'Fokus',
    durationSec: 248,
    coverUrl: '/src/assets/images/quote_perpustakaan_hall_1797758826845.jpg',
    genre: 'Fokus',
    source: 'synth',
    bpm: 66,
    moodKey: 3,
    lyrics: [{ timeSec: 0, text: 'Selamanya tenang menemani karya terbaikmu' }],
  },
  {
    id: 'top-7-tak-ingin',
    title: 'Tak Ingin Usai',
    artist: 'Keisya Levronka',
    album: 'Galau',
    durationSec: 238,
    coverUrl: GENERATED_PHOTOS.space,
    genre: 'Galau',
    source: 'synth',
    bpm: 76,
    moodKey: 2,
    lyrics: [{ timeSec: 0, text: 'Menemani malam tenang saat berkarya' }],
  },
  {
    id: 'top-8-melawan',
    title: 'Melawan Restu Ibu',
    artist: 'Denny Caknan',
    album: 'Semangat',
    durationSec: 256,
    coverUrl: GENERATED_PHOTOS.mountainSunrise,
    genre: 'Semangat',
    source: 'synth',
    bpm: 98,
    moodKey: 5,
    lyrics: [{ timeSec: 0, text: 'Tetap semangat meraih impian dengan doa' }],
  },
];

const ARTIS_FAVORIT = [
  { name: 'Tulus', cover: '/src/assets/images/quote_dubai_day_1797758827415.jpg' },
  { name: 'Denny Caknan', cover: GENERATED_PHOTOS.mountainSunrise },
  { name: 'Hindia', cover: '/src/assets/images/quote_kota_dubai_night_1797758825640.jpg' },
  { name: 'Dewa 19', cover: GENERATED_PHOTOS.space },
  { name: 'Opick', cover: '/src/assets/images/quote_perpustakaan_hall_1797758826845.jpg' },
];

const PLAYLIST_CARDS = [
  { id: 'liked', title: 'Lagu Suka', count: 'Favorit kamu', filter: 'Favorit', grad: 'from-rose-900 via-red-950 to-black', emoji: '💔' },
  { id: 'galau', title: 'Galau', count: '86 lagu', filter: 'Galau', grad: 'from-sky-900 via-slate-900 to-black', emoji: '🌧️' },
  { id: 'semangat', title: 'Semangat', count: '74 lagu', filter: 'Semangat', grad: 'from-emerald-700 via-amber-900 to-black', emoji: '⚡' },
  { id: 'islami', title: 'Islami', count: '92 lagu', filter: 'Islami', grad: 'from-emerald-900 via-teal-950 to-black', emoji: '🕌' },
  { id: 'fokus', title: 'Fokus Kerja', count: '54 lagu', filter: 'Fokus', grad: 'from-indigo-900 via-slate-900 to-black', emoji: '🎧' },
  { id: 'ngaji', title: 'Ngaji & Tenang', count: '40 audio', filter: 'Islami', grad: 'from-teal-800 via-emerald-950 to-black', emoji: '📖' },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat Pagi';
  if (h < 15) return 'Selamat Siang';
  if (h < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

function fmtDur(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function MusikView({
  profileName = 'CetakKilat',
  avatarDataUrl,
  manualOffline,
  isOnline,
  hasApiKey,
  builtinTracks,
  customTracks,
  historyTracks,
  likedIds,
  currentTrack,
  isPlaying,
  currentTime,
  duration = 200,
  externalLyricsTrack,
  onClearExternalLyrics,
  onGoHome,
  onOpenProfile,
  onOpenApiKeyModal,
  onSelectTrack,
  onToggleLike,
  onUploadAudio,
  onDeleteCustomTrack,
  onNext,
  onPrev,
}: MusikViewProps) {
  const [chip, setChip] = useState<SpotifyChip>('Semua');
  const [query, setQuery] = useState('');
  const [ytResults, setYtResults] = useState<MusicTrack[]>([]);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatOn, setRepeatOn] = useState(false);
  const [sleepMin, setSleepMin] = useState<number>(0);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [lyricsTrack, setLyricsTrack] = useState<MusicTrack | null>(null);
  const [lyricsLines, setLyricsLines] = useState<LyricLine[]>([]);
  const [lyricsPlain, setLyricsPlain] = useState('');
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepMin <= 0) return;
    const t = window.setTimeout(() => {
      if (isPlaying) onSelectTrack(currentTrack);
      setSleepMin(0);
    }, sleepMin * 60 * 1000);
    return () => window.clearTimeout(t);
  }, [sleepMin, isPlaying, currentTrack, onSelectTrack]);

  // Open lyrics modal from mini player button
  useEffect(() => {
    if (!externalLyricsTrack) return;
    void openLyrics(externalLyricsTrack);
    onClearExternalLyrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalLyricsTrack]);

  const allTracks = useMemo(() => {
    const map = new Map<string, MusicTrack>();
    for (const t of [...customTracks, ...TOP_INDONESIA, ...REFERENCE_FEATURED_TRACKS, ...builtinTracks]) {
      if (!map.has(t.id)) map.set(t.id, t);
    }
    return Array.from(map.values());
  }, [customTracks, builtinTracks]);

  const recentSix = useMemo(() => {
    const pool = historyTracks.length >= 6 ? historyTracks : [...historyTracks, ...REFERENCE_FEATURED_TRACKS, ...TOP_INDONESIA];
    const seen = new Set<string>();
    const out: MusicTrack[] = [];
    for (const t of pool) {
      if (seen.has(t.id)) continue;
      seen.add(t.id);
      out.push(t);
      if (out.length === 6) break;
    }
    return out;
  }, [historyTracks]);

  const filteredTop = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTracks.filter((t) => {
      if (chip !== 'Semua' && chip !== 'Musik' && chip !== 'Playlist') {
        if (!t.genre.toLowerCase().includes(chip.toLowerCase()) && !t.album.toLowerCase().includes(chip.toLowerCase())) {
          return false;
        }
      }
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.genre.toLowerCase().includes(q);
    });
  }, [allTracks, chip, query]);

  const runYoutubeSearch = async (searchText: string) => {
    const clean = searchText.trim();
    if (!clean) {
      setYtResults([]);
      setYtError(null);
      return;
    }
    setYtLoading(true);
    setYtError(null);
    const res = await searchYoutubeSongs(clean, { manualOffline, isOnline });
    setYtLoading(false);
    setYtResults(res.tracks);
    if (res.error) setYtError(res.error);
  };

  useEffect(() => {
    const clean = query.trim();
    if (!clean || manualOffline || !isOnline) return;
    const id = window.setTimeout(() => void runYoutubeSearch(clean), 550);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, manualOffline, isOnline]);

  const openLyrics = async (track: MusicTrack) => {
    setLyricsTrack(track);
    setLyricsLines(track.lyrics || []);
    setLyricsPlain('');
    if (track.source === 'youtube' && !manualOffline && isOnline) {
      setLyricsLoading(true);
      const res = await fetchTrackLyrics(track, { manualOffline, isOnline });
      setLyricsLoading(false);
      if (res.lines.length > 0) setLyricsLines(res.lines);
      if (res.plain) setLyricsPlain(res.plain);
    }
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onUploadAudio(f);
    e.target.value = '';
  };

  const firstName = (profileName || 'CetakKilat').split(' ')[0];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="ck-spotify-surface min-h-screen pb-40 text-white">
      <input ref={audioInputRef} type="file" accept="audio/*" onChange={handleFile} className="hidden" />

      {/* Top Greeting Header matching attached Spotify screenshot */}
      <header className="sticky top-0 z-30 bg-[#050806]/85 backdrop-blur-xl px-4 pt-3 pb-2.5 space-y-2.5 border-b border-white/5">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <button type="button" onClick={onGoHome} className="flex items-center gap-2 cursor-pointer">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#22C55E] text-[#04140A]">
              <Zap className="h-4 w-4 fill-current" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Cetak<span className="text-[#22C55E]">Kilat</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              title="API Key YouTube"
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                hasApiKey ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]' : 'border-white/15 bg-white/5 text-slate-300'
              }`}
            >
              <KeyRound className="inline h-3 w-3 mr-1" />
              {hasApiKey ? 'YT Aktif' : 'Offline'}
            </button>
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              title="Tambah MP3/WAV dari HP"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:text-[#22C55E] cursor-pointer"
            >
              <Upload className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenProfile}
              className="h-9 w-9 overflow-hidden rounded-full border-2 border-[#22C55E] bg-slate-800 cursor-pointer"
            >
              {avatarDataUrl ? (
                <img src={avatarDataUrl} alt={profileName} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-xs font-extrabold text-white">
                  {firstName.slice(0, 1).toUpperCase()}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setFullPlayerOpen(true)}
              aria-label="Buka pemutar penuh"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-4xl">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white">
            {getGreeting()}, <span className="text-[#22C55E]">{firstName}</span> 👋
          </h1>
        </div>

        {/* Sticky Search Bar */}
        <div className="mx-auto max-w-4xl relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari lagu, artis, atau playlist..."
            className="w-full rounded-full border border-white/15 bg-white/10 py-2 pl-9 pr-9 text-xs text-white placeholder:text-slate-400 focus:border-[#22C55E] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Chips (Active = Solid White!) */}
        <div className="no-scrollbar mx-auto flex max-w-4xl items-center gap-2 overflow-x-auto pb-0.5">
          {CHIPS.map((c) => {
            const active = chip === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setChip(c)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#050608]'
                    : 'bg-white/10 text-slate-100 hover:bg-white/20'
                }`}
              >
                {c === 'Semua' ? '🎵 Semua' : c}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-4">
        {/* Terakhir Diputar — 2-column × 6 cards matching screenshot */}
        {!query && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">Terakhir Diputar</h2>
              <button
                type="button"
                onClick={() => setFullPlayerOpen(true)}
                className="text-xs font-bold text-slate-300 hover:text-[#22C55E] cursor-pointer"
              >
                Buka Player &gt;
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {recentSix.map((track) => {
                const isCur = currentTrack.id === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(track)}
                    className={`flex items-center gap-2.5 overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                      isCur
                        ? 'border-[#22C55E]/70 bg-[#22C55E]/15'
                        : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12]'
                    }`}
                  >
                    <img
                      src={track.coverUrl || GENERATED_PHOTOS.music}
                      alt={track.title}
                      className="h-14 w-14 shrink-0 object-cover"
                    />
                    <div className="min-w-0 pr-2 py-1">
                      <p className={`truncate text-xs font-extrabold ${isCur ? 'text-[#22C55E]' : 'text-white'}`}>
                        {track.title}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">{track.artist}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Dibuat Untuk {nama} — Mix Harian horizontal cards */}
        {!query && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
                Dibuat Untuk {firstName}
              </h2>
              <span className="text-xs font-bold text-[#22C55E]">⚡ Mix Harian</span>
            </div>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {[
                { title: 'Mix Harian', desc: 'Tulus, Denny Caknan, Dewa 19', track: TOP_INDONESIA[0], bg: 'from-emerald-600 via-emerald-950 to-black' },
                { title: 'Daily Mix 02', desc: 'Hindia, Bernadya, Kunto Aji', track: REFERENCE_FEATURED_TRACKS[0], bg: 'from-purple-700 via-indigo-950 to-black' },
                { title: 'Daily Mix 03', desc: 'Banda Neira, Feby Putri, Opick', track: TOP_INDONESIA[5], bg: 'from-sky-700 via-blue-950 to-black' },
              ].map((mix) => (
                <div
                  key={mix.title}
                  onClick={() => onSelectTrack(mix.track)}
                  className={`relative flex h-40 w-44 shrink-0 flex-col justify-end rounded-2xl border border-white/15 bg-gradient-to-br ${mix.bg} p-3.5 shadow-lg cursor-pointer hover:border-[#22C55E]/70`}
                >
                  <p className="font-display text-base font-extrabold text-white">{mix.title}</p>
                  <p className="text-[10px] text-slate-200/80 line-clamp-2 pr-8">{mix.desc}</p>
                  <span className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#050608] shadow-md">
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Playlist Strip */}
        {!query && (
          <section className="space-y-2.5">
            <h2 className="font-display text-base font-extrabold text-white">Playlist</h2>
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
              {PLAYLIST_CARDS.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    if (pl.filter === 'Favorit') {
                      const fav = allTracks.find((t) => likedIds.includes(t.id));
                      if (fav) onSelectTrack(fav);
                    } else {
                      setChip(pl.filter as SpotifyChip);
                    }
                  }}
                  className="flex w-28 shrink-0 flex-col text-left cursor-pointer"
                >
                  <div className={`flex h-28 w-28 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br ${pl.grad} text-3xl shadow`}>
                    {pl.emoji}
                  </div>
                  <p className="mt-1.5 truncate text-xs font-extrabold text-white">{pl.title}</p>
                  <p className="truncate text-[10px] text-slate-400">{pl.count}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Top Lagu Indonesia + Artis Favorit */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-5">
          <div className="md:col-span-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
                {query ? `Hasil "${query}"` : 'Top Lagu Indonesia'}
              </h2>
              <span className="text-[11px] text-[#22C55E] font-bold">
                {customTracks.length > 0 ? `+${customTracks.length} MP3 HP` : 'Offline Ready'}
              </span>
            </div>

            <div className="space-y-1.5">
              {filteredTop.map((track, idx) => {
                const isCur = currentTrack.id === track.id;
                const liked = likedIds.includes(track.id);
                return (
                  <div
                    key={track.id}
                    className={`relative flex items-center gap-3 rounded-xl border px-2.5 py-2 transition-colors ${
                      isCur ? 'border-[#22C55E]/60 bg-[#22C55E]/12' : 'border-white/5 bg-white/[0.04] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className={`w-4 text-center text-xs font-extrabold ${idx === 0 ? 'text-[#FACC15]' : 'text-slate-400'}`}>
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTrack(track)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                    >
                      <img
                        src={track.coverUrl || GENERATED_PHOTOS.music}
                        alt={track.title}
                        className="h-11 w-11 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-xs font-extrabold ${isCur ? 'text-[#22C55E]' : 'text-white'}`}>
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {track.artist} · {fmtDur(track.durationSec)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLike(track)}
                      aria-label="Suka"
                      className={`p-1.5 cursor-pointer ${liked ? 'text-[#22C55E]' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Heart className={`h-4 w-4 ${liked ? 'fill-[#22C55E]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === track.id ? null : track.id)}
                      aria-label="Menu lagu"
                      className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenuId === track.id && (
                      <div className="absolute right-2 top-12 z-20 w-40 rounded-xl border border-white/15 bg-[#0F172A] p-1.5 text-xs shadow-2xl">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            void openLyrics(track);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-white hover:bg-white/10 cursor-pointer"
                        >
                          <ListMusic className="h-3.5 w-3.5 text-[#22C55E]" />
                          Lihat Lirik
                        </button>
                        {track.source === 'upload' && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteCustomTrack(track.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            Hapus Lagu HP
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h2 className="font-display text-base font-extrabold text-white">Artis Favorit</h2>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {ARTIS_FAVORIT.map((a) => (
                <button
                  key={a.name}
                  type="button"
                  onClick={() => setQuery(a.name)}
                  className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center cursor-pointer"
                >
                  <img src={a.cover} alt={a.name} className="h-14 w-14 rounded-full border-2 border-white/15 object-cover" />
                  <span className="truncate w-full text-[10px] font-bold text-slate-200">{a.name}</span>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[#22C55E]/25 bg-[#22C55E]/10 p-3 space-y-2">
              <p className="text-xs font-extrabold text-[#22C55E]">Putar Lagu dari Folder HP</p>
              <p className="text-[11px] text-slate-300">
                Upload MP3/WAV bebas kuota, otomatis masuk antrean &amp; tetap jalan saat pindah menu!
              </p>
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#22C55E] py-2 text-xs font-extrabold text-[#04140A] cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                Tambah Lagu MP3 / WAV
              </button>
            </div>
          </div>
        </section>

        {/* YouTube Search Results (when online & query present) */}
        {query && (
          <section className="space-y-2">
            <h2 className="font-display text-sm font-extrabold text-white flex items-center gap-2">
              Hasil Pencarian YouTube
              {ytLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#22C55E]" />}
            </h2>
            {ytError && <p className="text-xs text-amber-300">{ytError}</p>}
            <div className="space-y-1.5">
              {ytResults.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => onSelectTrack(tr)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-2 text-left hover:border-[#22C55E] cursor-pointer"
                >
                  <img src={tr.coverUrl || GENERATED_PHOTOS.music} alt={tr.title} className="h-11 w-11 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-white">{tr.title}</p>
                    <p className="truncate text-[10px] text-slate-400">{tr.artist}</p>
                  </div>
                  <Play className="h-4 w-4 text-[#22C55E]" />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Full-Screen Spotify Vinyl Player Modal */}
      {fullPlayerOpen && (
        <div className="fixed inset-0 z-[95] flex flex-col justify-between bg-gradient-to-b from-[#0C2617] via-[#050806] to-black p-5 text-white">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setFullPlayerOpen(false)} className="rounded-full bg-white/10 p-2 cursor-pointer">
              <X className="h-5 w-5" />
            </button>
            <p className="text-xs font-extrabold tracking-wider uppercase text-[#22C55E]">
              CetakKilat Player
            </p>
            <button
              type="button"
              onClick={() => {
                const next = sleepMin === 0 ? 15 : sleepMin === 15 ? 30 : 0;
                setSleepMin(next);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5 text-[#22C55E]" />
              {sleepMin > 0 ? `${sleepMin}m` : 'Timer'}
            </button>
          </div>

          <div className="flex flex-col items-center gap-5">
            <div className={`h-56 w-56 overflow-hidden rounded-full border-4 border-[#22C55E]/40 shadow-2xl ${isPlaying ? 'ck-vinyl-spin' : ''}`}>
              <img
                src={currentTrack.coverUrl || GENERATED_PHOTOS.music}
                alt={currentTrack.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-center max-w-xs">
              <h2 className="font-display text-xl font-extrabold text-white truncate">{currentTrack.title}</h2>
              <p className="text-xs text-slate-300 mt-1">{currentTrack.artist}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full bg-[#22C55E]" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                <span>{fmtDur(currentTime)}</span>
                <span>{fmtDur(duration)}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-5">
              <button type="button" onClick={() => setShuffleOn((s) => !s)} className={`p-2 cursor-pointer ${shuffleOn ? 'text-[#22C55E]' : 'text-slate-400'}`}>
                <Shuffle className="h-5 w-5" />
              </button>
              <button type="button" onClick={onPrev} className="p-2 text-white cursor-pointer">
                <SkipBack className="h-7 w-7" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTrack(currentTrack)}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-[#04140A] shadow-xl cursor-pointer"
              >
                {isPlaying ? <Pause className="h-7 w-7 fill-current" /> : <Play className="h-7 w-7 fill-current ml-1" />}
              </button>
              <button type="button" onClick={onNext} className="p-2 text-white cursor-pointer">
                <SkipForward className="h-7 w-7" />
              </button>
              <button type="button" onClick={() => setRepeatOn((r) => !r)} className={`p-2 cursor-pointer ${repeatOn ? 'text-[#22C55E]' : 'text-slate-400'}`}>
                <Repeat className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => void openLyrics(currentTrack)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <ListMusic className="h-4 w-4 text-[#22C55E]" />
                Lirik Karaoke
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lyrics Modal */}
      {lyricsTrack && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 backdrop-blur-sm">
          <div className="flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#22C55E]/35 bg-[#08130C] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-[#22C55E]">Lirik Karaoke</p>
                <p className="truncate text-sm font-extrabold">{lyricsTrack.title}</p>
              </div>
              <button type="button" onClick={() => setLyricsTrack(null)} className="p-1.5 text-slate-300 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="thin-scroll flex-1 overflow-y-auto p-5 space-y-3 text-center">
              {lyricsLoading ? (
                <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#22C55E]" />
              ) : lyricsLines.length > 0 ? (
                lyricsLines.map((ln, i) => {
                  const active = currentTime >= ln.timeSec && (i === lyricsLines.length - 1 || currentTime < lyricsLines[i + 1].timeSec);
                  return (
                    <p
                      key={i}
                      className={`text-sm transition-colors ${active ? 'font-extrabold text-[#22C55E] scale-105' : 'text-slate-300'}`}
                    >
                      {ln.text}
                    </p>
                  );
                })
              ) : lyricsPlain ? (
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed">{lyricsPlain}</pre>
              ) : (
                <div className="py-8 space-y-2">
                  <Music2 className="mx-auto h-8 w-8 text-[#22C55E]/60" />
                  <p className="text-xs text-slate-300">Lirik belum tersedia secara offline untuk lagu ini.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
