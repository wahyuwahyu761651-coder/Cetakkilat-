import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  AlarmClock,
  BookOpenText,
  Camera,
  CheckCircle2,
  ChevronRight,
  Crown,
  ImagePlus,
  KeyRound,
  MapPin,
  MoonStar,
  PiggyBank,
  Printer,
  Quote,
  Trash2,
  UserSquare2,
  Video,
  WifiOff,
} from 'lucide-react';
import { PrayerRegion, QuoteThemeId, ToolModalId, UserProfile } from '../types';
import { QUOTE_THEMES } from '../data/quoteThemes';
import { maskApiKey } from '../utils/appSettingsStorage';
import { loadMediaBlob, saveMediaBlob, deleteMediaBlob } from '../utils/mediaStore';
import { compressImageFile } from '../utils/imageCompress';
import { AppHeaderBar, ProfileAvatarCircle } from './AppHeaderBar';

interface ProfilViewProps {
  active: boolean;
  profile: UserProfile;
  premiumEnabled: boolean;
  manualOffline: boolean;
  isOnline: boolean;
  hasApiKey: boolean;
  savedApiKeyPreview: string;
  prayerRegion: PrayerRegion;
  prayerAlarmEnabled: boolean;
  digitalAlarmEnabled: boolean;
  onChangeProfile: (next: UserProfile) => void;
  onTogglePremium: (enabled: boolean) => void;
  onToggleOfflineMode: (enabled: boolean) => void;
  onTogglePrayerAlarm: (enabled: boolean) => void;
  onToggleDigitalAlarm: (enabled: boolean) => void;
  onOpenTool: (tool: ToolModalId, quoteTheme?: QuoteThemeId) => void;
  onGoHome: () => void;
  onNotify: (msg: string) => void;
}

