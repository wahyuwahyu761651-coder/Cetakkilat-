import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GENERATED_PHOTOS,
  POSTER_TEMPLATES,
  resolveAspectRatio,
  resolvePalette,
} from './data/presets';
import {
  ActiveAlarmAlert,
  AppView,
  AspectRatioId,
  BrandKit,
  DesignPage,
  DigitalAlarm,
  ImageEditToolMode,
  MusicTrack,
  NoteItem,
  PosterContent,
  PosterOrientation,
  PrayerRegion,
  ProjectStatus,
  QuoteThemeId,
  SavedDraft,
  SavingsGoal,
  TemplateCategory,
  TemplateDefinition,
  ToolModalId,
  UserProfile,
  VideoTemplateHandoff,
} from './types';
import {
  exportPosterThumbnail,
  exportPosterToDataUrl,
} from './utils/posterRenderer';
import {
  UploadedPhotoItem,
  loadBrandKit,
  loadDrafts,
  loadUploadedPhotos,
  saveBrandKit,
  saveDrafts,
  saveUploadedPhotos,
} from './utils/storage';
import {
  BUILTIN_TRACKS,
  loadCustomTracks,
  loadLikedTrackIds,
  loadUserProfile,
  saveCustomTracks,
  saveLikedTrackIds,
  saveUserProfile,
} from './utils/profileStorage';
import {
  loadDigitalAlarmEnabled,
  loadDigitalAlarms,
  loadFavoriteTemplateIds,
  loadManualOfflineMode,
  loadMusicHistory,
  loadNotes,
  loadPrayerAlarmEnabled,
  loadPrayerRegion,
  loadPremiumEnabled,
  loadRecentTemplateIds,
  loadSavedYoutubeApiKey,
  loadSavingsGoals,
  saveDigitalAlarmEnabled,
  saveDigitalAlarms,
  saveFavoriteTemplateIds,
  saveManualOfflineMode,
  saveMusicHistory,
  saveNotes,
  savePrayerAlarmEnabled,
  savePrayerRegion,
  savePremiumEnabled,
  saveRecentTemplateIds,
  saveSavingsGoals,
} from './utils/appSettingsStorage';
import { deleteMediaBlob, loadMediaBlob, saveMediaBlob } from './utils/mediaStore';
import { compressImageFile, playAlarmChime } from './utils/imageCompress';
import { calculatePrayerTimes } from './utils/prayerTimes';
import { synthEngine } from './utils/audioEngine';
import { BerandaView } from './components/BerandaView';
import { MusikView } from './components/MusikView';
import { EditorView } from './components/EditorView';
import { ProyekView } from './components/ProyekView';
import { ProfilView } from './components/ProfilView';
import { VideoTemplateView } from './components/VideoTemplateView';
import { TemplateGallery } from './components/TemplateGallery';
import { BrandSettings } from './components/BrandSettings';
import { PresentModal } from './components/PresentModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { LockscreenAlarmOverlay, ToolsModals } from './components/ToolsModals';
import {
  PersistentBottomChrome,
  PersistentYouTubeAudio,
} from './components/PersistentBottomChrome';
import { FeatureErrorBoundary } from './components/FeatureErrorBoundary';
import { PremiumModal } from './components/PremiumModal';
import { TokoPesananModal } from './components/TokoPesananModal';
import { OnboardingModal, SettingsHelpModal } from './components/OnboardingAndSettings';
import {
  AppPrefs,
  LIMIT_LABELS,
  LimitFeatureKey,
  TierState,
  getRemainingLimit,
  loadAppPrefs,
  loadTierState,
  saveAppPrefs,
  saveTierState,
} from './utils/tierSystem';
import { ProfileModuleDef } from './data/profileModules30';

const LazyModuleWorkspaceModal = lazy(() => import('./components/ModuleWorkspaceModal'));
const LazyCetakUsahaModal = lazy(() => import('./components/CetakUsahaModal'));
const LazySuperToolsModal = lazy(() => import('./components/SuperToolsModal'));
const LazyMekatronikaLabModal = lazy(() => import('./components/MekatronikaLabModal'));

function buildPageFromTemplate(tpl: TemplateDefinition, brand: BrandKit): DesignPage {
  return {
    id: `pg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: tpl.id,
    layoutId: tpl.layoutId,
    paletteId: tpl.defaultPaletteId,
    customPrimary: brand.customPrimary,
    useCustomPrimary: false,
    content: {
      ...tpl.defaultContent,
      qrCodeValue: `https://cetakkilat.netlify.app/?template=${tpl.id}`,
      layers: tpl.defaultContent.layers ? [...tpl.defaultContent.layers] : [],
    },
  };
}

