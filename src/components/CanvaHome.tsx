import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Monitor,
  Music2,
  Pause,
  Play,
  Plus,
  Printer,
  Search,
  Smartphone,
  Square,
  Type,
  User,
} from 'lucide-react';
import {
  POSTER_TEMPLATES,
  TEMPLATE_CATEGORIES,
  resolveAspectRatio,
  resolvePalette,
} from '../data/presets';
import {
  AspectRatioId,
  BrandKit,
  MusicTrack,
  PosterOrientation,
  SavedDraft,
  TemplateCategory,
  TemplateDefinition,
  UserProfile,
} from '../types';
import { PosterCanvas } from './PosterCanvas';

interface CanvaHomeProps {
  brand: BrandKit;
  profile: UserProfile;
  drafts: SavedDraft[];
  currentTrack: MusicTrack;
  isPlaying: boolean;
  onTogglePlayMusic: () => void;
  onOpenMusic: () => void;
  onOpenProfile: () => void;
  onSelectTemplate: (template: TemplateDefinition) => void;
  onQuickCreate: (ratioId: AspectRatioId, orientation: PosterOrientation) => void;
  onOpenCreateModal: () => void;
  onOpenGallery: (category?: TemplateCategory, query?: string) => void;
  onOpenDraft: (draft: SavedDraft) => void;
  onOpenDrafts: () => void;
}

const FORMAT_TILES: {
  ratioId: AspectRatioId;
  orientation: PosterOrientation;
  title: string;
  dim: string;
  icon: typeof Square;
  accent: string;
}[] = [
  { ratioId: '1:1', orientation: 'portrait', title: 'Post Instagram', dim: '1080 × 1080 px', icon: Square, accent: 'bg-teal-600' },
  { ratioId: '4:5', orientation: 'portrait', title: 'Poster Promo IG', dim: '1080 × 1350 px', icon: Layers, accent: 'bg-blue-700' },
  { ratioId: '9:16', orientation: 'portrait', title: 'Story & Reels', dim: '1080 × 1920 px', icon: Smartphone, accent: 'bg-rose-600' },
  { ratioId: '16:9', orientation: 'portrait', title: 'Slide & YouTube', dim: '1920 × 1080 px', icon: Monitor, accent: 'bg-amber-600' },
  { ratioId: 'A4', orientation: 'portrait', title: 'Dokumen & Laporan', dim: '21 × 29,7 cm', icon: FileText, accent: 'bg-slate-800' },
  { ratioId: 'A3', orientation: 'portrait', title: 'Poster Dinding', dim: '29,7 × 42 cm', icon: Printer, accent: 'bg-emerald-700' },
];

const CURATED_COLLECTIONS: {
  category: TemplateCategory;
  title: string;
  subtitle: string;
  icon: typeof Award;
}[] = [
  { category: 'laporan', title: 'Laporan Resmi A4', subtitle: 'Format nyata lengkap kop surat & stempel', icon: FileText },
  { category: 'penghargaan', title: 'Penghargaan & Piagam', subtitle: 'Sertifikat lomba, juara & apresiasi', icon: Award },
  { category: 'quotes', title: 'Quotes & Motivasi', subtitle: '100 desain kutipan bisnis & mindset', icon: Type },
  { category: 'geografi', title: 'Geografi, Laut & Angkasa', subtitle: 'Poster edukasi dengan latar 3D', icon: ImageIcon },
];