export function ProfilView({
  active,
  profile,
  premiumEnabled,
  manualOffline,
  isOnline,
  hasApiKey,
  savedApiKeyPreview,
  prayerRegion,
  prayerAlarmEnabled,
  digitalAlarmEnabled,
  onChangeProfile,
  onTogglePremium,
  onToggleOfflineMode,
  onTogglePrayerAlarm,
  onToggleDigitalAlarm,
  onOpenTool,
  onGoHome,
  onNotify,
}: ProfilViewProps) {
  const [bannerVideoObjUrl, setBannerVideoObjUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bannerPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerVideoInputRef = useRef<HTMLInputElement | null>(null);

  // Load saved MP4 blob from IndexedDB
  useEffect(() => {
    let localUrl: string | null = null;
    if (profile.bannerMode === 'video' && profile.bannerVideoLocalKey) {
      void loadMediaBlob(profile.bannerVideoLocalKey).then((blob) => {
        if (!blob) return;
        localUrl = URL.createObjectURL(blob);
        setBannerVideoObjUrl(localUrl);
      });
    } else {
      setBannerVideoObjUrl(null);
    }
    return () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [profile.bannerMode, profile.bannerVideoLocalKey]);

  // Auto-pause banner video when Profil tab is NOT active to save mobile battery & CPU
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (active) {
      void vid.play().catch(() => undefined);
    } else {
      vid.pause();
    }
  }, [active, bannerVideoObjUrl]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 512, quality: 0.85 });
      onChangeProfile({ ...profile, avatarDataUrl: compressed });
      onNotify('Foto profil berhasil diperbarui & disinkronkan ke Beranda.');
    } catch {
      onNotify('Gagal memproses foto profil.');
    }
    e.target.value = '';
  };

  const handleBannerPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 1280, quality: 0.82 });
      onChangeProfile({
        ...profile,
        bannerMode: 'photo',
        bannerPhotoUrl: compressed,
      });
      onNotify('Banner foto berhasil dipasang.');
    } catch {
      onNotify('Gagal memasang banner foto.');
    }
    e.target.value = '';
  };

  const handleBannerVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 35 * 1024 * 1024) {
      onNotify('Ukuran video banner MP4 maksimal 35 MB.');
      e.target.value = '';
      return;
    }
    const key = `banner-video-${Date.now()}`;
    const ok = await saveMediaBlob(key, file);
    if (!ok) {
      onNotify('Gagal menyimpan video banner di browser ini.');
      e.target.value = '';
      return;
    }
    if (profile.bannerVideoLocalKey) {
      void deleteMediaBlob(profile.bannerVideoLocalKey);
    }
    onChangeProfile({
      ...profile,
      bannerMode: 'video',
      bannerVideoLocalKey: key,
      bannerVideoUrl: null,
      bannerMuted: true,
    });
    onNotify('Banner video MP4 aktif sebagai live wallpaper (mute & loop).');
    e.target.value = '';
  };

  const handleRemoveBanner = () => {
    if (profile.bannerVideoLocalKey) {
      void deleteMediaBlob(profile.bannerVideoLocalKey);
    }
    onChangeProfile({
      ...profile,
      bannerMode: 'photo',
      bannerPhotoUrl: null,
      bannerVideoUrl: null,
      bannerVideoLocalKey: null,
    });
    onNotify('Banner profil dihapus.');
  };

  const activeVideoSrc =
    profile.bannerMode === 'video' ? bannerVideoObjUrl || profile.bannerVideoUrl : null;

  const toolsList: {
    id: ToolModalId;
    label: string;
    sub: string;
    icon: typeof PiggyBank;
    bg: string;
    color: string;
  }[] = [
    {
      id: 'tabungan',
      label: 'Tabungan Target',
      sub: 'Celengan & target',
      icon: PiggyBank,
      bg: 'bg-pink-500/15',
      color: 'text-pink-400',
    },
    {
      id: 'catatan',
      label: 'Catatan',
      sub: 'Buku catatan',
      icon: BookOpenText,
      bg: 'bg-cyan-500/15',
      color: 'text-cyan-400',
    },
    {
      id: 'sholat',
      label: 'Jadwal Sholat',
      sub: 'WIB & wilayah',
      icon: MoonStar,
      bg: 'bg-emerald-500/15',
      color: 'text-emerald-400',
    },
    {
      id: 'alarm',
      label: 'Alarm Jam Digital',
      sub: 'Lockscreen',
      icon: AlarmClock,
      bg: 'bg-rose-500/15',
      color: 'text-rose-400',
    },
    {
      id: 'quotes',
      label: 'Poster Quotes',
      sub: '10 tema foto',
      icon: Quote,
      bg: 'bg-yellow-500/15',
      color: 'text-yellow-400',
    },
    {
      id: 'fotocopy',
      label: 'Fotocopy & Print',
      sub: 'Cetak foto/file',
      icon: Printer,
      bg: 'bg-sky-500/15',
      color: 'text-sky-400',
    },
    {
      id: 'pasfoto',
      label: 'Pas Foto',
      sub: '2×3, 3×4, 4×6',
      icon: UserSquare2,
      bg: 'bg-violet-500/15',
      color: 'text-violet-400',
    },
  ];

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={profile.avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle="Cepat · Kualitas · Kilat"
        onGoHome={onGoHome}
        onOpenProfile={() => undefined}
        onOpenAlarm={() => onOpenTool('alarm')}
      />

      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleAvatarUpload(e)}
        className="hidden"
      />
      <input
        ref={bannerPhotoInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={(e) => void handleBannerPhotoUpload(e)}
        className="hidden"
      />
      <input
        ref={bannerVideoInputRef}
        type="file"
        accept="video/mp4,video/*"
        onChange={(e) => void handleBannerVideoUpload(e)}
        className="hidden"
      />

      <main className="mx-auto max-w-4xl space-y-4 px-4 pt-3 sm:px-6">
        {/* Banner Belakang Profil (Foto atau Live Wallpaper Video MP4) */}
        <section className="overflow-hidden rounded-2xl border border-[#23304D] bg-[#131B2E]">
          <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-gradient-to-br from-[#0F2038] via-[#131B2E] to-[#1E293B]">
            {activeVideoSrc ? (
              <video
                ref={videoRef}
                key={activeVideoSrc}
                src={activeVideoSrc}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : profile.bannerPhotoUrl ? (
              <img
                src={profile.bannerPhotoUrl}
                alt="Banner profil"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_25%_30%,rgba(250,204,21,0.16),transparent_48%),radial-gradient(circle_at_80%_70%,rgba(34,211,238,0.16),transparent_48%)]">
                <span className="font-display text-2xl font-extrabold tracking-tight text-white/15">
                  CetakKilat
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131B2E] via-transparent to-black/25" />
          </div>

          {/* Banner Controls Strip */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#23304D] bg-[#0D1526] px-3 py-2">
            <button
              type="button"
              onClick={() => bannerPhotoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#182238] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-700 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#22D3EE]" />
              Ganti Banner Foto
            </button>
            <button
              type="button"
              onClick={() => bannerVideoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#182238] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-700 cursor-pointer"
            >
              <Video className="h-3.5 w-3.5 text-[#FACC15]" />
              Ganti Banner Video MP4
            </button>
            {(profile.bannerPhotoUrl || activeVideoSrc) && (
              <button
                type="button"
                onClick={handleRemoveBanner}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Banner
              </button>
            )}
          </div>

          {/* Identity Row: Default Avatar Gray + Yellow Ring, Name "CetakKilat", Gold OWNER Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <ProfileAvatarCircle
                avatarDataUrl={profile.avatarDataUrl}
                name={profile.name}
                size="lg"
                onClick={() => avatarInputRef.current?.click()}
                ariaLabel="Ganti foto profil"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-lg font-extrabold text-white">
                    {profile.name || 'CetakKilat'}
                  </h1>
                  {premiumEnabled && (
                    <span className="ck-gold-badge inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow">
                      <Crown className="h-3 w-3" />
                      OWNER
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Desain Cepat, Hasil Kilat!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] px-3 py-2 text-xs font-bold text-[#FACC15] hover:border-[#FACC15] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              Ganti Foto Profil
            </button>
          </div>
        </section>

        {/* Gold Fitur Premium Card (Rp0 Gratis Selamanya — NO locks, NO login, NO paywall!) */}
        <section className="ck-gold-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE047] to-[#B45309] text-[#1A1202] shadow-md">
              <Crown className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-yellow-300">
                Fitur Premium
              </p>
              <p className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                Rp0 Gratis Selamanya Karena Saya Penciptanya
              </p>
              <p className="text-[11px] text-yellow-100/80 mt-0.5">
                Semua template, export HD tanpa watermark, banner MP4, dan 10 tema quotes terbuka bebas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onTogglePremium(!premiumEnabled)}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
              premiumEnabled
                ? 'bg-[#FACC15] text-[#1A1202]'
                : 'border border-yellow-500/50 bg-black/40 text-yellow-200'
            }`}
          >
            {premiumEnabled ? 'Aktif' : 'Nonaktif'}
          </button>
        </section>

        {/* Mode Offline Toggle (Default: Mati = Online) */}
        <section className="ck-card flex items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                manualOffline
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-[#22D3EE]/15 text-[#22D3EE]'
              }`}
            >
              <WifiOff className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-white">Mode Offline</p>
              <p className="text-[11px] text-slate-400">
                {manualOffline
                  ? 'Nyala · Pencarian YouTube & wilayah online dimatikan'
                  : !isOnline
                    ? 'Tidak Ada Internet · Mode Offline tetap Mati'
                    : 'Mati · Semua fitur online aktif otomatis'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onToggleOfflineMode(!manualOffline)}
            aria-pressed={manualOffline}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors cursor-pointer ${
              manualOffline ? 'bg-amber-400' : 'bg-slate-700'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                manualOffline ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </section>

        {/* Pengaturan API Key YouTube Card */}
        <button
          type="button"
          onClick={() => onOpenTool('apikey')}
          className="ck-card flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left hover:border-[#FACC15]/70 cursor-pointer"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <KeyRound className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-white">
                Pengaturan API Key YouTube
              </p>
              {hasApiKey ? (
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 mt-0.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  API Key sudah tersimpan permanen
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-0.5">
                  Ketuk untuk memasukkan API Key YouTube Data API v3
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

        {/* Tools Saya (5 Main Tools + Fotocopy, Print, Pas Foto) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Tools Saya
            </h2>
            <span className="text-xs font-semibold text-[#22D3EE]">Semua Terbuka</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {toolsList.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onOpenTool(tool.id)}
                  className="ck-card flex flex-col items-start gap-2 rounded-2xl p-3 text-left transition-colors hover:border-[#FACC15]/70 cursor-pointer"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${tool.bg} ${tool.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white leading-tight">
                      {tool.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{tool.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pengaturan Alarm Sholat & Jam Digital Lockscreen */}
        <section className="ck-card space-y-3 rounded-2xl p-4">
          <h2 className="font-display text-sm font-extrabold text-white">
            Pengaturan Alarm &amp; Wilayah Sholat
          </h2>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-200">
              Aktifkan Alarm Sholat Lockscreen
            </span>
            <button
              type="button"
              onClick={() => onTogglePrayerAlarm(!prayerAlarmEnabled)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                prayerAlarmEnabled ? 'bg-[#FACC15]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  prayerAlarmEnabled ? 'left-5.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-200">
              Aktifkan Alarm Jam Digital Lockscreen
            </span>
            <button
              type="button"
              onClick={() => onToggleDigitalAlarm(!digitalAlarmEnabled)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                digitalAlarmEnabled ? 'bg-[#FACC15]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  digitalAlarmEnabled ? 'left-5.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenTool('sholat')}
            className="flex w-full items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2.5 text-left hover:border-[#22D3EE] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
              <MapPin className="h-4 w-4 text-emerald-400" />
              Pilih Wilayah Sholat: <strong className="text-white">{prayerRegion.name}</strong>
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        </section>

        {/* Template Poster Quotes 10 Tema Strip matching Ref 5 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Template Poster Quotes
            </h2>
            <button
              type="button"
              onClick={() => onOpenTool('quotes', 'buku')}
              className="text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              10 Tema &gt;
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {QUOTE_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => onOpenTool('quotes', theme.id)}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#23304D] text-left hover:border-[#FACC15] cursor-pointer"
                style={{ background: theme.gradientCss }}
              >
                {theme.bgPhoto && (
                  <img
                    src={theme.bgPhoto}
                    alt={theme.label}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: theme.overlayCss }}
                />
                <span className="absolute inset-x-2 bottom-2 text-[11px] font-extrabold text-white leading-tight">
                  {theme.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