export default function App() {
  const initialBrand = useMemo(() => loadBrandKit(), []);
  const initialTemplate = POSTER_TEMPLATES[0];

  const [view, setView] = useState<AppView>('home');
  const [brand, setBrand] = useState<BrandKit>(initialBrand);
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadDrafts());
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhotoItem[]>(() =>
    loadUploadedPhotos()
  );

  // Settings persisted permanently in localStorage
  const [premiumEnabled, setPremiumEnabled] = useState<boolean>(() => loadPremiumEnabled());
  const [manualOffline, setManualOffline] = useState<boolean>(() => loadManualOfflineMode());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [savedApiKey, setSavedApiKey] = useState<string>(() => loadSavedYoutubeApiKey());
  const [favoriteTemplateIds, setFavoriteTemplateIds] = useState<string[]>(() =>
    loadFavoriteTemplateIds()
  );
  const [recentTemplateIds, setRecentTemplateIds] = useState<string[]>(() =>
    loadRecentTemplateIds()
  );

  // Tools Saya state
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => loadSavingsGoals());
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes());
  const [prayerRegion, setPrayerRegion] = useState<PrayerRegion>(() => loadPrayerRegion());
  const [prayerAlarmEnabled, setPrayerAlarmEnabled] = useState<boolean>(() =>
    loadPrayerAlarmEnabled()
  );
  const [digitalAlarmEnabled, setDigitalAlarmEnabled] = useState<boolean>(() =>
    loadDigitalAlarmEnabled()
  );
  const [digitalAlarms, setDigitalAlarms] = useState<DigitalAlarm[]>(() => loadDigitalAlarms());
  const [activeToolModal, setActiveToolModal] = useState<ToolModalId>(null);
  const [quoteInitialTheme, setQuoteInitialTheme] = useState<QuoteThemeId>('buku');
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [videoHandoff, setVideoHandoff] = useState<VideoTemplateHandoff | null>(null);
  const [videoShowHistory, setVideoShowHistory] = useState(false);
  const [activeAlarmAlert, setActiveAlarmAlert] = useState<ActiveAlarmAlert | null>(null);
  const lastFiredAlarmRef = useRef<string>('');

  // Super-App 3-Tier, Accessibility Prefs, Store & 30-Module states
  const [tierState, setTierState] = useState<TierState>(() => loadTierState());
  const [appPrefs, setAppPrefs] = useState<AppPrefs>(() => loadAppPrefs());
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [premiumReasonFeature, setPremiumReasonFeature] = useState<LimitFeatureKey | null>(null);
  const [tokoModalOpen, setTokoModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !loadAppPrefs().onboardingDone);
  const [activeModule, setActiveModule] = useState<ProfileModuleDef | null>(null);
  const [cetakUsahaTab, setCetakUsahaTab] = useState<'kalkulator' | 'invoice' | 'stok' | 'lacak' | 'konten' | null>(null);
  const [superToolsTab, setSuperToolsTab] = useState<'warnai' | 'qr' | 'stiker' | 'lockscreen' | 'bluetooth' | null>(null);
  const [mekaLabOpen, setMekaLabOpen] = useState(false);

  // Music Player State (stays alive across ALL 5 tabs!)
  const [customTracks, setCustomTracks] = useState<MusicTrack[]>(() => loadCustomTracks());
  const [historyTracks, setHistoryTracks] = useState<MusicTrack[]>(() => loadMusicHistory());
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>(() => loadLikedTrackIds());
  const [currentTrack, setCurrentTrack] = useState<MusicTrack>(BUILTIN_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(BUILTIN_TRACKS[0].durationSec);
  const [volume] = useState(0.7);
  const [isMuted] = useState(false);
  const [ytSeekRequest, setYtSeekRequest] = useState<{ sec: number; seq: number } | null>(null);
  const [externalLyricsTrack, setExternalLyricsTrack] = useState<MusicTrack | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioObjUrlRef = useRef<string | null>(null);

  const playableQueue = useMemo(
    () => [...customTracks, ...BUILTIN_TRACKS],
    [customTracks]
  );

  // Gallery navigation handoff from Beranda
  const [galleryCategory, setGalleryCategory] = useState<TemplateCategory>('all');
  const [galleryQuery, setGalleryQuery] = useState('');

  // Editor state (poster OR own image / photocopy / pas foto / banner / stiker)
  const [editorMode, setEditorMode] = useState<'poster' | 'image'>('poster');
  const [useRefBirthdayPoster, setUseRefBirthdayPoster] = useState<boolean>(true);
  const [imageToolMode, setImageToolMode] = useState<ImageEditToolMode>('general');
  const [uploadedOwnImageUrl, setUploadedOwnImageUrl] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState<string>('Undangan Ulang Tahun');
  const [ratioId, setRatioId] = useState<AspectRatioId>('A4');
  const [orientation, setOrientation] = useState<PosterOrientation>('portrait');
  const [pages, setPages] = useState<DesignPage[]>(() => [
    buildPageFromTemplate(initialTemplate, initialBrand),
  ]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Undo / Redo History
  const [historyPast, setHistoryPast] = useState<DesignPage[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<DesignPage[][]>([]);
  const lastHistoryPushRef = useRef<number>(0);

  const [presentOpen, setPresentOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Persist states automatically
  useEffect(() => saveBrandKit(brand), [brand]);
  useEffect(() => saveUserProfile(profile), [profile]);
  useEffect(() => saveDrafts(drafts), [drafts]);
  useEffect(() => saveUploadedPhotos(uploadedPhotos), [uploadedPhotos]);
  useEffect(() => saveCustomTracks(customTracks), [customTracks]);
  useEffect(() => saveMusicHistory(historyTracks), [historyTracks]);
  useEffect(() => saveLikedTrackIds(likedTrackIds), [likedTrackIds]);
  useEffect(() => savePremiumEnabled(premiumEnabled), [premiumEnabled]);
  useEffect(() => saveManualOfflineMode(manualOffline), [manualOffline]);
  useEffect(() => saveFavoriteTemplateIds(favoriteTemplateIds), [favoriteTemplateIds]);
  useEffect(() => saveRecentTemplateIds(recentTemplateIds), [recentTemplateIds]);
  useEffect(() => saveSavingsGoals(savingsGoals), [savingsGoals]);
  useEffect(() => saveNotes(notes), [notes]);
  useEffect(() => savePrayerRegion(prayerRegion), [prayerRegion]);
  useEffect(() => savePrayerAlarmEnabled(prayerAlarmEnabled), [prayerAlarmEnabled]);
  useEffect(() => saveDigitalAlarmEnabled(digitalAlarmEnabled), [digitalAlarmEnabled]);
  useEffect(() => saveDigitalAlarms(digitalAlarms), [digitalAlarms]);
  useEffect(() => saveTierState(tierState), [tierState]);
  useEffect(() => saveAppPrefs(appPrefs), [appPrefs]);

  // Real online/offline network detection (never silently flips manualOffline!)
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Deep-link support: https://cetakkilat.netlify.app/?template=<id> opens that template directly
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tplId = params.get('template');
      if (!tplId) return;
      const found = POSTER_TEMPLATES.find((t) => t.id === tplId);
      if (!found) return;
      const newPage = buildPageFromTemplate(found, brand);
      setProjectTitle(found.name);
      setRatioId(found.defaultRatio);
      setOrientation('portrait');
      setPages([newPage]);
      setActivePageIndex(0);
      setSelectedLayerId(null);
      setUseRefBirthdayPoster(false);
      setEditorMode('poster');
      setView('editor');
      showNotice(`Template "${found.name}" dibuka dari link.`);
    } catch {
      // ignore invalid URL
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showNotice = useCallback((message: string) => setToast(message), []);

  // Polite limit checker: returns true if allowed (and increments counter on Gratis), else opens Premium modal gently
  const consumeLimit = useCallback(
    (key: LimitFeatureKey): boolean => {
      const info = getRemainingLimit(tierState, key);
      if (info.unlimited) return true;
      if (info.remaining <= 0) {
        setPremiumReasonFeature(key);
        setPremiumModalOpen(true);
        showNotice(`Limit ${LIMIT_LABELS[key].label} hari ini habis. Tunggu besok jam 00.00 atau Upgrade.`);
        return false;
      }
      setTierState((prev) => ({
        ...prev,
        usage: { ...prev.usage, [key]: (prev.usage[key] || 0) + 1 },
      }));
      return true;
    },
    [tierState, showNotice]
  );

  const handleOpenModule = useCallback((mod: ProfileModuleDef) => {
    setActiveModule(mod);
    setAppPrefs((prev) => ({
      ...prev,
      recentModuleIds: [mod.id, ...prev.recentModuleIds.filter((id) => id !== mod.id)].slice(0, 6),
    }));
  }, []);

  const handleToggleFavoriteModule = useCallback((id: string) => {
    setAppPrefs((prev) => {
      const exists = prev.favoriteModuleIds.includes(id);
      return {
        ...prev,
        favoriteModuleIds: exists
          ? prev.favoriteModuleIds.filter((x) => x !== id)
          : [id, ...prev.favoriteModuleIds].slice(0, 12),
      };
    });
  }, []);

  // Global background Prayer Time (WIB) & Digital Alarm watcher across ALL tabs
  useEffect(() => {
    if (!prayerAlarmEnabled && !digitalAlarmEnabled) return;
    const checkAlarms = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dayKey = now.toISOString().slice(0, 10);

      if (prayerAlarmEnabled) {
        const pt = calculatePrayerTimes(prayerRegion, now);
        const prayers: [string, string][] = [
          ['Subuh', pt.subuh],
          ['Dzuhur', pt.dzuhur],
          ['Ashar', pt.ashar],
          ['Maghrib', pt.maghrib],
          ['Isya', pt.isya],
        ];
        for (const [name, time] of prayers) {
          const fireId = `${dayKey}-sholat-${name}`;
          if (time === hhmm && lastFiredAlarmRef.current !== fireId) {
            lastFiredAlarmRef.current = fireId;
            playAlarmChime();
            setActiveAlarmAlert({
              id: fireId,
              kind: 'sholat',
              title: `Waktu Sholat ${name}`,
              time: `${time} WIB`,
              subtitle: `Wilayah ${prayerRegion.name}, ${prayerRegion.province}`,
            });
            return;
          }
        }
      }

      if (digitalAlarmEnabled) {
        for (const alm of digitalAlarms) {
          if (!alm.enabled) continue;
          const fireId = `${dayKey}-alm-${alm.id}-${alm.time}`;
          if (alm.time === hhmm && lastFiredAlarmRef.current !== fireId) {
            lastFiredAlarmRef.current = fireId;
            playAlarmChime();
            setActiveAlarmAlert({
              id: fireId,
              kind: 'digital',
              title: alm.label,
              time: alm.time,
              subtitle: 'Pengingat Alarm Jam Digital CetakKilat',
            });
            return;
          }
        }
      }
    };

    checkAlarms();
    const id = window.setInterval(checkAlarms, 15000);
    return () => window.clearInterval(id);
  }, [prayerAlarmEnabled, digitalAlarmEnabled, prayerRegion, digitalAlarms]);

  // Playback engine switcher (synth vs uploaded MP3 vs YouTube IFrame)
  useEffect(() => {
    const audioEl = audioRef.current;
    let cancelled = false;

    if (!isPlaying) {
      synthEngine.stop();
      audioEl?.pause();
      return;
    }

    if (currentTrack.source === 'youtube') {
      synthEngine.stop();
      audioEl?.pause();
      return;
    }

    if (currentTrack.source === 'synth') {
      audioEl?.pause();
      setDuration(currentTrack.durationSec);
      synthEngine.setVolume(isMuted ? 0 : volume);
      synthEngine.start(currentTrack.moodKey ?? 0, currentTrack.bpm ?? 74);
    } else if (currentTrack.localAudioKey && audioEl) {
      synthEngine.stop();
      void loadMediaBlob(currentTrack.localAudioKey).then((blob) => {
        if (cancelled || !blob) return;
        if (audioObjUrlRef.current) URL.revokeObjectURL(audioObjUrlRef.current);
        const url = URL.createObjectURL(blob);
        audioObjUrlRef.current = url;
        audioEl.src = url;
        audioEl.volume = isMuted ? 0 : volume;
        audioEl.currentTime = Math.min(currentTime, currentTrack.durationSec || 0);
        void audioEl.play().catch(() => setIsPlaying(false));
      });
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentTrack.id, currentTrack.source]);

  useEffect(() => {
    return () => {
      synthEngine.stop();
      if (audioObjUrlRef.current) URL.revokeObjectURL(audioObjUrlRef.current);
    };
  }, []);

  // Synth timer
  const handleNextTrack = useCallback(() => {
    const pool = playableQueue.length > 0 ? playableQueue : BUILTIN_TRACKS;
    const idx = pool.findIndex((t) => t.id === currentTrack.id);
    const next = pool[(idx + 1) % pool.length] || BUILTIN_TRACKS[0];
    setCurrentTrack(next);
    setCurrentTime(0);
    setDuration(next.durationSec);
    setIsPlaying(true);
  }, [playableQueue, currentTrack.id]);

  const handlePrevTrack = useCallback(() => {
    if (currentTime > 4) {
      setCurrentTime(0);
      if (currentTrack.source === 'upload' && audioRef.current) audioRef.current.currentTime = 0;
      if (currentTrack.source === 'youtube') {
        setYtSeekRequest((prev) => ({ sec: 0, seq: (prev?.seq || 0) + 1 }));
      }
      return;
    }
    const pool = playableQueue.length > 0 ? playableQueue : BUILTIN_TRACKS;
    const idx = pool.findIndex((t) => t.id === currentTrack.id);
    const prevTrack = pool[(idx - 1 + pool.length) % pool.length] || BUILTIN_TRACKS[0];
    setCurrentTrack(prevTrack);
    setCurrentTime(0);
    setDuration(prevTrack.durationSec);
    setIsPlaying(true);
  }, [playableQueue, currentTrack, currentTime]);

  useEffect(() => {
    if (!isPlaying || currentTrack.source !== 'synth') return;
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          handleNextTrack();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.source, currentTrack.durationSec, handleNextTrack]);

  const pushMusicHistory = useCallback((track: MusicTrack) => {
    setHistoryTracks((prev) => {
      const next = [{ ...track, playedAt: new Date().toISOString() }, ...prev.filter((x) => x.id !== track.id)];
      return next.slice(0, 60);
    });
  }, []);

  const handleSelectTrack = (track: MusicTrack) => {
    if (track.id === currentTrack.id) {
      setIsPlaying((p) => !p);
      return;
    }
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.durationSec || 210);
    setIsPlaying(true);
    pushMusicHistory(track);
  };

  const handleToggleLikeTrack = (trackOrId: MusicTrack | string) => {
    const id = typeof trackOrId === 'string' ? trackOrId : trackOrId.id;
    setLikedTrackIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    if (typeof trackOrId !== 'string') {
      pushMusicHistory(trackOrId);
    }
  };

  const handleUploadAudio = async (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      showNotice('Ukuran file lagu maksimal 25 MB.');
      return;
    }
    const key = `audio-${Date.now()}`;
    const saved = await saveMediaBlob(key, file);
    if (!saved) {
      showNotice('Gagal menyimpan audio di browser ini.');
      return;
    }
    const newTrack: MusicTrack = {
      id: `upl-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, '').slice(0, 46) || 'Lagu Saya',
      artist: 'Audio Lokal',
      album: 'MP3 / WAV',
      durationSec: 180,
      coverUrl: GENERATED_PHOTOS.music,
      genre: 'Audio Lokal',
      source: 'upload',
      localAudioKey: key,
    };
    setCustomTracks((prev) => [newTrack, ...prev]);
    setCurrentTrack(newTrack);
    setCurrentTime(0);
    setIsPlaying(true);
    pushMusicHistory(newTrack);
    showNotice(`"${newTrack.title}" ditambahkan & diputar.`);
  };

  const handleDeleteCustomTrack = (id: string) => {
    const found = customTracks.find((t) => t.id === id);
    if (found?.localAudioKey) void deleteMediaBlob(found.localAudioKey);
    setCustomTracks((prev) => prev.filter((t) => t.id !== id));
    if (currentTrack.id === id) {
      setIsPlaying(false);
      setCurrentTrack(BUILTIN_TRACKS[0]);
      setCurrentTime(0);
    }
    showNotice('Lagu unggahan dihapus.');
  };

  // Poster editor helpers
  const safePageIndex = Math.min(Math.max(0, activePageIndex), Math.max(0, pages.length - 1));
  const activePage = pages[safePageIndex] || pages[0];
  const activeTemplate = useMemo(
    () => POSTER_TEMPLATES.find((t) => t.id === activePage.templateId) || POSTER_TEMPLATES[0],
    [activePage.templateId]
  );
  const activeRatio = useMemo(
    () => resolveAspectRatio(ratioId, orientation),
    [ratioId, orientation]
  );
  const effectivePalette = useMemo(() => {
    if (brand.lockBrand) {
      return resolvePalette(brand.defaultPaletteId, brand.useCustomPrimary, brand.customPrimary);
    }
    return resolvePalette(
      activePage.paletteId,
      activePage.useCustomPrimary,
      activePage.customPrimary
    );
  }, [brand, activePage.paletteId, activePage.useCustomPrimary, activePage.customPrimary]);

  const commitPages = useCallback(
    (updater: (prev: DesignPage[]) => DesignPage[], coalesce = false) => {
      setPages((prev) => {
        const next = updater(prev);
        const now = Date.now();
        if (!coalesce || now - lastHistoryPushRef.current > 450) {
          setHistoryPast((p) => [...p.slice(-24), prev]);
          setHistoryFuture([]);
          lastHistoryPushRef.current = now;
        }
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setPages((current) => {
        setHistoryFuture((f) => [current, ...f.slice(0, 24)]);
        return previous;
      });
      setActivePageIndex((idx) => Math.min(idx, Math.max(0, previous.length - 1)));
      setSelectedLayerId(null);
      return past.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setPages((current) => {
        setHistoryPast((p) => [...p.slice(-24), current]);
        return next;
      });
      setActivePageIndex((idx) => Math.min(idx, Math.max(0, next.length - 1)));
      setSelectedLayerId(null);
      return future.slice(1);
    });
  }, []);

  const handleOpenTemplateNew = (tpl: TemplateDefinition) => {
    const newPage = buildPageFromTemplate(tpl, brand);
    setProjectTitle(tpl.name);
    setRatioId(tpl.defaultRatio);
    setOrientation('portrait');
    setPages([newPage]);
    setActivePageIndex(0);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setUseRefBirthdayPoster(false);
    setEditorMode('poster');
    setRecentTemplateIds((prev) => [tpl.id, ...prev.filter((id) => id !== tpl.id)].slice(0, 24));
    setView('editor');
    showNotice(`Template "${tpl.name}" siap diedit.`);
  };

  const handleCreateBlank = (nextRatioId: AspectRatioId = 'A4') => {
    const starter =
      POSTER_TEMPLATES.find((t) => t.defaultRatio === nextRatioId) || POSTER_TEMPLATES[0];
    const newPage = buildPageFromTemplate(starter, brand);
    newPage.content = {
      ...newPage.content,
      title: 'Judul Desain Baru',
      subtitle: 'Ketuk Teks untuk mengubah isi sesuai kebutuhanmu.',
      kicker: 'CetakKilat',
      photoDataUrl: null,
      showPhoto: false,
      layers: [],
    };
    setProjectTitle(`Desain Baru ${nextRatioId}`);
    setRatioId(nextRatioId);
    setOrientation('portrait');
    setPages([newPage]);
    setActivePageIndex(0);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setUseRefBirthdayPoster(false);
    setEditorMode('poster');
    setView('editor');
    showNotice(`Kanvas kosong ${nextRatioId} siap dipakai.`);
  };

  const handleUploadOwnImage = async (file: File, toolMode: ImageEditToolMode = 'general') => {
    try {
      const compressed = await compressImageFile(file, { maxDim: 1600, quality: 0.86 });
      setUploadedOwnImageUrl(compressed);
      setImageToolMode(toolMode);
      setEditorMode('image');
      setView('editor');
      showNotice('Gambar dimuat ke Edit Gambar (siap print/fotocopy).');
    } catch {
      showNotice('Gagal memuat file gambar.');
    }
  };

  const handleChangeContent = useCallback(
    (patch: Partial<PosterContent>) => {
      commitPages(
        (prev) =>
          prev.map((pg, idx) =>
            idx === safePageIndex ? { ...pg, content: { ...pg.content, ...patch } } : pg
          ),
        true
      );
    },
    [commitPages, safePageIndex]
  );

  const handleExportHD = useCallback(async () => {
    if (!consumeLimit('download_poster')) return;
    setIsExporting(true);
    try {
      const dataUrl = await exportPosterToDataUrl(
        {
          templateId: activePage.layoutId,
          ratio: activeRatio,
          palette: effectivePalette,
          brand,
          content: activePage.content,
          selectedLayerId: null,
          renderScale: 2,
        },
        'png',
        0.96
      );
      const slug = (projectTitle || 'poster')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 36);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `cetakkilat-${slug || 'poster'}-${ratioId.replace(':', 'x')}-HD.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showNotice('Download HD Tanpa Watermark selesai!');
    } catch {
      showNotice('Gagal mengekspor gambar. Coba lagi.');
    } finally {
      setIsExporting(false);
    }
  }, [activePage, activeRatio, effectivePalette, brand, projectTitle, ratioId, showNotice, consumeLimit]);

  const handleSaveDraft = useCallback(async () => {
    if (!consumeLimit('save_project')) return;
    setIsSaving(true);
    try {
      const firstPage = pages[0] || activePage;
      const pal = brand.lockBrand
        ? resolvePalette(brand.defaultPaletteId, brand.useCustomPrimary, brand.customPrimary)
        : resolvePalette(firstPage.paletteId, firstPage.useCustomPrimary, firstPage.customPrimary);
      const thumbnailUrl = await exportPosterThumbnail({
        templateId: firstPage.layoutId,
        ratio: activeRatio,
        palette: pal,
        brand,
        content: firstPage.content,
        selectedLayerId: null,
      });
      const nowIso = new Date().toISOString();
      const draft: SavedDraft = {
        id: `${Date.now()}`,
        name: projectTitle.trim() || activePage.content.title.trim() || activeTemplate.name,
        templateId: firstPage.templateId,
        layoutId: firstPage.layoutId,
        ratioId,
        orientation,
        paletteId: brand.lockBrand ? brand.defaultPaletteId : firstPage.paletteId,
        customPrimary: brand.lockBrand ? brand.customPrimary : firstPage.customPrimary,
        useCustomPrimary: brand.lockBrand ? brand.useCustomPrimary : firstPage.useCustomPrimary,
        content: firstPage.content,
        pages,
        status: 'editing',
        progress: 70,
        thumbnailUrl,
        updatedAt: nowIso,
      };
      setDrafts((prev) => [draft, ...prev]);
      setLastSavedAt(
        new Date(nowIso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
      showNotice('Proyek disimpan ke Proyek Saya.');
    } catch {
      showNotice('Gagal menyimpan proyek.');
    } finally {
      setIsSaving(false);
    }
  }, [pages, activePage, brand, activeRatio, projectTitle, activeTemplate.name, ratioId, orientation, showNotice, consumeLimit]);

  const handleOpenDraft = (draft: SavedDraft) => {
    const baseTpl = POSTER_TEMPLATES.find((t) => t.id === draft.templateId) || POSTER_TEMPLATES[0];
    const loadedPages: DesignPage[] =
      draft.pages && draft.pages.length > 0
        ? draft.pages
        : [
            {
              id: `pg-${Date.now()}`,
              templateId: baseTpl.id,
              layoutId: draft.layoutId ?? baseTpl.layoutId,
              paletteId: draft.paletteId,
              customPrimary: draft.customPrimary,
              useCustomPrimary: draft.useCustomPrimary,
              content: {
                ...baseTpl.defaultContent,
                ...draft.content,
                layers: draft.content.layers ?? [],
              },
            },
          ];
    setProjectTitle(draft.name);
    setRatioId(draft.ratioId);
    setOrientation(draft.orientation ?? 'portrait');
    setPages(loadedPages);
    setActivePageIndex(0);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setUseRefBirthdayPoster(false);
    setEditorMode('poster');
    setView('editor');
    showNotice(`Melanjutkan proyek "${draft.name}".`);
  };

  const handleOpenRefProject = (name: string, nextRatioId: AspectRatioId) => {
    const tplMatch =
      POSTER_TEMPLATES.find((t) => t.name.toLowerCase().includes(name.toLowerCase().split(' ')[0])) ||
      POSTER_TEMPLATES[0];
    const pg = buildPageFromTemplate(tplMatch, brand);
    pg.content = {
      ...pg.content,
      title: name,
    };
    setProjectTitle(name);
    setRatioId(nextRatioId);
    setOrientation('portrait');
    setPages([pg]);
    setActivePageIndex(0);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setUseRefBirthdayPoster(name.toLowerCase().includes('ulang tahun'));
    setEditorMode('poster');
    setView('editor');
    showNotice(`Membuka "${name}".`);
  };

  const handleOpenTool = (tool: ToolModalId, quoteTheme?: QuoteThemeId) => {
    if (tool === 'apikey') {
      setApiKeyModalOpen(true);
      return;
    }
    if (tool === 'fotocopy') {
      setImageToolMode('fotocopy');
      setEditorMode('image');
      setView('editor');
      showNotice('Mode Fotocopy & Print dibuka.');
      return;
    }
    if (tool === 'pasfoto') {
      setImageToolMode('pasfoto');
      setEditorMode('image');
      setView('editor');
      showNotice('Mode Pas Foto (2×3, 3×4, 4×6) dibuka.');
      return;
    }
    if (tool === 'quotes' && quoteTheme) {
      setQuoteInitialTheme(quoteTheme);
    }
    setActiveToolModal(tool);
  };

  const toggleFavoriteTemplate = (id: string) => {
    setFavoriteTemplateIds((prev) => {
      const exists = prev.includes(id);
      showNotice(exists ? 'Dihapus dari Favorit.' : 'Ditambahkan ke Favorit.');
      return exists ? prev.filter((x) => x !== id) : [id, ...prev];
    });
  };

  return (
    <div
      className="ck-root relative min-h-screen bg-[#080D18] text-slate-50 app-ambient-fallback"
      data-theme={appPrefs.theme}
      data-font={appPrefs.fontScale}
      data-anim={appPrefs.animationsOff ? 'off' : 'on'}
      data-liquid={appPrefs.liquidGlass ? 'on' : 'off'}
    >
      {/* Persistent hidden HTML5 Audio for uploaded MP3/WAV */}
      <audio
        ref={audioRef}
        onLoadedMetadata={(e) => {
          if (currentTrack.source === 'upload' && e.currentTarget.duration) {
            setDuration(Math.floor(e.currentTarget.duration));
          }
        }}
        onTimeUpdate={(e) => {
          if (currentTrack.source === 'upload') {
            setCurrentTime(Math.floor(e.currentTarget.currentTime));
          }
        }}
        onEnded={handleNextTrack}
        className="hidden"
      />

      {/* Persistent hidden YouTube IFrame Player across ALL 5 tabs */}
      <PersistentYouTubeAudio
        videoId={currentTrack.source === 'youtube' ? currentTrack.youtubeVideoId || null : null}
        isPlaying={isPlaying && currentTrack.source === 'youtube'}
        volume={volume}
        isMuted={isMuted}
        seekRequest={ytSeekRequest}
        onProgress={(t, d) => {
          setCurrentTime(t);
          if (d > 0) setDuration(d);
        }}
        onEnded={handleNextTrack}
        onError={(msg) => showNotice(msg)}
      />

      {/* KEEP-ALIVE 5 MAIN TABS (never unmount on tab switch so nothing resets!) */}
      <div className={view === 'home' ? 'block' : 'hidden'}>
        <FeatureErrorBoundary label="Beranda">
          <BerandaView
            brand={brand}
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            drafts={drafts}
            favoriteTemplateIds={favoriteTemplateIds}
            recentTemplateIds={recentTemplateIds}
            onGoHome={() => setView('home')}
            onOpenProfile={() => setView('profil')}
            onOpenAlarm={() => handleOpenTool('alarm')}
            onSelectTemplate={handleOpenTemplateNew}
            onToggleFavoriteTemplate={toggleFavoriteTemplate}
            onUploadOwnImage={(file, mode) => void handleUploadOwnImage(file, mode)}
            onOpenImageToolMode={(mode) => {
              setImageToolMode(mode);
              setEditorMode('image');
              setView('editor');
            }}
            onCreateBlank={handleCreateBlank}
            onResumeDraft={handleOpenDraft}
            onOpenAllDrafts={() => setView('drafts')}
            onOpenGallery={(cat, q = '') => {
              setGalleryCategory(cat);
              setGalleryQuery(q);
              setView('templates');
            }}
          />
        </FeatureErrorBoundary>
      </div>

      <div className={view === 'musik' ? 'block' : 'hidden'}>
        <FeatureErrorBoundary label="Musik">
          <MusikView
            profileName={profile.name}
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            hasApiKey={Boolean(savedApiKey)}
            savedApiKeyPreview={savedApiKey}
            builtinTracks={BUILTIN_TRACKS}
            customTracks={customTracks}
            historyTracks={historyTracks}
            likedIds={likedTrackIds}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            externalLyricsTrack={externalLyricsTrack}
            onClearExternalLyrics={() => setExternalLyricsTrack(null)}
            onGoHome={() => setView('home')}
            onOpenProfile={() => setView('profil')}
            onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
            onSelectTrack={handleSelectTrack}
            onToggleLike={handleToggleLikeTrack}
            onUploadAudio={(f) => void handleUploadAudio(f)}
            onDeleteCustomTrack={handleDeleteCustomTrack}
            onNext={handleNextTrack}
            onPrev={handlePrevTrack}
          />
        </FeatureErrorBoundary>
      </div>

      <div className={view === 'editor' ? 'block' : 'hidden'}>
        <FeatureErrorBoundary label="Editor">
          <EditorView
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            mode={editorMode}
            imageToolMode={imageToolMode}
            useRefBirthdayPoster={useRefBirthdayPoster}
            uploadedOwnImageUrl={uploadedOwnImageUrl}
            projectTitle={projectTitle}
            lastSavedAt={lastSavedAt}
            template={activeTemplate}
            ratio={activeRatio}
            orientation={orientation}
            palette={effectivePalette}
            paletteId={brand.lockBrand ? brand.defaultPaletteId : activePage.paletteId}
            useCustomPrimary={
              brand.lockBrand ? brand.useCustomPrimary : activePage.useCustomPrimary
            }
            customPrimary={brand.lockBrand ? brand.customPrimary : activePage.customPrimary}
            brand={brand}
            content={activePage.content}
            pages={pages}
            activePageIndex={safePageIndex}
            uploadedPhotos={uploadedPhotos}
            selectedLayerId={selectedLayerId}
            canUndo={historyPast.length > 0}
            canRedo={historyFuture.length > 0}
            isExporting={isExporting}
            isSaving={isSaving}
            onGoBack={() => setView('home')}
            onOpenProfile={() => setView('profil')}
            onOpenAlarm={() => handleOpenTool('alarm')}
            onSwitchMode={setEditorMode}
            onSwitchRefBirthday={setUseRefBirthdayPoster}
            onSetUploadedOwnImage={setUploadedOwnImageUrl}
            onChangeTitle={setProjectTitle}
            onChangeRatio={setRatioId}
            onSelectLayer={setSelectedLayerId}
            onSelectTemplate={(tpl) => {
              const pg = buildPageFromTemplate(tpl, brand);
              commitPages((prev) =>
                prev.map((x, idx) => (idx === safePageIndex ? { ...pg, id: x.id } : x))
              );
              setSelectedLayerId(null);
            }}
            onAddTemplateAsPage={(tpl) => {
              const pg = buildPageFromTemplate(tpl, brand);
              commitPages((prev) => [...prev, pg]);
              setActivePageIndex(pages.length);
            }}
            onChangePalette={(nextId, useCustom, customHex) => {
              if (brand.lockBrand) {
                setBrand((prev) => ({
                  ...prev,
                  defaultPaletteId: nextId,
                  useCustomPrimary: useCustom,
                  customPrimary: customHex ?? prev.customPrimary,
                }));
              } else {
                commitPages((prev) =>
                  prev.map((pg, idx) =>
                    idx === safePageIndex
                      ? {
                          ...pg,
                          paletteId: nextId,
                          useCustomPrimary: useCustom,
                          customPrimary: customHex ?? pg.customPrimary,
                        }
                      : pg
                  )
                );
              }
            }}
            onUnlockBrand={() => setBrand((prev) => ({ ...prev, lockBrand: false }))}
            onToggleLockBrand={() =>
              setBrand((prev) => ({ ...prev, lockBrand: !prev.lockBrand }))
            }
            onOpenBrandSettings={() => setView('brand')}
            onChangeContent={handleChangeContent}
            onAddUploadedPhoto={(item) => setUploadedPhotos((prev) => [item, ...prev])}
            onRemoveUploadedPhoto={(id) =>
              setUploadedPhotos((prev) => prev.filter((p) => p.id !== id))
            }
            onSelectPage={(idx) => {
              setActivePageIndex(idx);
              setSelectedLayerId(null);
            }}
            onAddBlankPage={() => {
              const copy: DesignPage = {
                ...activePage,
                id: `pg-${Date.now()}`,
                content: { ...activePage.content, layers: [...(activePage.content.layers || [])] },
              };
              commitPages((prev) => [...prev, copy]);
              setActivePageIndex(pages.length);
            }}
            onDuplicatePage={(idx) => {
              const target = pages[idx];
              if (!target) return;
              const copy: DesignPage = { ...target, id: `pg-${Date.now()}` };
              commitPages((prev) => {
                const next = [...prev];
                next.splice(idx + 1, 0, copy);
                return next;
              });
              setActivePageIndex(idx + 1);
            }}
            onDeletePage={(idx) => {
              if (pages.length <= 1) return;
              commitPages((prev) => prev.filter((_, i) => i !== idx));
              setActivePageIndex((c) => Math.max(0, Math.min(c, pages.length - 2)));
            }}
            onMovePage={(idx, dir) => {
              const target = dir === 'prev' ? idx - 1 : idx + 1;
              if (target < 0 || target >= pages.length) return;
              commitPages((prev) => {
                const next = [...prev];
                [next[idx], next[target]] = [next[target], next[idx]];
                return next;
              });
              setActivePageIndex(target);
            }}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onSaveDraft={() => void handleSaveDraft()}
            onExportHD={() => void handleExportHD()}
            onOpenPresent={() => setPresentOpen(true)}
            onNotify={showNotice}
          />
        </FeatureErrorBoundary>
      </div>

      <div className={view === 'drafts' ? 'block' : 'hidden'}>
        <FeatureErrorBoundary label="Proyek">
          <ProyekView
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            drafts={drafts}
            onGoHome={() => setView('home')}
            onOpenProfile={() => setView('profil')}
            onOpenAlarm={() => handleOpenTool('alarm')}
            onCreateBlank={handleCreateBlank}
            onUploadOwnImage={(file) => void handleUploadOwnImage(file, 'general')}
            onOpenDraft={handleOpenDraft}
            onOpenRefProject={handleOpenRefProject}
            onDuplicateDraft={(d) => {
              setDrafts((prev) => [
                {
                  ...d,
                  id: `${Date.now()}`,
                  name: `${d.name} (Salinan)`,
                  updatedAt: new Date().toISOString(),
                },
                ...prev,
              ]);
              showNotice('Proyek diduplikat.');
            }}
            onDeleteDraft={(id) => {
              setDrafts((prev) => prev.filter((d) => d.id !== id));
              showNotice('Proyek dihapus.');
            }}
            onRenameDraft={(id, name) => {
              setDrafts((prev) =>
                prev.map((d) => (d.id === id ? { ...d, name, updatedAt: new Date().toISOString() } : d))
              );
              showNotice('Nama proyek diperbarui.');
            }}
            onToggleStatus={(id, status: ProjectStatus) => {
              setDrafts((prev) =>
                prev.map((d) =>
                  d.id === id
                    ? { ...d, status, progress: status === 'done' ? 100 : 70, updatedAt: new Date().toISOString() }
                    : d
                )
              );
              showNotice(status === 'done' ? 'Proyek selesai.' : 'Status dikembalikan ke diedit.');
            }}
          />
        </FeatureErrorBoundary>
      </div>

      <div className={view === 'profil' ? 'block' : 'hidden'}>
        <FeatureErrorBoundary label="Profil">
          <ProfilView
            active={view === 'profil'}
            profile={profile}
            tierState={tierState}
            appPrefs={appPrefs}
            premiumEnabled={premiumEnabled}
            manualOffline={manualOffline}
            isOnline={isOnline}
            hasApiKey={Boolean(savedApiKey)}
            savedApiKeyPreview={savedApiKey}
            draftCount={drafts.length}
            customTrackCount={customTracks.length}
            prayerRegion={prayerRegion}
            prayerAlarmEnabled={prayerAlarmEnabled}
            digitalAlarmEnabled={digitalAlarmEnabled}
            onChangeProfile={setProfile}
            onTogglePremium={(enabled) => {
              setPremiumEnabled(enabled);
              showNotice(
                enabled
                  ? 'Fitur Premium aktif (Rp0 Gratis Selamanya).'
                  : 'Tampilan kembali biasa (data & banner tetap aman).'
              );
            }}
            onToggleOfflineMode={(enabled) => {
              setManualOffline(enabled);
              showNotice(
                enabled
                  ? 'Mode Offline nyala. Fitur lokal tetap berjalan.'
                  : 'Mode Offline dimatikan. Kembali Online.'
              );
            }}
            onTogglePrayerAlarm={(enabled) => {
              setPrayerAlarmEnabled(enabled);
              showNotice(enabled ? 'Alarm Sholat Lockscreen aktif.' : 'Alarm Sholat dimatikan.');
            }}
            onToggleDigitalAlarm={(enabled) => {
              setDigitalAlarmEnabled(enabled);
              showNotice(
                enabled ? 'Alarm Jam Digital Lockscreen aktif.' : 'Alarm Jam Digital dimatikan.'
              );
            }}
            onOpenTool={handleOpenTool}
            onOpenVideoTemplate={(openHist = false) => {
              setVideoShowHistory(openHist);
              setView('video_template');
            }}
            onOpenPremiumModal={() => {
              setPremiumReasonFeature(null);
              setPremiumModalOpen(true);
            }}
            onOpenTokoModal={() => setTokoModalOpen(true)}
            onOpenSettingsModal={() => setSettingsModalOpen(true)}
            onOpenCetakUsaha={(tab = 'kalkulator') => setCetakUsahaTab(tab)}
            onOpenSuperTools={(tab = 'warnai') => setSuperToolsTab(tab)}
            onOpenMekatronikaLab={() => setMekaLabOpen(true)}
            onToggleFavoriteModule={handleToggleFavoriteModule}
            onOpenModule={handleOpenModule}
            onGoHome={() => setView('home')}
            onNotify={showNotice}
          />
        </FeatureErrorBoundary>
      </div>

      {/* Secondary Subviews (Template Gallery & Brand Settings) */}
      {view === 'templates' && (
        <FeatureErrorBoundary label="Katalog Template">
          <TemplateGallery
            brand={brand}
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            activeTemplateId={activeTemplate.id}
            initialCategory={galleryCategory}
            initialQuery={galleryQuery}
            favoriteTemplateIds={favoriteTemplateIds}
            onToggleFavoriteTemplate={toggleFavoriteTemplate}
            onSelectTemplate={handleOpenTemplateNew}
            onBackHome={() => setView('home')}
            onOpenProfile={() => setView('profil')}
          />
        </FeatureErrorBoundary>
      )}

      {view === 'brand' && (
        <div className="min-h-screen pb-36 px-4 pt-4">
          <button
            type="button"
            onClick={() => setView('editor')}
            className="mb-4 rounded-xl border border-[#23304D] bg-[#131B2E] px-4 py-2 text-xs font-bold text-[#FACC15] cursor-pointer"
          >
            &larr; Kembali ke Editor
          </button>
          <BrandSettings brand={brand} onChange={setBrand} onNotify={showNotice} />
        </div>
      )}

      {view === 'video_template' && (
        <FeatureErrorBoundary label="Video Template">
          <VideoTemplateView
            avatarDataUrl={profile.avatarDataUrl}
            manualOffline={manualOffline}
            isOnline={isOnline}
            handoff={videoHandoff}
            initialShowHistory={videoShowHistory}
            onConsumeHandoff={() => setVideoHandoff(null)}
            onBack={() => setView('profil')}
            onOpenProfile={() => setView('profil')}
            onOpenAlarm={() => handleOpenTool('alarm')}
            onNotify={showNotice}
          />
        </FeatureErrorBoundary>
      )}

      {/* Persistent Mini Music Player + Bottom Navigation Bar across ALL 5 tabs */}
      <PersistentBottomChrome
        activeView={view}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        isLiked={likedTrackIds.includes(currentTrack.id)}
        onSelectView={setView}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onPrev={handlePrevTrack}
        onNext={handleNextTrack}
        onToggleLike={() => handleToggleLikeTrack(currentTrack)}
        onOpenLyrics={() => {
          setExternalLyricsTrack(currentTrack);
          setView('musik');
        }}
      />

      {/* Modals */}
      <ApiKeyModal
        open={apiKeyModalOpen}
        onClose={() => setApiKeyModalOpen(false)}
        onKeyChanged={() => setSavedApiKey(loadSavedYoutubeApiKey())}
        onNotify={showNotice}
      />

      <ToolsModals
        activeTool={activeToolModal}
        initialQuoteTheme={quoteInitialTheme}
        manualOffline={manualOffline}
        isOnline={isOnline}
        savingsGoals={savingsGoals}
        notes={notes}
        prayerRegion={prayerRegion}
        prayerAlarmEnabled={prayerAlarmEnabled}
        digitalAlarmEnabled={digitalAlarmEnabled}
        digitalAlarms={digitalAlarms}
        onClose={() => setActiveToolModal(null)}
        onChangeSavings={setSavingsGoals}
        onChangeNotes={setNotes}
        onSelectPrayerRegion={setPrayerRegion}
        onTogglePrayerAlarm={setPrayerAlarmEnabled}
        onToggleDigitalAlarm={setDigitalAlarmEnabled}
        onChangeDigitalAlarms={setDigitalAlarms}
        onSendToVideoTemplate={(handoff) => {
          setVideoHandoff(handoff);
          setVideoShowHistory(false);
          setView('video_template');
        }}
        onNotify={showNotice}
      />

      <PresentModal
        open={presentOpen}
        pages={pages}
        initialIndex={safePageIndex}
        ratio={activeRatio}
        brand={brand}
        onClose={() => setPresentOpen(false)}
      />

      <LockscreenAlarmOverlay
        alert={activeAlarmAlert}
        onDismiss={() => setActiveAlarmAlert(null)}
      />

      <PremiumModal
        open={premiumModalOpen}
        reasonFeature={premiumReasonFeature}
        tierState={tierState}
        onClose={() => {
          setPremiumModalOpen(false);
          setPremiumReasonFeature(null);
        }}
        onUpdateTierState={setTierState}
        onNotify={showNotice}
      />

      <TokoPesananModal
        open={tokoModalOpen}
        onClose={() => setTokoModalOpen(false)}
        onNotify={showNotice}
      />

      <OnboardingModal
        open={onboardingOpen}
        prefs={appPrefs}
        onChangePrefs={setAppPrefs}
        onClose={() => setOnboardingOpen(false)}
      />

      <SettingsHelpModal
        open={settingsModalOpen}
        prefs={appPrefs}
        onChangePrefs={setAppPrefs}
        onReplayOnboarding={() => setOnboardingOpen(true)}
        onClose={() => setSettingsModalOpen(false)}
        onNotify={showNotice}
      />

      {activeModule && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[92] flex items-center justify-center bg-black/70 text-xs font-bold text-[#FACC15]">
              Memuat modul...
            </div>
          }
        >
          <LazyModuleWorkspaceModal
            mod={activeModule}
            tierState={tierState}
            prayerRegion={prayerRegion}
            animationsOff={appPrefs.animationsOff}
            onClose={() => setActiveModule(null)}
            onConsumeLimit={consumeLimit}
            onOpenToko={() => setTokoModalOpen(true)}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onOpenPremium={(reason) => {
              setPremiumReasonFeature(reason || null);
              setPremiumModalOpen(true);
            }}
            onNotify={showNotice}
          />
        </Suspense>
      )}

      {cetakUsahaTab && (
        <Suspense fallback={null}>
          <LazyCetakUsahaModal
            open={true}
            initialTab={cetakUsahaTab}
            onClose={() => setCetakUsahaTab(null)}
            onNotify={showNotice}
          />
        </Suspense>
      )}

      {superToolsTab && (
        <Suspense fallback={null}>
          <LazySuperToolsModal
            open={true}
            initialTab={superToolsTab}
            prefs={appPrefs}
            onChangePrefs={setAppPrefs}
            onClose={() => setSuperToolsTab(null)}
            onNotify={showNotice}
          />
        </Suspense>
      )}

      {mekaLabOpen && (
        <Suspense fallback={null}>
          <LazyMekatronikaLabModal
            open={true}
            onClose={() => setMekaLabOpen(false)}
            onNotify={showNotice}
          />
        </Suspense>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-32 left-1/2 z-[90] -translate-x-1/2 rounded-xl border border-[#FACC15]/50 bg-[#0D1526]/95 px-4 py-2 text-xs font-bold text-white shadow-2xl whitespace-nowrap max-w-[92vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
