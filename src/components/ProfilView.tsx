import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  BookOpenText,
  Calculator,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Crown,
  Edit3,
  Film,
  HardDrive,
  HelpCircle,
  History,
  ImagePlus,
  Info,
  KeyRound,
  MapPin,
  MoonStar,
  Palette,
  PiggyBank,
  Printer,
  Quote,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Store,
  Target,
  Trash2,
  Video,
  WifiOff,
} from 'lucide-react';
import { PrayerRegion, QuoteThemeId, ToolModalId, UserProfile } from '../types';
import { QUOTE_THEMES } from '../data/quoteThemes';
import { maskApiKey } from '../utils/appSettingsStorage';
import { calculatePrayerTimes } from '../utils/prayerTimes';
import { loadMediaBlob, saveMediaBlob, deleteMediaBlob } from '../utils/mediaStore';
import { compressImageFile } from '../utils/imageCompress';
import { AppPrefs, TierState, getDaysUntilExpiry } from '../utils/tierSystem';
import { ProfileModuleDef } from '../data/profileModules30';
import { AppHeaderBar, ProfileAvatarCircle } from './AppHeaderBar';
import { PWAInstallButton } from './PWAInstallButton';
import { ProfilModulesHub } from './ProfilModulesHub';

interface ProfilViewProps {
  active: boolean;
  profile: UserProfile;
  tierState: TierState;
  appPrefs: AppPrefs;
  premiumEnabled: boolean;
  manualOffline: boolean;
  isOnline: boolean;
  hasApiKey: boolean;
  savedApiKeyPreview: string;
  draftCount: number;
  customTrackCount: number;
  prayerRegion: PrayerRegion;
  prayerAlarmEnabled: boolean;
  digitalAlarmEnabled: boolean;
  onChangeProfile: (next: UserProfile) => void;
  onTogglePremium: (enabled: boolean) => void;
  onToggleOfflineMode: (enabled: boolean) => void;
  onTogglePrayerAlarm: (enabled: boolean) => void;
  onToggleDigitalAlarm: (enabled: boolean) => void;
  onOpenTool: (tool: ToolModalId, quoteTheme?: QuoteThemeId) => void;
  onOpenVideoTemplate: (openHistory?: boolean) => void;
  onOpenPremiumModal: () => void;
  onOpenTokoModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenCetakUsaha?: (tab?: 'kalkulator' | 'invoice' | 'stok' | 'lacak' | 'konten') => void;
  onOpenSuperTools?: (tab?: 'warnai' | 'qr' | 'stiker' | 'lockscreen' | 'bluetooth') => void;
  onOpenMekatronikaLab?: () => void;
  onToggleFavoriteModule: (id: string) => void;
  onOpenModule: (mod: ProfileModuleDef) => void;
  onGoHome: () => void;
  onNotify: (msg: string) => void;
}

type MenuPanelId = 'cetak' | 'penyimpanan' | 'bantuan' | 'tentang' | null;

