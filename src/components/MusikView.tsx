import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  History,
  KeyRound,
  ListMusic,
  Loader2,
  MoreVertical,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  WifiOff,
  X,
  Youtube,
} from 'lucide-react';
import { LyricLine, MusicTrack } from '../types';
import { maskApiKey } from '../utils/appSettingsStorage';
import { fetchTrackLyrics, searchYoutubeSongs } from '../utils/youtubeService';
import { AppHeaderBar } from './AppHeaderBar';

interface MusikViewProps {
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
  externalLyricsTrack: MusicTrack | null;
  onClearExternalLyrics: () => void;
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenApiKeyModal: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onToggleLike: (track: MusicTrack) => void;
  onUploadAudio: (file: File) => void;
  onDeleteCustomTrack: (id: string) => void;
}

type MusicTab = 'riwayat' | 'favorit' | 'youtube';

function fmtDur(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function MusikView({
  avatarDataUrl,
  manualOffline,
  isOnline,
  hasApiKey,
  savedApiKeyPreview,
  builtinTracks,
  customTracks,
  historyTracks,
  likedIds,
  currentTrack,
  isPlaying,
  currentTime,
  externalLyricsTrack,
  onClearExternalLyrics,
  onGoHome,
  onOpenProfile,
  onOpenApiKeyModal,
  onSelectTrack,
  onToggleLike,
  onUploadAudio,
  onDeleteCustomTrack,
}: MusikViewProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<MusicTab>('riwayat');
  const [ytResults, setYtResults] = useState<MusicTrack[]>([]);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [lyricsTrack, setLyricsTrack] = useState<MusicTrack | null>(null);
  const [lyricsLines, setLyricsLines] = useState<LyricLine[]>([]);
  const [lyricsPlain, setLyricsPlain] = useState('');
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsError, setLyricsError] = useState<string | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const runYoutubeSearch = async (searchText: string) => {
    const clean = searchText.trim();
    if (!clean) {
      setYtResults([]);
      setYtError(null);
      return;
    }
    setActiveTab('youtube');
    setYtLoading(true);
    setYtError(null);
    const res = await searchYoutubeSongs(clean, { manualOffline, isOnline });
    setYtLoading(false);
    setYtResults(res.tracks);
    if (res.error) setYtError(res.error);
  };

  // Debounced auto-search when user types
  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setYtError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void runYoutubeSearch(clean);
    }, 520);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, manualOffline, isOnline, hasApiKey]);

  useEffect(() => {
    const close = () => setOpenMenuId(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const openLyricsFor = async (track: MusicTrack) => {
    setLyricsTrack(track);
    setLyricsLines([]);
    setLyricsPlain('');
    setLyricsError(null);
    setLyricsLoading(true);
    const res = await fetchTrackLyrics(track, { manualOffline, isOnline });
    setLyricsLoading(false);
    setLyricsLines(res.lines);
    setLyricsPlain(res.plain || '');
    if (res.error) setLyricsError(res.error);
  };

  useEffect(() => {
    if (externalLyricsTrack) {
      void openLyricsFor(externalLyricsTrack);
      onClearExternalLyrics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalLyricsTrack]);

  const handleUploadChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadAudio(file);
      e.target.value = '';
    }
  };

  const favoriteTracks = [
    ...historyTracks,
    ...ytResults,
    ...customTracks,
    ...builtinTracks,
  ].filter(
    (track, index, self) =>
      likedIds.includes(track.id) && self.findIndex((t) => t.id === track.id) === index
  );

  const renderTrackRow = (track: MusicTrack, allowDelete = false, keyPrefix = 'row') => {
    const active = currentTrack.id === track.id;
    const isLiked = likedIds.includes(track.id);
    const menuOpen = openMenuId === `${keyPrefix}-${track.id}`;

    return (
      <div
        key={`${keyPrefix}-${track.id}`}
        className={`relative flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${
          active
            ? 'border-[#FACC15]/70 bg-[#182238]'
            : 'border-[#23304D] bg-[#131B2E] hover:border-slate-600'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectTrack(track)}
          className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#0B1120] cursor-pointer"
        >
          {track.coverUrl ? (
            <img
              src={track.coverUrl}
              alt={track.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#FACC15]">
              <Music2 className="h-5 w-5" />
            </div>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/35">
            {active && isPlaying ? (
              <Pause className="h-4 w-4 fill-white text-white" />
            ) : (
              <Play className="h-4 w-4 fill-white text-white ml-0.5" />
            )}
          </span>
          <span className="absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[9px] font-bold text-white tabular-nums">
            {fmtDur(track.durationSec)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrack(track)}
          className="min-w-0 flex-1 text-left cursor-pointer"
        >
          <p className={`truncate text-xs font-extrabold ${active ? 'text-[#FACC15]' : 'text-white'}`}>
            {track.title}
          </p>
          <div className="mt-1 flex items-center gap-1.5 min-w-0">
            {track.channelAvatarUrl && (
              <img
                src={track.channelAvatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 shrink-0 rounded-full object-cover"
              />
            )}
            <p className="truncate text-[11px] text-slate-400">
              {track.artist}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          {allowDelete && (
            <button
              type="button"
              onClick={() => onDeleteCustomTrack(track.id)}
              aria-label="Hapus lagu unggahan"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId(menuOpen ? null : `${keyPrefix}-${track.id}`);
              }}
              aria-label="Opsi lagu"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-9 z-30 w-44 rounded-xl border border-[#2A395B] bg-[#0D1526] p-1 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onSelectTrack(track);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 text-[#FACC15]" />
                  Putar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onToggleLike(track);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                >
                  <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : 'text-slate-300'}`} />
                  {isLiked ? 'Hapus Favorit' : 'Tambah ke Favorit'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    void openLyricsFor(track);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                >
                  <ListMusic className="h-3.5 w-3.5 text-[#22D3EE]" />
                  Lihat Lirik
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle="Musik · Cepat · Tanpa Batas"
        onGoHome={onGoHome}
        onOpenProfile={onOpenProfile}
      />

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mp3,audio/mpeg,audio/wav,audio/*"
        onChange={handleUploadChange}
        className="hidden"
      />

      <main className="mx-auto max-w-6xl space-y-4 px-4 pt-4 sm:px-6">
        {/* Search Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runYoutubeSearch(query);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari lagu apa saja"
              className="w-full rounded-xl border border-[#23304D] bg-[#131B2E] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#FACC15]"
            />
          </div>
          <button
            type="submit"
            className="ck-yellow-cta rounded-xl px-4 py-2.5 text-xs font-extrabold whitespace-nowrap cursor-pointer"
          >
            Cari
          </button>
        </form>

        {/* Pengaturan API Key YouTube Card */}
        <button
          type="button"
          onClick={onOpenApiKeyModal}
          className="ck-card flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-colors hover:border-[#FACC15]/70 cursor-pointer"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30">
              <KeyRound className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-white truncate">
                Pengaturan API Key YouTube
              </p>
              {hasApiKey ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mt-0.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>API Key sudah tersimpan permanen</span>
                </p>
              ) : (
                <p className="text-xs text-amber-300 mt-0.5">
                  Masukkan API Key YouTube dulu di Pengaturan API Key
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hasApiKey && (
              <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                {maskApiKey(savedApiKeyPreview)}
              </span>
            )}
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </div>
        </button>

        {/* Tambah Lagu MP3 / WAV */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="ck-card flex items-center gap-3 rounded-2xl p-3.5 text-left hover:border-[#FACC15]/70 cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
              <Music2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-white">Tambah Lagu MP3 / WAV</p>
              <p className="text-[11px] text-slate-400">Simpan lokal &amp; putar offline</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="ck-card flex items-center justify-between gap-3 rounded-2xl p-3.5 text-left hover:border-[#22D3EE]/70 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
                <Upload className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-white">Import Cepat</p>
                <p className="text-[11px] text-slate-400">Pilih file audio dari perangkat</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        {/* Segmented Tabs: Riwayat / Favorit / Hasil YouTube */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('riwayat')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'riwayat'
                ? 'bg-[#FACC15] text-[#080D18]'
                : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Riwayat
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('favorit')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'favorit'
                ? 'bg-[#FACC15] text-[#080D18]'
                : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:text-white'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Favorit
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'youtube'
                ? 'bg-[#FACC15] text-[#080D18]'
                : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:text-white'
            }`}
          >
            <Youtube className="h-3.5 w-3.5 text-rose-500" />
            Hasil YouTube
          </button>
        </div>

        {/* Active Tab Content */}
        {activeTab === 'riwayat' && (
          <section className="space-y-2.5">
            <h2 className="font-display text-sm font-extrabold text-white">Riwayat</h2>
            {historyTracks.length === 0 ? (
              <div className="ck-card rounded-2xl p-6 text-center text-xs font-medium text-slate-400">
                Belum ada riwayat, cari lagu lewat tombol search.
              </div>
            ) : (
              <div className="space-y-2">
                {historyTracks.map((t) => renderTrackRow(t, false, 'his'))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'favorit' && (
          <section className="space-y-2.5">
            <h2 className="font-display text-sm font-extrabold text-white">Favorit</h2>
            {favoriteTracks.length === 0 ? (
              <div className="ck-card rounded-2xl p-6 text-center text-xs font-medium text-slate-400">
                Belum ada lagu favorit. Ketuk titik tiga lalu pilih Tambah ke Favorit.
              </div>
            ) : (
              <div className="space-y-2">
                {favoriteTracks.map((t) => renderTrackRow(t, false, 'fav'))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'youtube' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-extrabold text-white">
                Hasil Pencarian YouTube
              </h2>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => void runYoutubeSearch(query)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Coba Lagi
                </button>
              )}
            </div>

            {ytLoading && (
              <div className="ck-card flex items-center justify-center gap-2 rounded-2xl p-6 text-xs font-semibold text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-[#FACC15]" />
                Mencari lagu di YouTube...
              </div>
            )}

            {!ytLoading && ytError && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5 text-xs font-semibold text-amber-200">
                  <WifiOff className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{ytError}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!hasApiKey && !manualOffline && (
                    <button
                      type="button"
                      onClick={onOpenApiKeyModal}
                      className="ck-yellow-cta rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
                    >
                      Buka Pengaturan API Key
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void runYoutubeSearch(query)}
                    className="rounded-lg border border-amber-400/50 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            )}

            {!ytLoading && !ytError && ytResults.length === 0 && (
              <div className="ck-card rounded-2xl p-6 text-center text-xs text-slate-400">
                Ketik judul lagu atau nama penyanyi di kotak &ldquo;Cari lagu apa saja&rdquo;.
              </div>
            )}

            {!ytLoading && ytResults.length > 0 && (
              <div className="space-y-2">
                {ytResults.map((t) => renderTrackRow(t, false, 'yt'))}
              </div>
            )}
          </section>
        )}

        {/* Lagu Unggahan MP3/WAV */}
        {customTracks.length > 0 && (
          <section className="space-y-2.5 pt-2">
            <h2 className="font-display text-sm font-extrabold text-white">
              Lagu Saya (MP3 / WAV)
            </h2>
            <div className="space-y-2">
              {customTracks.map((t) => renderTrackRow(t, true, 'cus'))}
            </div>
          </section>
        )}

        {/* 6 Lagu Bawaan Offline */}
        <section className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-extrabold text-white">
              6 Lagu Bawaan (Bisa Offline)
            </h2>
            <span className="text-[11px] font-medium text-slate-400">Tetap jalan di latar belakang</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {builtinTracks.map((t) => renderTrackRow(t, false, 'blt'))}
          </div>
        </section>
      </main>

      {/* Modal Lihat Lirik */}
      {lyricsTrack && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Lirik lagu"
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
        >
          <div className="ck-card flex max-h-[82vh] w-full max-w-md flex-col rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#23304D] pb-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                  Lirik Lagu
                </p>
                <h3 className="truncate font-display text-base font-extrabold text-white">
                  {lyricsTrack.title}
                </h3>
                <p className="truncate text-xs text-slate-400">{lyricsTrack.artist}</p>
              </div>
              <button
                type="button"
                onClick={() => setLyricsTrack(null)}
                aria-label="Tutup lirik"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto thin-scroll space-y-2.5 pr-1">
              {lyricsLoading && (
                <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FACC15]" />
                  Memuat lirik...
                </div>
              )}

              {!lyricsLoading && lyricsError && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                  {lyricsError}
                </div>
              )}

              {!lyricsLoading &&
                lyricsLines.length > 0 &&
                lyricsLines.map((line, i) => {
                  const nextTime = lyricsLines[i + 1]?.timeSec ?? Number.POSITIVE_INFINITY;
                  const active =
                    currentTrack.id === lyricsTrack.id &&
                    currentTime >= line.timeSec &&
                    currentTime < nextTime;
                  return (
                    <p
                      key={`${line.timeSec}-${i}`}
                      className={`text-sm leading-relaxed transition-colors ${
                        active ? 'font-extrabold text-[#FACC15]' : 'font-medium text-slate-300'
                      }`}
                    >
                      {line.text}
                    </p>
                  );
                })}

              {!lyricsLoading && lyricsLines.length === 0 && lyricsPlain && (
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
                  {lyricsPlain}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
