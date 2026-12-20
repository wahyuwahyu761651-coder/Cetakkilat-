import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Film,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Layers,
  Mail,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  School,
  Sliders,
  Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GENERATED_PHOTOS, POSTER_TEMPLATES } from '../data/presets';
import { SavedDraft, UserProfile } from '../types';
import { deleteMediaBlob, loadMediaBlob, saveMediaBlob } from '../utils/mediaStore';
import { DEFAULT_USER_PROFILE } from '../utils/profileStorage';

interface ProfileViewProps {
  profile: UserProfile;
  drafts: SavedDraft[];
  uploadedPhotoCount: number;
  onChangeProfile: (next: UserProfile) => void;
  onOpenDraft: (draft: SavedDraft) => void;
  onNotify: (msg: string) => void;
}

type ProfileMenuTab = 'bio' | 'banner' | 'karya' | 'pengaturan';

const BANNER_PRESETS = [
  { label: 'Arsitektur Tropis', src: GENERATED_PHOTOS.architecture },
  { label: 'Skyline Bisnis', src: GENERATED_PHOTOS.luxurySkyline },
  { label: 'Puncak Gunung', src: GENERATED_PHOTOS.mountainSunrise },
  { label: 'Pantai & Karang', src: GENERATED_PHOTOS.beachCoral },
  { label: 'Galaksi & Planet', src: GENERATED_PHOTOS.space },
  { label: 'Hutan Tropis', src: GENERATED_PHOTOS.forest },
  { label: 'Interior Minimalis', src: GENERATED_PHOTOS.interiorRoom },
  { label: 'Studio Lukis', src: GENERATED_PHOTOS.art },
];

const AVATAR_PRESETS = [
  { label: 'Tari Tradisional', src: GENERATED_PHOTOS.culturalDance },
  { label: 'Studio Lukis', src: GENERATED_PHOTOS.art },
  { label: 'Lab Robotik', src: GENERATED_PHOTOS.roboticsLab },
  { label: 'Kopi & Pastry', src: GENERATED_PHOTOS.coffee },
  { label: 'Lari Maraton', src: GENERATED_PHOTOS.marathonRunner },
  { label: 'Buket Bunga', src: GENERATED_PHOTOS.floristBouquet },
];