export function ProfilView({
  active,
  profile,
  tierState,
  appPrefs,
  premiumEnabled,
  manualOffline,
  isOnline,
  hasApiKey,
  savedApiKeyPreview,
  draftCount,
  customTrackCount,
  prayerRegion,
  prayerAlarmEnabled,
  digitalAlarmEnabled,
  onChangeProfile,
  onTogglePremium,
  onToggleOfflineMode,
  onTogglePrayerAlarm,
  onToggleDigitalAlarm,
  onOpenTool,
  onOpenVideoTemplate,
  onOpenPremiumModal,
  onOpenTokoModal,
  onOpenSettingsModal,
  onOpenCetakUsaha,
  onOpenSuperTools,
  onOpenMekatronikaLab,
  onToggleFavoriteModule,
  onOpenModule,
  onGoHome,
  onNotify,
}: ProfilViewProps) {
  const [bannerVideoObjUrl, setBannerVideoObjUrl] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [openMenu, setOpenMenu] = useState<MenuPanelId>(null);
  const [printPaper, setPrintPaper] = useState<'A4' | 'F4' | 'A3'>('A4');
  const [nowTick, setNowTick] = useState(() => new Date());

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bannerPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerVideoInputRef = useRef<HTMLInputElement | null>(null);

  // Live digital clock for inline Alarm Jam Digital card
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNowTick(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  const prayerTimes = useMemo(
    () => calculatePrayerTimes(prayerRegion, nowTick),
    [prayerRegion, nowTick]
  );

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

  // Auto-pause banner video when Profil tab is NOT active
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

  const handleSaveProfileEdit = () => {
    onChangeProfile({
      ...profile,
      name: draftName.trim() || 'CetakKilat',
      email: draftEmail.trim() || 'owner@cetakkilat.netlify.app',
    });
    setEditingProfile(false);
    onNotify('Profil berhasil disimpan.');
  };

  const activeVideoSrc =
    profile.bannerMode === 'video' ? bannerVideoObjUrl || profile.bannerVideoUrl : null;

  const toolsGrid: {
    id: ToolModalId;
    label: string;
    icon: typeof PiggyBank;
    bg: string;
    color: string;
  }[] = [
    { id: 'tabungan', label: 'Tabungan', icon: PiggyBank, bg: 'bg-pink-500/15', color: 'text-pink-400' },
    { id: 'tabungan', label: 'Target', icon: Target, bg: 'bg-amber-500/15', color: 'text-amber-400' },
    { id: 'catatan', label: 'Catatan', icon: BookOpenText, bg: 'bg-cyan-500/15', color: 'text-cyan-400' },
    { id: 'sholat', label: 'Jadwal Sholat', icon: MoonStar, bg: 'bg-emerald-500/15', color: 'text-emerald-400' },
    { id: 'alarm', label: 'Alarm', icon: AlarmClock, bg: 'bg-rose-500/15', color: 'text-rose-400' },
    { id: 'quotes', label: 'Poster Quotes', icon: Quote, bg: 'bg-yellow-500/15', color: 'text-yellow-400' },
    { id: 'fotocopy', label: 'Fotocopy', icon: Printer, bg: 'bg-sky-500/15', color: 'text-sky-400' },
    { id: 'pasfoto', label: 'Print', icon: Settings, bg: 'bg-violet-500/15', color: 'text-violet-400' },
  ];

  const menuRows: {
    id: Exclude<MenuPanelId, null>;
    label: string;
    sub: string;
    icon: typeof Printer;
    color: string;
  }[] = [
    { id: 'cetak', label: 'Pengaturan Cetak', sub: `Default kertas ${printPaper} · HD 2×`, icon: Printer, color: 'text-[#22D3EE]' },
    { id: 'penyimpanan', label: 'Penyimpanan', sub: `${draftCount} proyek · ${customTrackCount} lagu lokal`, icon: HardDrive, color: 'text-[#FACC15]' },
    { id: 'bantuan', label: 'Bantuan', sub: 'Panduan cepat pemakaian', icon: HelpCircle, color: 'text-emerald-400' },
    { id: 'tentang', label: 'Tentang', sub: 'CetakKilat · Desain Cepat, Hasil Kilat!', icon: Info, color: 'text-sky-400' },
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
        {/* Banner Belakang Profil (Dubai Night Skyline matching Ref 5 OR Video MP4) */}
        <section className="overflow-hidden rounded-2xl border border-[#23304D] bg-[#131B2E]">
          <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-[#0A1324]">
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
                alt="Banner skyline Dubai"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_25%_30%,rgba(250,204,21,0.16),transparent_48%),radial-gradient(circle_at_80%_70%,rgba(34,211,238,0.16),transparent_48%)]">
                <span className="font-display text-2xl font-extrabold tracking-tight text-white/20">
                  CetakKilat
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131B2E] via-transparent to-black/30" />
            {activeVideoSrc && (
              <span className="absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-extrabold text-[#22D3EE] backdrop-blur-sm">
                VIDEO MP4
              </span>
            )}
          </div>

          {/* Banner Controls Strip matching Ref 5 */}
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
            <button
              type="button"
              onClick={() => onOpenTool('alarm')}
              className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#182238] px-2.5 py-1.5 text-[11px] font-bold text-[#FACC15] hover:bg-slate-700 cursor-pointer"
            >
              <AlarmClock className="h-3.5 w-3.5" />
              Alarm
            </button>
          </div>

          {/* Identity Row matching Ref 5: Gray Avatar + Yellow Ring, CetakKilat, OWNER, Premium, Email, Edit Profil */}
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                      <>
                        <span className="ck-gold-badge inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow">
                          <Crown className="h-3 w-3" />
                          OWNER
                        </span>
                        <span className="text-[11px] font-bold text-yellow-300">Premium</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 mt-0.5 font-semibold">
                    Cetak Cepat, Hasil Kilat
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Desain • Cetak • Musik • Video
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Bergabung 12 Jan 2024
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] px-3 py-2 text-xs font-bold text-[#FACC15] hover:border-[#FACC15] cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Ganti Foto Profil
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(profile.name);
                    setDraftEmail(profile.email);
                    setEditingProfile((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] px-3 py-2 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profil
                </button>
              </div>
            </div>

            {editingProfile && (
              <div className="rounded-xl border border-[#2A395B] bg-[#0B1120] p-3 space-y-2.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Nama profil..."
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs font-bold text-white"
                />
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  placeholder="Email..."
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="rounded-lg border border-[#23304D] px-3 py-1.5 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProfileEdit}
                    className="ck-yellow-cta rounded-lg px-4 py-1.5 text-xs font-extrabold cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Gold Fitur Premium Card matching Ref 5 + 3-Tier Status */}
        <section className="ck-gold-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE047] to-[#B45309] text-[#1A1202] shadow-md">
              <Crown className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-yellow-300">
                  Fitur Premium
                </p>
                <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#FACC15]">
                  {tierState.tier === 'owner'
                    ? 'OWNER'
                    : tierState.tier === 'premium'
                      ? 'PREMIUM'
                      : 'GRATIS'}
                </span>
                {tierState.tier === 'premium' && getDaysUntilExpiry(tierState.expiresAt) !== null && (
                  <span className="text-[10px] font-bold text-amber-200">
                    ({getDaysUntilExpiry(tierState.expiresAt)} hari lagi)
                  </span>
                )}
              </div>
              <p className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                {tierState.tier === 'owner'
                  ? 'Rp0 Gratis Selamanya Karena Saya Penciptanya'
                  : tierState.tier === 'premium'
                    ? 'Semua Fitur Unlimited Tanpa Watermark'
                    : 'Mode Gratis Terbuka (Limit Harian Reset 00.00)'}
              </p>
              <p className="text-[11px] text-yellow-100/80 mt-0.5">
                Paket 7 Hari / 30 Hari / 1 Tahun / Selamanya · QRIS · Coba Gratis 1 Hari.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPremiumModal}
              className="rounded-xl bg-[#FACC15] px-3.5 py-2 text-xs font-extrabold text-[#1A1202] cursor-pointer"
            >
              {tierState.tier === 'owner' ? 'Atur Owner' : tierState.tier === 'premium' ? 'Cek Paket' : 'Upgrade'}
            </button>
            <button
              type="button"
              onClick={() => onTogglePremium(!premiumEnabled)}
              className={`rounded-xl px-3 py-2 text-[11px] font-extrabold uppercase transition-colors cursor-pointer ${
                premiumEnabled
                  ? 'border border-yellow-400/60 bg-black/30 text-yellow-200'
                  : 'border border-yellow-500/40 bg-black/40 text-yellow-100/70'
              }`}
            >
              {premiumEnabled ? 'Aktif' : 'Off'}
            </button>
          </div>
        </section>

        {/* Big-Button Shortcuts: Toko & Pesanan (Tanpa Printer) + Pengaturan & Tutorial */}
        <section className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenTokoModal}
            className="ck-card flex items-center gap-2.5 rounded-2xl p-3 text-left hover:border-emerald-400/70 cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Store className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">Toko &amp; Pesanan</p>
              <p className="truncate text-[10px] text-slate-400">Tanpa printer · WA Mitra</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenSettingsModal}
            className="ck-card flex items-center gap-2.5 rounded-2xl p-3 text-left hover:border-[#22D3EE]/70 cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/20 text-[#22D3EE]">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">Pengaturan &amp; Bantuan</p>
              <p className="truncate text-[10px] text-slate-400">Tema · Huruf · PIN · FAQ</p>
            </div>
          </button>
        </section>

        {/* Quick-Launch Super Studios: Kalkulator/Invoice, Warnai/QR, Lab Mekatronika, Lockscreen/BT */}
        <section className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onOpenCetakUsaha?.('kalkulator')}
            className="ck-card flex flex-col items-center gap-1 rounded-2xl p-2.5 text-center hover:border-[#FACC15]/70 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15]/20 text-[#FACC15]">
              <Calculator className="h-4.5 w-4.5" />
            </span>
            <span className="text-[10px] font-extrabold text-white leading-tight">Kalkulator &amp; Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSuperTools?.('warnai')}
            className="ck-card flex flex-col items-center gap-1 rounded-2xl p-2.5 text-center hover:border-pink-400/70 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/20 text-pink-300">
              <Palette className="h-4.5 w-4.5" />
            </span>
            <span className="text-[10px] font-extrabold text-white leading-tight">Warnai &amp; QR</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenMekatronikaLab?.()}
            className="ck-card flex flex-col items-center gap-1 rounded-2xl p-2.5 text-center hover:border-cyan-400/70 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
              <Cpu className="h-4.5 w-4.5" />
            </span>
            <span className="text-[10px] font-extrabold text-white leading-tight">Lab Mekatronika</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSuperTools?.('lockscreen')}
            className="ck-card flex flex-col items-center gap-1 rounded-2xl p-2.5 text-center hover:border-emerald-400/70 cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Smartphone className="h-4.5 w-4.5" />
            </span>
            <span className="text-[10px] font-extrabold text-white leading-tight">Lockscreen &amp; BT</span>
          </button>
        </section>

        {/* Mode Offline Toggle */}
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
                  : 'Sudah tersimpan permanen'}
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

        {/* Pengaturan API Key YouTube */}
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
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[10px] text-slate-400">
              {hasApiKey ? `Key ${maskApiKey(savedApiKeyPreview)}` : 'Key ••••'}
            </span>
            <span className="text-[11px] font-bold text-[#22D3EE]">Lihat Semua</span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </div>
        </button>

        {/* Install PWA / Guide to APK */}
        <PWAInstallButton />

        {/* Tools Saya 4×2 Grid matching Ref 5 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Tools Saya
            </h2>
            <span className="text-xs font-semibold text-[#22D3EE]">Semua Terbuka</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {toolsGrid.map((tool, i) => {
              const Icon = tool.icon;
              return (
                <button
                  key={`${tool.label}-${i}`}
                  type="button"
                  onClick={() => onOpenTool(tool.id)}
                  className="ck-card flex flex-col items-center justify-center gap-1.5 rounded-2xl p-2.5 text-center transition-colors hover:border-[#FACC15]/70 cursor-pointer"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${tool.bg} ${tool.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-bold text-slate-100 leading-tight">
                    {tool.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Big Yellow Video Template Card + Square Riwayat Box matching Ref 5 (new attachment) */}
          <div className="grid grid-cols-4 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onOpenVideoTemplate(false)}
              className="ck-yellow-cta col-span-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#080D18] text-[#FACC15]">
                  <Film className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm sm:text-base font-extrabold text-[#080D18] leading-tight">
                    Video Template
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[#080D18]/80 mt-0.5">
                    Buat video otomatis dari template
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#080D18]" />
            </button>

            <button
              type="button"
              onClick={() => onOpenVideoTemplate(true)}
              className="ck-card flex flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center hover:border-[#22D3EE] transition-colors cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#22D3EE] text-white">
                <History className="h-4.5 w-4.5" />
              </span>
              <span className="text-[11px] font-extrabold text-white">Riwayat</span>
            </button>
          </div>
        </section>

        {/* 30 Fitur Super-App Hub (Compact, Non-Scrolling, Colored Groups) */}
        <ProfilModulesHub
          favoriteIds={appPrefs.favoriteModuleIds}
          recentIds={appPrefs.recentModuleIds}
          onToggleFavorite={onToggleFavoriteModule}
          onOpenModule={onOpenModule}
        />

        {/* Inline Clean Cards: Alarm Jam Digital, Bikin Poster Kata-Kata, Jadwal Sholat */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Card 1: Alarm Jam Digital */}
          <div className="ck-card flex flex-col justify-between gap-3 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                <AlarmClock className="h-4 w-4 text-rose-400" />
                Alarm Jam Digital
              </span>
              <button
                type="button"
                onClick={() => onToggleDigitalAlarm(!digitalAlarmEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                  digitalAlarmEnabled ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {digitalAlarmEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <p className="font-mono text-2xl font-extrabold tracking-wider text-[#FACC15] tabular-nums">
              {nowTick.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
            <button
              type="button"
              onClick={() => onOpenTool('alarm')}
              className="w-full rounded-xl border border-[#2A395B] bg-[#0B1120] py-1.5 text-xs font-bold text-white hover:border-[#FACC15] cursor-pointer"
            >
              Atur Alarm
            </button>
          </div>

          {/* Card 2: Bikin Poster Kata-Kata */}
          <div className="ck-card flex flex-col justify-between gap-3 rounded-2xl p-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
              <Quote className="h-4 w-4 text-[#FACC15]" />
              Bikin Poster Kata-Kata
            </span>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Pilih 10 tema foto unik &amp; buat poster quotes HD siap cetak atau bagikan.
            </p>
            <button
              type="button"
              onClick={() => onOpenTool('quotes', 'buku')}
              className="ck-yellow-cta w-full rounded-xl py-1.5 text-xs font-extrabold cursor-pointer"
            >
              Buat Poster Quotes
            </button>
          </div>

          {/* Card 3: Jadwal Sholat */}
          <div className="ck-card flex flex-col justify-between gap-3 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                <MoonStar className="h-4 w-4 text-emerald-400" />
                Jadwal Sholat
              </span>
              <button
                type="button"
                onClick={() => onTogglePrayerAlarm(!prayerAlarmEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                  prayerAlarmEnabled ? 'bg-emerald-400 text-[#052E16]' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {prayerAlarmEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
              {[
                ['Subuh', prayerTimes.subuh],
                ['Dzuhur', prayerTimes.dzuhur],
                ['Ashar', prayerTimes.ashar],
                ['Maghrib', prayerTimes.maghrib],
                ['Isya', prayerTimes.isya],
              ].map(([label, time]) => (
                <div key={label} className="rounded-lg bg-[#0B1120] py-1">
                  <p className="text-slate-400 text-[9px]">{label}</p>
                  <p className="font-bold text-white tabular-nums">{time}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenTool('sholat')}
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-[#2A395B] bg-[#0B1120] py-1.5 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              {prayerRegion.name}
            </button>
          </div>
        </section>

        {/* Settings Menu: Pengaturan Cetak, Penyimpanan, Bantuan, Tentang */}
        <section className="ck-card divide-y divide-[#23304D] overflow-hidden rounded-2xl">
          {menuRows.map((row) => {
            const Icon = row.icon;
            const expanded = openMenu === row.id;
            return (
              <div key={row.id}>
                <button
                  type="button"
                  onClick={() => setOpenMenu(expanded ? null : row.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#182238]/60 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1120] ${row.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white">{row.label}</p>
                      <p className="text-[11px] text-slate-400 truncate">{row.sub}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expanded && (
                  <div className="bg-[#0B1120]/80 px-4 py-3 text-xs text-slate-300 space-y-2">
                    {row.id === 'cetak' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-400">Ukuran kertas default:</span>
                        {(['A4', 'F4', 'A3'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              setPrintPaper(sz);
                              onNotify(`Kertas default diset ke ${sz}.`);
                            }}
                            className={`rounded-lg px-3 py-1 text-xs font-extrabold cursor-pointer ${
                              printPaper === sz
                                ? 'bg-[#FACC15] text-[#080D18]'
                                : 'border border-[#23304D] bg-[#131B2E] text-white'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    )}
                    {row.id === 'penyimpanan' && (
                      <p>
                        Semua proyek ({draftCount}), foto profil, banner MP4, API Key YouTube, dan
                        lagu lokal ({customTrackCount}) tersimpan aman di perangkat ini tanpa server.
                      </p>
                    )}
                    {row.id === 'bantuan' && (
                      <p>
                        Gunakan Beranda untuk memilih template, Musik untuk memutar lagu sambil
                        mengedit, Editor untuk desain &amp; Download HD, dan Proyek untuk melanjutkan
                        desain terakhir.
                      </p>
                    )}
                    {row.id === 'tentang' && (
                      <p>
                        CetakKilat · Studio desain poster, undangan, menu, CV, fotocopy, pas foto,
                        quotes, dan musik latar dalam satu aplikasi ringan.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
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
