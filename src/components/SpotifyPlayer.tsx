import { ChangeEvent, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Music2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MusicTrack } from '../types';

export function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface MusicControllerProps {
  tracks: MusicTrack[];
  currentTrack: MusicTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: boolean;
  likedIds: string[];
  onTogglePlay: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: (id: string) => void;
  onUploadAudio: (file: File) => void;
  onDeleteCustomTrack: (id: string) => void;
}

function EqualizerBars({ playing }: { playing: boolean }) {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-emerald-400 ${playing ? 'eq-bar' : 'h-[35%]'}`}
          style={
            playing
              ? {
                  height: '100%',
                  animationDelay: `${i * 0.16}s`,
                  animationDuration: `${0.68 + i * 0.12}s`,
                }
              : undefined
          }
        />
      ))}
    </span>
  );
}

export function MusicMiniDock({
  compact = false,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeat,
  likedIds,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onChangeVolume,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onOpenFullMusic,
}: Omit<MusicControllerProps, 'tracks' | 'onSelectTrack' | 'onUploadAudio' | 'onDeleteCustomTrack'> & {
  compact?: boolean;
  onOpenFullMusic: () => void;
}) {
  const [minimized, setMinimized] = useState(compact);
  const liked = likedIds.includes(currentTrack.id);
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <div className="glass-dark flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 text-white">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full cursor-pointer"
          >
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFullMusic}
            className="max-w-[140px] text-left cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold truncate">
              {isPlaying && <EqualizerBars playing />}
              <span className="truncate">{currentTrack.title}</span>
            </span>
            <span className="block text-[10px] text-slate-300 truncate">{currentTrack.artist}</span>
          </button>

          <button
            type="button"
            onClick={() => setMinimized(false)}
            aria-label="Perluas pemutar musik"
            className="rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed z-40 ${
        compact ? 'bottom-12 left-1/2 -translate-x-1/2 w-[min(94vw,680px)]' : 'bottom-3 left-3 right-3 md:left-[92px]'
      }`}
    >
      <div className="glass-dark rounded-2xl px-4 py-2.5 text-white">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Track Info */}
          <div className="flex min-w-0 items-center gap-3 flex-1">
            <button
              type="button"
              onClick={onOpenFullMusic}
              className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/15 cursor-pointer"
              aria-label="Buka halaman musik"
            >
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
            <div className="min-w-0">
              <button
                type="button"
                onClick={onOpenFullMusic}
                className="flex items-center gap-2 text-left text-xs sm:text-sm font-bold text-white hover:underline truncate cursor-pointer"
              >
                <span className="truncate">{currentTrack.title}</span>
                {isPlaying && <EqualizerBars playing />}
              </button>
              <p className="text-[11px] text-slate-300 truncate">{currentTrack.artist}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleLike(currentTrack.id)}
              aria-label="Sukai lagu"
              className="hidden sm:inline-flex rounded-full p-1.5 hover:bg-white/10 cursor-pointer shrink-0"
            >
              <Heart
                className={`h-4 w-4 ${liked ? 'fill-emerald-400 text-emerald-400' : 'text-slate-300'}`}
              />
            </button>
          </div>

          {/* Center: Transport + Progress */}
          <div className="flex flex-col items-center gap-1 flex-[1.2] max-w-md">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Acak"
                className={`hidden sm:inline-flex rounded-full p-1 hover:bg-white/10 cursor-pointer ${
                  shuffle ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Lagu sebelumnya"
                className="rounded-full p-1 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Jeda' : 'Putar'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-950 hover:scale-105 transition-transform cursor-pointer"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Lagu berikutnya"
                className="rounded-full p-1 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Ulangi"
                className={`hidden sm:inline-flex rounded-full p-1 hover:bg-white/10 cursor-pointer ${
                  repeat ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="hidden md:flex w-full items-center gap-2 text-[10px] font-mono text-slate-300 tabular-nums">
              <span className="w-8 text-right">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(1, duration)}
                value={Math.min(currentTime, Math.max(1, duration))}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Geser durasi lagu"
                className="h-1 flex-1 cursor-pointer accent-emerald-400"
              />
              <span className="w-8">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Volume + Minimize */}
          <div className="flex items-center justify-end gap-2 shrink-0 flex-1 max-w-[170px]">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan'}
              className="hidden sm:inline-flex rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : Math.round(volume * 100)}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              aria-label="Volume musik"
              className="hidden sm:block h-1 w-20 cursor-pointer accent-emerald-400"
            />
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Perkecil pemutar"
              aria-label="Perkecil pemutar musik"
              className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile slim progress indicator */}
        <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-white/15 md:hidden">
          <div className="h-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export function MusicLibraryView({
  tracks,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeat,
  likedIds,
  onTogglePlay,
  onSelectTrack,
  onPrev,
  onNext,
  onSeek,
  onChangeVolume,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onUploadAudio,
  onDeleteCustomTrack,
}: MusicControllerProps) {
  const [filter, setFilter] = useState<'all' | 'liked' | 'upload'>('all');

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadAudio(file);
    e.target.value = '';
  };

  const shownTracks = tracks.filter((t) => {
    if (filter === 'liked') return likedIds.includes(t.id);
    if (filter === 'upload') return t.source === 'upload';
    return true;
  });

  const isLiked = likedIds.includes(currentTrack.id);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8 pb-32 space-y-6">
      {/* Spotify-inspired Now Playing Hero Glass Card */}
      <section className="glass-dark relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white">
        <img
          src={currentTrack.coverUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 blur-2xl scale-110"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-950/60"
        />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-end">
          <div className="h-36 w-36 sm:h-44 sm:w-44 shrink-0 overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
              <EqualizerBars playing={isPlaying} />
              <span>{currentTrack.genre}</span>
              <span aria-hidden="true">·</span>
              <span>{currentTrack.source === 'upload' ? 'Audio Perangkat' : 'Studio Focus Audio'}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
              {currentTrack.title}
            </h1>
            <p className="text-sm text-slate-300">
              {currentTrack.artist} · {currentTrack.album}
            </p>

            {/* Seek Bar */}
            <div className="flex items-center gap-3 pt-1">
              <span className="w-10 text-right font-mono text-xs text-slate-300 tabular-nums">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(1, duration)}
                value={Math.min(currentTime, Math.max(1, duration))}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Geser posisi lagu"
                className="h-1.5 flex-1 cursor-pointer accent-emerald-400"
              />
              <span className="w-10 font-mono text-xs text-slate-300 tabular-nums">
                {formatTime(duration)}
              </span>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Jeda' : 'Putar Sekarang'}
              </button>

              <button
                type="button"
                onClick={onPrev}
                aria-label="Sebelumnya"
                className="rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 cursor-pointer"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Berikutnya"
                className="rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Acak playlist"
                className={`rounded-full p-2.5 cursor-pointer ${
                  shuffle ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Shuffle className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Ulangi lagu"
                className={`rounded-full p-2.5 cursor-pointer ${
                  repeat ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Repeat className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleLike(currentTrack.id)}
                aria-label="Favorit"
                className="rounded-full bg-white/10 p-2.5 hover:bg-white/20 cursor-pointer"
              >
                <Heart
                  className={`h-4 w-4 ${isLiked ? 'fill-emerald-400 text-emerald-400' : 'text-white'}`}
                />
              </button>

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="rounded-full p-2 text-slate-300 hover:bg-white/10 cursor-pointer"
                  aria-label="Bisukan"
                >
                  {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : Math.round(volume * 100)}
                  onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                  aria-label="Volume"
                  className="h-1.5 w-24 accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Playlist Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-subtle inline-flex items-center gap-1 rounded-xl p-1">
          {[
            { id: 'all' as const, label: `Semua (${tracks.length})` },
            { id: 'liked' as const, label: `Disukai (${likedIds.length})` },
            { id: 'upload' as const, label: 'Audio Saya' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="glass-card inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-white transition-colors whitespace-nowrap">
          <Upload className="h-3.5 w-3.5" />
          <span>Tambah Lagu MP3 / WAV</span>
          <input
            type="file"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a"
            className="sr-only"
            onChange={handleFile}
          />
        </label>
      </div>

      {/* Track List Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        {shownTracks.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Music2 className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-bold text-slate-900">Belum ada lagu di daftar ini</p>
            <p className="mt-1 text-xs text-slate-600">
              Unggah file MP3/WAV favoritmu agar ikut tersimpan dan bisa diputar sambil mendesain.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/5">
            {shownTracks.map((track, idx) => {
              const active = track.id === currentTrack.id;
              const liked = likedIds.includes(track.id);
              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/60 ${
                    active ? 'bg-teal-500/10' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (active ? onTogglePlay() : onSelectTrack(track))}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-white cursor-pointer"
                    aria-label={active && isPlaying ? 'Jeda' : 'Putar'}
                  >
                    {active && isPlaying ? (
                      <EqualizerBars playing />
                    ) : (
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </span>
                    )}
                  </button>

                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 rounded-lg object-cover border border-white/60"
                  />

                  <button
                    type="button"
                    onClick={() => onSelectTrack(track)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p
                      className={`text-sm font-bold truncate ${
                        active ? 'text-teal-800' : 'text-slate-900'
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {track.artist} · {track.genre}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleLike(track.id)}
                    aria-label="Sukai lagu"
                    className="rounded-full p-2 hover:bg-white/70 cursor-pointer shrink-0"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        liked ? 'fill-emerald-500 text-emerald-500' : 'text-slate-400'
                      }`}
                    />
                  </button>

                  <span className="hidden sm:inline w-12 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {formatTime(track.durationSec)}
                  </span>

                  {track.source === 'upload' && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTrack(track.id)}
                      aria-label="Hapus lagu unggahan"
                      className="rounded-full p-2 text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
