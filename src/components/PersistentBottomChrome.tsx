import { useEffect, useRef } from 'react';
import {
  FolderOpen,
  Heart,
  Home,
  ListMusic,
  Music2,
  Pause,
  Play,
  Scissors,
  SkipBack,
  SkipForward,
  User,
} from 'lucide-react';
import { AppView, MusicTrack } from '../types';

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (ev: { target: YTPlayerInstance }) => void;
            onStateChange?: (ev: { data: number; target: YTPlayerInstance }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (vol: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface PersistentYouTubeAudioProps {
  videoId: string | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  seekRequest: { sec: number; seq: number } | null;
  onProgress: (timeSec: number, durationSec: number) => void;
  onEnded: () => void;
  onError: (msg: string) => void;
}

export function PersistentYouTubeAudio({
  videoId,
  isPlaying,
  volume,
  isMuted,
  seekRequest,
  onProgress,
  onEnded,
  onError,
}: PersistentYouTubeAudioProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const lastLoadedIdRef = useRef<string | null>(null);
  const latestPlayingRef = useRef(isPlaying);
  const latestVideoIdRef = useRef(videoId);
  latestPlayingRef.current = isPlaying;
  latestVideoIdRef.current = videoId;

  useEffect(() => {
    if (!videoId) {
      if (playerRef.current && readyRef.current) {
        try {
          playerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }
      return;
    }

    const initPlayer = () => {
      if (!hostRef.current || playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(hostRef.current, {
        height: 1,
        width: 1,
        videoId: videoId || '',
        playerVars: {
          autoplay: latestPlayingRef.current ? 1 : 0,
          controls: 0,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (ev) => {
            readyRef.current = true;
            lastLoadedIdRef.current = latestVideoIdRef.current;
            ev.target.setVolume(isMuted ? 0 : Math.round(volume * 100));
            if (latestPlayingRef.current) {
              ev.target.playVideo();
            }
          },
          onStateChange: (ev) => {
            // 0 = ended
            if (ev.data === 0) onEnded();
          },
          onError: () => {
            onError('Video YouTube ini tidak bisa diputar di mode latar belakang.');
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCb = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCb?.();
        initPlayer();
      };
      if (!document.getElementById('ck-yt-iframe-api')) {
        const script = document.createElement('script');
        script.id = 'ck-yt-iframe-api';
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.body.appendChild(script);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(videoId)]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    if (!videoId) {
      try {
        p.pauseVideo();
      } catch {
        // ignore
      }
      return;
    }
    if (lastLoadedIdRef.current !== videoId) {
      lastLoadedIdRef.current = videoId;
      try {
        p.loadVideoById(videoId);
        if (!isPlaying) p.pauseVideo();
      } catch {
        // ignore
      }
    } else {
      try {
        if (isPlaying) p.playVideo();
        else p.pauseVideo();
      } catch {
        // ignore
      }
    }
  }, [videoId, isPlaying]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    try {
      p.setVolume(isMuted ? 0 : Math.round(volume * 100));
    } catch {
      // ignore
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (!seekRequest || !playerRef.current || !readyRef.current || !videoId) return;
    try {
      playerRef.current.seekTo(seekRequest.sec, true);
    } catch {
      // ignore
    }
  }, [seekRequest, videoId]);

  useEffect(() => {
    if (!videoId || !isPlaying) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || !readyRef.current) return;
      try {
        const t = Math.floor(p.getCurrentTime() || 0);
        const d = Math.floor(p.getDuration() || 0);
        onProgress(t, d);
      } catch {
        // ignore
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [videoId, isPlaying, onProgress]);

  useEffect(() => {
    return () => {
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 overflow-hidden opacity-0"
    >
      <div ref={hostRef} />
    </div>
  );
}

interface MiniPlayerAndNavProps {
  activeView: AppView;
  currentTrack: MusicTrack;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isLiked: boolean;
  onSelectView: (view: AppView) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onOpenLyrics: () => void;
}

function fmtSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function PersistentBottomChrome({
  activeView,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  isLiked,
  onSelectView,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onOpenLyrics,
}: MiniPlayerAndNavProps) {
  const navItems: { id: AppView; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'musik', label: 'Musik', icon: Music2 },
    { id: 'editor', label: 'Editor', icon: Scissors },
    { id: 'drafts', label: 'Proyek', icon: FolderOpen },
    { id: 'profil', label: 'Profil', icon: User },
  ];

  // Media Session API for Android/browser lockscreen metadata & controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: 'CetakKilat Musik',
        artwork: currentTrack.coverUrl
          ? [{ src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        if (!isPlaying) onTogglePlay();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (isPlaying) onTogglePlay();
      });
      navigator.mediaSession.setActionHandler('previoustrack', onPrev);
      navigator.mediaSession.setActionHandler('nexttrack', onNext);
    } catch {
      // ignore unsupported handlers
    }
  }, [currentTrack, isPlaying, onTogglePlay, onPrev, onNext]);

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isSpotifyView = activeView === 'musik';

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-6xl px-2 sm:px-4">
        {/* Persistent Liquid Glass Mini Music Player across ALL 5 tabs */}
        <div
          className={`mb-1 overflow-hidden rounded-2xl ${
            isSpotifyView
              ? 'ck-liquid-player'
              : 'ck-liquid-player border-[#2A395B]'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 px-3 py-2">
            <button
              type="button"
              onClick={() => onSelectView('musik')}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
            >
              <div
                className={`relative h-10 w-10 shrink-0 overflow-hidden bg-slate-800 border border-white/20 ${
                  isPlaying ? 'rounded-full ck-vinyl-spin' : 'rounded-xl'
                }`}
              >
                {currentTrack.coverUrl ? (
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#22C55E]">
                    <Music2 className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-white leading-tight flex items-center gap-1">
                  <span className="truncate">{currentTrack.title}</span>
                  <span className="text-[#22C55E] shrink-0">⚡</span>
                </p>
                <p className="truncate text-[11px] text-slate-300 leading-tight mt-0.5">
                  {currentTrack.artist} · <span className="tabular-nums">{fmtSec(currentTime)}/{fmtSec(duration)}</span>
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Lagu sebelumnya"
                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleLike}
                aria-label="Tambah ke Favorit"
                className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
                  isLiked ? 'text-[#22C55E]' : 'text-slate-200 hover:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#22C55E]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onOpenLyrics}
                aria-label="Lihat Lirik"
                title="Lihat Lirik"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-200 hover:bg-white/10 hover:text-[#22C55E] cursor-pointer"
              >
                <ListMusic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Lagu berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
                className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md cursor-pointer ${
                  isSpotifyView
                    ? 'bg-[#22C55E] text-[#04140A] hover:bg-[#4ADE80]'
                    : 'bg-[#FACC15] text-[#080D18] hover:bg-[#FDE047]'
                }`}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                )}
              </button>
            </div>
          </div>
          <div className="h-[2.5px] w-full bg-white/10">
            <div
              className={`h-full transition-[width] duration-300 ${
                isSpotifyView ? 'bg-[#22C55E]' : 'bg-[#FACC15]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom 5-Tab Navigation Bar with Liquid Glass */}
      <nav
        aria-label="Navigasi utama"
        className="ck-liquid-nav pointer-events-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeView === item.id ||
              (item.id === 'home' && activeView === 'templates') ||
              (item.id === 'profil' && (activeView === 'brand' || activeView === 'video_template'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#FACC15]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[2.5px] w-10 -translate-x-1/2 rounded-b-full bg-[#FACC15]"
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