export function CanvaHome({
  brand,
  profile,
  drafts,
  currentTrack,
  isPlaying,
  onTogglePlayMusic,
  onOpenMusic,
  onOpenProfile,
  onSelectTemplate,
  onQuickCreate,
  onOpenCreateModal,
  onOpenGallery,
  onOpenDraft,
  onOpenDrafts,
}: CanvaHomeProps) {
  const [search, setSearch] = useState('');

  const featuredTemplates = useMemo(() => {
    const pickIds = [
      'laporan_keuangan_sekolah',
      'award_siswa_teladan',
      'quote_tiktok_001',
      'osis_event',
      'kantin_promo',
      'geo_peta_nusantara',
      'ocean_terumbu_karang',
      'arch_rumah_tropis',
    ];
    const picked: TemplateDefinition[] = [];
    for (const id of pickIds) {
      const found = POSTER_TEMPLATES.find((t) => t.id === id);
      if (found) picked.push(found);
    }
    if (picked.length < 8) {
      for (const t of POSTER_TEMPLATES) {
        if (!picked.some((p) => p.id === t.id)) picked.push(t);
        if (picked.length >= 8) break;
      }
    }
    return picked;
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenGallery('all', search.trim());
  };

  const initials = (profile.name || 'KS')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8 pb-32 space-y-8">
      {/* Glass Hero Search Banner */}
      <section className="glass-dark relative overflow-hidden rounded-3xl px-6 py-10 sm:px-12 sm:py-12 text-white">
        {profile.bannerPhotoUrl && (
          <img
            src={profile.bannerPhotoUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/75 via-teal-950/55 to-slate-950/80"
        />

        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl [text-wrap:balance]">
            Mau desain apa hari ini, {profile.name.split(' ')[0]}?
          </h1>
          <p className="mt-2.5 text-sm text-teal-100/90 sm:text-base">
            Pilih dari{' '}
            <span className="font-mono font-semibold tabular-nums">
              {POSTER_TEMPLATES.length.toLocaleString('id-ID')}
            </span>{' '}
            template siap edit sambil dengarkan musik fokus di dalam studio kaca.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto mt-6 flex max-w-xl items-center gap-2 rounded-2xl bg-white/95 p-1.5 shadow-xl"
          >
            <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari laporan, piagam, quotes, batik, promo, A4..."
              className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cari
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {TEMPLATE_CATEGORIES.slice(1, 7).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenGallery(cat.id)}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Glass Profile + Spotify Music Quick Strip */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <button
          type="button"
          onClick={onOpenProfile}
          className="glass-card lg:col-span-7 flex items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 text-left hover:bg-white/90 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-slate-900 flex items-center justify-center text-base font-extrabold text-white border-2 border-white shadow-sm">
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
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-slate-900 truncate">
                {profile.name}
              </p>
              <p className="text-xs text-slate-600 truncate">
                {profile.handle} · {profile.institution}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-teal-700">
                Ubah foto profil, banner {profile.bannerMode === 'video' ? 'video' : 'foto'} & efek kaca
              </p>
            </div>
          </div>
          <User className="h-5 w-5 shrink-0 text-slate-400" />
        </button>

        <div className="glass-card lg:col-span-5 flex items-center justify-between gap-3 rounded-2xl p-4 sm:p-5">
          <button
            type="button"
            onClick={onOpenMusic}
            className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
          >
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover border border-white/70 shadow-sm"
            />
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-800">
                <Music2 className="h-3.5 w-3.5" />
                Musik Studio
              </p>
              <p className="text-sm font-bold text-slate-900 truncate">{currentTrack.title}</p>
              <p className="text-xs text-slate-600 truncate">{currentTrack.artist}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onTogglePlayMusic}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-teal-700 transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>
        </div>
      </section>

      {/* Quick Format Launchers */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Mulai Desain Cepat
          </h2>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Semua ukuran (px & cm)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {FORMAT_TILES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.ratioId}
                type="button"
                onClick={() => onQuickCreate(item.ratioId, item.orientation)}
                className="glass-card group flex flex-col items-center rounded-2xl px-3 py-5 text-center hover:bg-white/95 transition-all cursor-pointer"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${item.accent} transition-transform group-hover:scale-105`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-3 text-xs font-bold text-slate-900">
                  {item.title}
                </span>
                <span className="mt-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                  {item.dim}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Editing Projects Row */}
      {drafts.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Proyek Editing Terakhir
            </h2>
            <button
              type="button"
              onClick={onOpenDrafts}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lihat semua ({drafts.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {drafts.slice(0, 4).map((draft) => {
              const pageCount = draft.pages?.length ?? 1;
              return (
                <button
                  key={draft.id}
                  type="button"
                  onClick={() => onOpenDraft(draft)}
                  className="glass-card group flex flex-col overflow-hidden rounded-2xl text-left hover:bg-white/95 transition-colors cursor-pointer"
                >
                  <div className="flex h-44 w-full items-center justify-center bg-slate-900/5 p-3">
                    {draft.thumbnailUrl ? (
                      <img
                        src={draft.thumbnailUrl}
                        alt={draft.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto rounded object-contain shadow-sm transition-transform group-hover:scale-[1.03]"
                      />
                    ) : (
                      <FolderOpen className="h-8 w-8 text-slate-400" />
                    )}
                  </div>
                  <div className="p-3.5 border-t border-white/60">
                    <p className="text-sm font-bold text-slate-900 truncate">{draft.name}</p>
                    <p className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
                      {draft.ratioId} · {pageCount} hal ·{' '}
                      {draft.status === 'done' ? 'Selesai' : 'Diedit'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Curated Category Spotlights */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Koleksi Populer
          </h2>
          <button
            type="button"
            onClick={() => onOpenGallery('all')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Jelajahi semua
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CURATED_COLLECTIONS.map((col) => {
            const Icon = col.icon;
            const count = POSTER_TEMPLATES.filter((t) => t.category === col.category).length;
            return (
              <button
                key={col.category}
                type="button"
                onClick={() => onOpenGallery(col.category)}
                className="glass-card flex items-start gap-3.5 rounded-2xl p-4 text-left hover:bg-white/95 transition-colors cursor-pointer"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/10 text-teal-800">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{col.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">{col.subtitle}</p>
                  <p className="mt-1 font-mono text-[11px] font-semibold text-teal-800 tabular-nums">
                    {count} template
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Template Shelf */}
      <section className="pb-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Rekomendasi Untuk Anda
          </h2>
          <button
            type="button"
            onClick={() => onOpenGallery('all')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat {POSTER_TEMPLATES.length.toLocaleString('id-ID')} template
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTemplates.map((tpl) => {
            const paletteId = brand.lockBrand ? brand.defaultPaletteId : tpl.defaultPaletteId;
            const palette = resolvePalette(
              paletteId,
              brand.lockBrand && brand.useCustomPrimary,
              brand.customPrimary
            );
            const ratioMeta = resolveAspectRatio(tpl.defaultRatio, 'portrait');
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="glass-card group flex flex-col overflow-hidden rounded-2xl text-left hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="flex min-h-[210px] w-full items-center justify-center bg-slate-900/5 p-4">
                  <div className="w-full max-w-[165px] overflow-hidden rounded-md shadow-sm transition-transform group-hover:scale-[1.02]">
                    <PosterCanvas
                      templateId={tpl.layoutId}
                      ratio={ratioMeta}
                      palette={palette}
                      brand={brand}
                      renderScale={1.25}
                      content={{
                        ...tpl.defaultContent,
                        qrCodeValue: `https://cetakkilat.netlify.app/?template=${tpl.id}`,
                      }}
                    />
                  </div>
                </div>
                <div className="p-3.5 border-t border-white/60">
                  <p className="text-sm font-bold text-slate-900 truncate">{tpl.name}</p>
                  <p className="mt-0.5 text-xs text-slate-600 truncate">
                    {tpl.categoryLabel} · <span className="font-mono tabular-nums">{ratioMeta.id}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