export function ProfileView({
  profile,
  drafts,
  uploadedPhotoCount,
  onChangeProfile,
  onOpenDraft,
  onNotify,
}: ProfileViewProps) {
  const [tab, setTab] = useState<ProfileMenuTab>('bio');
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoUrlInput, setVideoUrlInput] = useState(profile.bannerVideoUrl || '');
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let activeUrl: string | null = null;
    if (profile.bannerMode === 'video' && profile.bannerVideoLocalKey) {
      void loadMediaBlob(profile.bannerVideoLocalKey).then((blob) => {
        if (!blob) return;
        activeUrl = URL.createObjectURL(blob);
        setVideoObjectUrl(activeUrl);
      });
    } else {
      setVideoObjectUrl(null);
    }
    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [profile.bannerMode, profile.bannerVideoLocalKey]);

  const activeVideoSrc =
    profile.bannerMode === 'video' ? videoObjectUrl || profile.bannerVideoUrl : null;

  const totalPages = drafts.reduce((acc, d) => acc + (d.pages?.length ?? 1), 0);
  const doneCount = drafts.filter((d) => d.status === 'done').length;

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onNotify('Ukuran foto profil maksimal 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChangeProfile({ ...profile, avatarDataUrl: String(reader.result) });
      onNotify('Foto profil berhasil diperbarui.');
    };
    reader.readAsDataURL(file);
  };

  const handleBannerPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Ukuran foto banner maksimal 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChangeProfile({
        ...profile,
        bannerMode: 'photo',
        bannerPhotoUrl: String(reader.result),
      });
      onNotify('Banner foto berhasil dipasang.');
    };
    reader.readAsDataURL(file);
  };

  const handleBannerVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      onNotify('Ukuran video banner maksimal 40 MB.');
      return;
    }
    const key = `banner-video-${Date.now()}`;
    const ok = await saveMediaBlob(key, file);
    if (!ok) {
      onNotify('Browser tidak bisa menyimpan video lokal. Coba pakai URL video MP4.');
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
    });
    onNotify('Video banner berhasil disimpan & dipasang.');
  };

  const toggleVideoPlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  };

  const initials = (profile.name || 'KS')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8 pb-32 space-y-6">
      {/* Complete Profile Card with Live Photo / Video Banner */}
      <section className="glass-panel overflow-hidden rounded-3xl">
        {/* Banner Stage */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-slate-900">
          {activeVideoSrc ? (
            <video
              ref={videoRef}
              key={activeVideoSrc}
              src={activeVideoSrc}
              autoPlay
              loop
              muted={profile.bannerMuted}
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
            <div className="h-full w-full bg-gradient-to-br from-teal-700 via-sky-700 to-slate-900" />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
            style={{ opacity: Math.min(0.95, Math.max(0.25, profile.bannerDim + 0.25)) }}
          />

          {/* Top-right Banner Controls */}
          <div className="absolute right-4 top-4 flex items-center gap-2">
            {activeVideoSrc && (
              <>
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  aria-label={videoPlaying ? 'Jeda video' : 'Putar video'}
                  className="glass-dark inline-flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-slate-900 cursor-pointer"
                >
                  {videoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeProfile({ ...profile, bannerMuted: !profile.bannerMuted })}
                  aria-label={profile.bannerMuted ? 'Nyalakan suara video' : 'Bisukan video'}
                  className="glass-dark inline-flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-slate-900 cursor-pointer"
                >
                  {profile.bannerMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setTab('banner')}
              className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer whitespace-nowrap"
            >
              {profile.bannerMode === 'video' ? (
                <Film className="h-3.5 w-3.5" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <span>Ubah Banner</span>
            </button>
          </div>
        </div>

        {/* Profile Identity Row overlapping banner bottom */}
        <div className="relative px-6 pb-6 sm:px-8">
          <div className="-mt-12 sm:-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0">
                <div className="h-full w-full overflow-hidden rounded-2xl border-4 border-white bg-slate-900 shadow-lg flex items-center justify-center text-2xl font-extrabold text-white">
                  {profile.avatarDataUrl ? (
                    <img
                      src={profile.avatarDataUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials || 'KS'}</span>
                  )}
                </div>
                <label
                  title="Ganti foto profil sendiri"
                  className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-teal-700 text-white shadow-md hover:bg-teal-800 transition-colors"
                >
                  <Camera className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handleAvatarUpload}
                  />
                </label>
              </div>

              <div className="pb-1 min-w-0">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 truncate">
                  {profile.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  <span className="font-mono">{profile.handle}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{profile.role}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pb-1">
              <span>
                <strong className="font-mono text-slate-900 tabular-nums">{drafts.length}</strong> proyek
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-mono text-slate-900 tabular-nums">{totalPages}</strong> halaman
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-mono text-slate-900 tabular-nums">{doneCount}</strong> selesai
              </span>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-700">
            {profile.bio}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            {profile.institution && (
              <span className="inline-flex items-center gap-1.5">
                <School className="h-3.5 w-3.5 text-teal-700" />
                {profile.institution}
              </span>
            )}
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-teal-700" />
                {profile.location}
              </span>
            )}
            {profile.website && (
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-teal-700" />
                {profile.website}
              </span>
            )}
            {profile.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-teal-700" />
                {profile.email}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Profile Menu Navigation */}
      <div className="glass-subtle inline-flex flex-wrap items-center gap-1 rounded-2xl p-1.5">
        {[
          { id: 'bio' as const, label: 'Ringkasan & Bio', icon: User },
          { id: 'banner' as const, label: 'Banner Foto/Video & Kaca', icon: Film },
          { id: 'karya' as const, label: 'Karya & Statistik', icon: Layers },
          { id: 'pengaturan' as const, label: 'Pengaturan', icon: Sliders },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB: RINGKASAN & BIO */}
      {tab === 'bio' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-semibold text-slate-700">
                Nama Lengkap / Brand
              </label>
              <input
                id="pf-name"
                type="text"
                value={profile.name}
                onChange={(e) => onChangeProfile({ ...profile, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-handle" className="block text-xs font-semibold text-slate-700">
                Username / Handle
              </label>
              <input
                id="pf-handle"
                type="text"
                value={profile.handle}
                onChange={(e) => onChangeProfile({ ...profile, handle: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-role" className="block text-xs font-semibold text-slate-700">
                Peran / Profesi
              </label>
              <input
                id="pf-role"
                type="text"
                value={profile.role}
                onChange={(e) => onChangeProfile({ ...profile, role: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-inst" className="block text-xs font-semibold text-slate-700">
                Sekolah / Instansi / Usaha
              </label>
              <input
                id="pf-inst"
                type="text"
                value={profile.institution}
                onChange={(e) => onChangeProfile({ ...profile, institution: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-loc" className="block text-xs font-semibold text-slate-700">
                Kota / Lokasi
              </label>
              <input
                id="pf-loc"
                type="text"
                value={profile.location}
                onChange={(e) => onChangeProfile({ ...profile, location: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-web" className="block text-xs font-semibold text-slate-700">
                Website / Sosmed
              </label>
              <input
                id="pf-web"
                type="text"
                value={profile.website}
                onChange={(e) => onChangeProfile({ ...profile, website: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-bio" className="block text-xs font-semibold text-slate-700">
              Bio Singkat
            </label>
            <textarea
              id="pf-bio"
              rows={3}
              value={profile.bio}
              onChange={(e) => onChangeProfile({ ...profile, bio: e.target.value })}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-900/10 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Pilih Foto Profil Siap Pakai
              </span>
              {profile.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => onChangeProfile({ ...profile, avatarDataUrl: null })}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  Pakai Inisial Saja
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {AVATAR_PRESETS.map((av) => {
                const selected = profile.avatarDataUrl === av.src;
                return (
                  <button
                    key={av.label}
                    type="button"
                    onClick={() => {
                      onChangeProfile({ ...profile, avatarDataUrl: av.src });
                      onNotify(`Avatar diubah ke "${av.label}".`);
                    }}
                    className={`overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      selected ? 'border-teal-600 shadow-md' : 'border-white/70 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={av.src}
                      alt={av.label}
                      referrerPolicy="no-referrer"
                      className="h-16 w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB: BANNER FOTO / VIDEO & EFEK KACA */}
      {tab === 'banner' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Banner Belakang (Foto / Video)
              </h2>
              <p className="text-xs text-slate-600">
                Gunakan foto atau video MP4/WebM sebagai banner profil sekaligus latar belakang kaca aplikasi.
              </p>
            </div>
            <div className="glass-subtle inline-flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => onChangeProfile({ ...profile, bannerMode: 'photo' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  profile.bannerMode === 'photo'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Foto
              </button>
              <button
                type="button"
                onClick={() => onChangeProfile({ ...profile, bannerMode: 'video' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  profile.bannerMode === 'video'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                Video
              </button>
            </div>
          </div>

          {profile.bannerMode === 'photo' ? (
            <div className="space-y-4">
              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-teal-500 bg-teal-50/50 px-4 py-4 text-xs font-semibold text-teal-800 hover:bg-teal-50">
                <Upload className="h-4 w-4" />
                <span>Unggah Foto Banner Sendiri (JPG/PNG/WebP, maks. 5 MB)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleBannerPhotoUpload}
                />
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {BANNER_PRESETS.map((bp) => {
                  const selected = profile.bannerPhotoUrl === bp.src;
                  return (
                    <button
                      key={bp.label}
                      type="button"
                      onClick={() => {
                        onChangeProfile({ ...profile, bannerMode: 'photo', bannerPhotoUrl: bp.src });
                        onNotify(`Banner foto diubah ke "${bp.label}".`);
                      }}
                      className={`group overflow-hidden rounded-xl border-2 text-left cursor-pointer ${
                        selected ? 'border-teal-600 shadow-md' : 'border-white/70 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={bp.src}
                        alt={bp.label}
                        referrerPolicy="no-referrer"
                        className="h-20 w-full object-cover transition-transform group-hover:scale-105"
                      />
                      <span className="block bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 truncate">
                        {bp.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-teal-500 bg-teal-50/50 px-4 py-4 text-xs font-semibold text-teal-800 hover:bg-teal-50">
                <Film className="h-4 w-4" />
                <span>Unggah Video Banner (MP4 / WebM, maks. 40 MB)</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="sr-only"
                  onChange={(e) => void handleBannerVideoUpload(e)}
                />
              </label>

              <div>
                <label htmlFor="banner-video-url" className="block text-xs font-semibold text-slate-700">
                  Atau Tempel Tautan Video Langsung (.mp4 / .webm)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="banner-video-url"
                    type="url"
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    placeholder="https://contoh.com/background.mp4"
                    className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!videoUrlInput.trim()) return;
                      onChangeProfile({
                        ...profile,
                        bannerMode: 'video',
                        bannerVideoUrl: videoUrlInput.trim(),
                        bannerVideoLocalKey: null,
                      });
                      onNotify('URL video banner diterapkan.');
                    }}
                    className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer whitespace-nowrap"
                  >
                    Terapkan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Glassmorphism Controls */}
          <div className="border-t border-slate-900/10 pt-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Pakai Banner sebagai Latar Aplikasi (Efek Kaca)
                </p>
                <p className="text-xs text-slate-600">
                  Banner foto/video tampil halus di belakang seluruh halaman dengan panel efek kaca transparan.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.useBannerAsAppBg}
                onClick={() =>
                  onChangeProfile({ ...profile, useBannerAsAppBg: !profile.useBannerAsAppBg })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full cursor-pointer ${
                  profile.useBannerAsAppBg ? 'bg-teal-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    profile.useBannerAsAppBg ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Gelapkan Banner (Kontras Teks)</span>
                <span className="font-mono tabular-nums">
                  {Math.round(profile.bannerDim * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={75}
                value={Math.round(profile.bannerDim * 100)}
                onChange={(e) =>
                  onChangeProfile({ ...profile, bannerDim: Number(e.target.value) / 100 })
                }
                className="mt-2 w-full accent-teal-700"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Intensitas Efek Kaca (Glassmorphism)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'soft', label: 'Lembut', desc: 'Jernih & tegas' },
                    { id: 'medium', label: 'Sedang', desc: 'Kaca seimbang' },
                    { id: 'frost', label: 'Buram Penuh', desc: 'Sangat transparan' },
                  ] as const
                ).map((opt) => {
                  const active = profile.glassIntensity === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeProfile({ ...profile, glassIntensity: opt.id })}
                      className={`rounded-xl border p-3 text-left cursor-pointer ${
                        active
                          ? 'border-teal-600 bg-teal-50/70'
                          : 'border-white/70 bg-white/60 hover:bg-white/80'
                      }`}
                    >
                      <span className="flex items-center justify-between text-xs font-bold text-slate-900">
                        {opt.label}
                        {active && <Check className="h-3.5 w-3.5 text-teal-700" />}
                      </span>
                      <span className="block text-[10px] text-slate-600">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB: KARYA & STATISTIK */}
      {tab === 'karya' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total Proyek', value: drafts.length },
              { label: 'Total Halaman', value: totalPages },
              { label: 'Foto Diunggah', value: uploadedPhotoCount },
              { label: 'Template Siap Pakai', value: POSTER_TEMPLATES.length },
            ].map((s) => (
              <div key={s.label} className="glass-card rounded-2xl p-5">
                <p className="text-xs font-medium text-slate-600">{s.label}</p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                  {s.value.toLocaleString('id-ID')}
                </p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900 mb-4">
              Proyek Terbaru
            </h2>
            {drafts.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-600">
                <FolderOpen className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                Belum ada proyek tersimpan. Simpan desain pertamamu di Editor untuk muncul di sini.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {drafts.slice(0, 8).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onOpenDraft(d)}
                    className="glass-subtle group overflow-hidden rounded-xl text-left hover:bg-white/80 transition-colors cursor-pointer"
                  >
                    <div className="flex h-36 items-center justify-center bg-slate-900/5 p-2">
                      {d.thumbnailUrl ? (
                        <img
                          src={d.thumbnailUrl}
                          alt={d.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-auto rounded object-contain shadow-sm"
                        />
                      ) : (
                        <FolderOpen className="h-6 w-6 text-slate-400" />
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-slate-900 truncate">{d.name}</p>
                      <p className="text-[10px] font-mono text-slate-500 tabular-nums">
                        {d.ratioId} · {d.pages?.length ?? 1} hal
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: PENGATURAN */}
      {tab === 'pengaturan' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Pengaturan Profil Lokal
          </h2>
          <p className="text-xs text-slate-600 max-w-xl">
            Semua profil, banner foto/video, dan lagu unggahan disimpan aman langsung di perangkat ini (offline-first, tanpa server luar).
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {profile.bannerVideoLocalKey && (
              <button
                type="button"
                onClick={() => {
                  void deleteMediaBlob(profile.bannerVideoLocalKey!);
                  onChangeProfile({
                    ...profile,
                    bannerMode: 'photo',
                    bannerVideoLocalKey: null,
                    bannerVideoUrl: null,
                  });
                  onNotify('Video banner lokal dihapus.');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Video Banner
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (profile.bannerVideoLocalKey) {
                  void deleteMediaBlob(profile.bannerVideoLocalKey);
                }
                onChangeProfile(DEFAULT_USER_PROFILE);
                onNotify('Profil dikembalikan ke pengaturan awal.');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Profil ke Default
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
