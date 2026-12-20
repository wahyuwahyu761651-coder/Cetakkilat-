import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronRight,
  Eye,
  FileText,
  Flag,
  Heart,
  ImagePlus,
  Mail,
  MoreVertical,
  PlusSquare,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { POSTER_TEMPLATES, resolveAspectRatio, resolvePalette } from '../data/presets';
import {
  AspectRatioId,
  BrandKit,
  ImageEditToolMode,
  SavedDraft,
  TemplateCategory,
  TemplateDefinition,
} from '../types';
import { AppHeaderBar } from './AppHeaderBar';
import { PosterCanvas } from './PosterCanvas';
import { PopularTemplateThumb, ReferenceProjectThumb } from './ReferencePosters';

interface BerandaViewProps {
  brand: BrandKit;
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  drafts: SavedDraft[];
  favoriteTemplateIds: string[];
  recentTemplateIds: string[];
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenAlarm: () => void;
  onSelectTemplate: (tpl: TemplateDefinition) => void;
  onToggleFavoriteTemplate: (id: string) => void;
  onUploadOwnImage: (file: File, mode?: ImageEditToolMode) => void;
  onOpenImageToolMode: (mode: ImageEditToolMode) => void;
  onCreateBlank: (ratioId: AspectRatioId) => void;
  onResumeDraft: (draft: SavedDraft) => void;
  onOpenAllDrafts: () => void;
  onOpenGallery: (cat: TemplateCategory, q?: string) => void;
}

const SIZE_FILTER_CHIPS: { id: 'all' | AspectRatioId; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'A4', label: 'A4' },
  { id: 'F4', label: 'F4' },
  { id: 'A3', label: 'A3' },
  { id: '1:1', label: 'Persegi Instagram' },
  { id: '9:16', label: 'Story' },
];

const POPULAR_REF_ITEMS: {
  id: string;
  tplId: string;
  kind: 'wisuda' | 'menu_cafe' | 'cv_kreatif' | 'promo_1111';
  title: string;
  stats: string;
  ratio: AspectRatioId;
}[] = [
  {
    id: 'pop-wisuda',
    tplId: 'ext-und-wisuda',
    kind: 'wisuda',
    title: 'Undangan Wisuda',
    stats: '1,2 rb dipakai',
    ratio: 'A4',
  },
  {
    id: 'pop-menu-cafe',
    tplId: 'ext-menu-kopi',
    kind: 'menu_cafe',
    title: 'Menu Cafe Modern',
    stats: '986 dipakai',
    ratio: 'A4',
  },
  {
    id: 'pop-cv-kreatif',
    tplId: 'ext-cv-kreatif',
    kind: 'cv_kreatif',
    title: 'CV Kreatif',
    stats: '874 dipakai',
    ratio: 'A4',
  },
  {
    id: 'pop-promo-1111',
    tplId: 'ext-sos-promo11',
    kind: 'promo_1111',
    title: 'Promo Sale 11.11',
    stats: '765 dipakai',
    ratio: '1:1',
  },
];

// Exact 10-icon Category Grid matching Reference 1!
const REF_CATEGORY_GRID: {
  id: string;
  label: string;
  count: string;
  icon: typeof Mail;
  bg: string;
  color: string;
  action: 'cat' | 'tool';
  cat?: TemplateCategory;
  tool?: ImageEditToolMode;
}[] = [
  { id: 'c1', label: 'Undangan', count: '124 template', icon: Mail, bg: 'bg-pink-500/20', color: 'text-pink-400', action: 'cat', cat: 'undangan' },
  { id: 'c2', label: 'Menu', count: '86 template', icon: UtensilsCrossed, bg: 'bg-sky-500/20', color: 'text-sky-400', action: 'cat', cat: 'menu' },
  { id: 'c3', label: 'CV', count: '72 template', icon: Briefcase, bg: 'bg-amber-500/20', color: 'text-amber-400', action: 'cat', cat: 'cv' },
  { id: 'c4', label: 'Jadwal', count: '48 template', icon: Calendar, bg: 'bg-emerald-500/20', color: 'text-emerald-400', action: 'cat', cat: 'jadwal' },
  { id: 'c5', label: 'Cover', count: '65 template', icon: BookOpen, bg: 'bg-indigo-500/20', color: 'text-indigo-400', action: 'cat', cat: 'cover' },
  { id: 'c6', label: 'Banner', count: '92 template', icon: Flag, bg: 'bg-yellow-500/20', color: 'text-yellow-400', action: 'tool', tool: 'banner' },
  { id: 'c7', label: 'Stiker', count: '110 template', icon: Sticker, bg: 'bg-cyan-500/20', color: 'text-cyan-400', action: 'tool', tool: 'stiker' },
  { id: 'c8', label: 'Edit Gambar', count: '98 template', icon: ImagePlus, bg: 'bg-violet-500/20', color: 'text-violet-400', action: 'tool', tool: 'general' },
  { id: 'c9', label: 'Cover', count: '76 template', icon: FileText, bg: 'bg-blue-500/20', color: 'text-blue-400', action: 'cat', cat: 'cover' },
  { id: 'c10', label: 'Banner', count: '106 template', icon: Flag, bg: 'bg-orange-500/20', color: 'text-orange-400', action: 'tool', tool: 'banner' },
];

export function BerandaView({
  brand,
  avatarDataUrl,
  manualOffline,
  isOnline,
  drafts,
  favoriteTemplateIds,
  recentTemplateIds,
  onGoHome,
  onOpenProfile,
  onOpenAlarm,
  onSelectTemplate,
  onToggleFavoriteTemplate,
  onUploadOwnImage,
  onOpenImageToolMode,
  onCreateBlank,
  onResumeDraft,
  onOpenAllDrafts,
  onOpenGallery,
}: BerandaViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState<'all' | AspectRatioId>('all');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 220);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const closeMenu = () => setActiveMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const findTemplate = (id: string): TemplateDefinition =>
    POSTER_TEMPLATES.find((t) => t.id === id) || POSTER_TEMPLATES[0];

  const filteredPopular = useMemo(() => {
    return POPULAR_REF_ITEMS.filter((item) => {
      if (sizeFilter !== 'all' && item.ratio !== sizeFilter) return false;
      if (!debouncedQuery) return true;
      return item.title.toLowerCase().includes(debouncedQuery);
    });
  }, [sizeFilter, debouncedQuery]);

  const searchHits = useMemo(() => {
    if (!debouncedQuery && sizeFilter === 'all') return [];
    return POSTER_TEMPLATES.filter((t) => {
      const hay = `${t.category} ${t.categoryLabel} ${t.name}`.toLowerCase();
      if (hay.includes('kartu') || hay.includes('nota') || hay.includes('invoice')) return false;
      if (sizeFilter !== 'all' && t.defaultRatio !== sizeFilter) return false;
      if (!debouncedQuery) return true;
      return hay.includes(debouncedQuery) || t.shortDesc.toLowerCase().includes(debouncedQuery);
    }).slice(0, 8);
  }, [debouncedQuery, sizeFilter]);

  const lastDraft = drafts[0] || null;

  const handleUploadChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadOwnImage(file, 'general');
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle="Cetak Cepat · Hasil Memukau"
        onGoHome={onGoHome}
        onOpenProfile={onOpenProfile}
        onOpenAlarm={onOpenAlarm}
      />

      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadChange}
        className="hidden"
      />

      <main className="mx-auto max-w-6xl space-y-4 px-4 pt-3.5 sm:px-6">
        {/* Search Bar + Cyan Filter Button (Exact Ref 1) */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari template..."
              className="w-full rounded-xl border border-[#23304D] bg-[#131B2E] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#FACC15]"
            />
          </div>
          <button
            type="button"
            onClick={() => onOpenGallery('all', searchInput)}
            aria-label="Filter semua template"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#22D3EE] text-[#042433] hover:bg-[#67E8F9] cursor-pointer"
          >
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Size Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {SIZE_FILTER_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSizeFilter(chip.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                sizeFilter === chip.id
                  ? 'bg-[#FACC15] text-[#080D18]'
                  : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:text-white'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Yellow Upload Card + Cyan Blank Card (Exact Ref 1) */}
        <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="ck-yellow-cta sm:col-span-2 relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl px-5 py-4 text-left shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <div className="space-y-1 z-10">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/40 text-[#080D18]">
                <Upload className="h-5 w-5" />
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight text-[#080D18]">
                Upload Foto/Gambar Sendiri
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#080D18]/85">
                Mulai dari file kamu
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </div>
            <ImagePlus
              aria-hidden="true"
              className="h-16 w-16 shrink-0 text-[#080D18]/18 hidden sm:block"
              strokeWidth={1.6}
            />
          </button>

          <button
            type="button"
            onClick={() => onCreateBlank(sizeFilter === 'all' ? 'A4' : sizeFilter)}
            className="ck-cyan-cta flex flex-col justify-between gap-1.5 rounded-2xl px-4 py-4 text-left shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/30 text-[#042433]">
              <PlusSquare className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-[#042433] leading-tight">
                Buat Kosong / Blank
              </p>
              <p className="text-[11px] font-semibold text-[#042433]/80">
                Kanvas baru siap desain
              </p>
            </div>
          </button>
        </section>

        {/* Lanjutin Proyek Terakhir (Poster Promo Toko default matching Ref 4) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-extrabold text-white">
              Lanjutin Proyek Terakhir
            </h2>
            <button
              type="button"
              onClick={onOpenAllDrafts}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              Lihat Semua
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              if (lastDraft) onResumeDraft(lastDraft);
              else onOpenAllDrafts();
            }}
            className="ck-card flex w-full items-center gap-3 rounded-2xl p-2.5 text-left hover:border-[#FACC15]/70 transition-colors cursor-pointer"
          >
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-[#23304D]">
              {lastDraft?.thumbnailUrl ? (
                <img
                  src={lastDraft.thumbnailUrl}
                  alt={lastDraft.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ReferenceProjectThumb kind="promo_toko" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-white">
                {lastDraft ? lastDraft.name : 'Poster Promo Toko'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Terakhir diedit · {lastDraft ? lastDraft.ratioId : 'A4'}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#FACC15]"
                    style={{ width: `${lastDraft?.progress || 70}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-[#FACC15] tabular-nums">
                  {lastDraft?.progress || 70}%
                </span>
              </div>
            </div>
            <span className="ck-yellow-cta shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-extrabold">
              Lanjut Edit
            </span>
          </button>
        </section>

        {/* Template Populer — Exact 4 Reference Posters (NO old user posters!) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-extrabold text-white">
              {debouncedQuery || sizeFilter !== 'all' ? 'Hasil Pencarian' : 'Template Populer'}
            </h2>
            <button
              type="button"
              onClick={() => onOpenGallery('all', searchInput)}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              Lihat Semua
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(filteredPopular.length > 0 ? filteredPopular : POPULAR_REF_ITEMS).map((item) => {
              const tpl = findTemplate(item.tplId);
              const isFav = favoriteTemplateIds.includes(tpl.id);
              const menuOpen = activeMenuId === item.id;

              return (
                <article
                  key={item.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#23304D] bg-[#131B2E] transition-colors hover:border-[#FACC15]/70"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl)}
                    className="relative aspect-[3/4] w-full overflow-hidden cursor-pointer"
                  >
                    <PopularTemplateThumb kind={item.kind} />
                  </button>
                  <div className="p-2">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-xs font-extrabold text-white">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(menuOpen ? null : item.id);
                        }}
                        aria-label="Menu template"
                        className="rounded p-0.5 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {item.stats}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteTemplate(tpl.id)}
                        aria-label="Tambah ke Favorit"
                        className={`p-0.5 cursor-pointer ${
                          isFav ? 'text-rose-400' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-400' : ''}`} />
                      </button>
                    </div>
                  </div>
                  {menuOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-2 bottom-12 z-30 w-40 rounded-xl border border-[#2A395B] bg-[#0D1526] p-1 shadow-2xl"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenuId(null);
                          onSelectTemplate(tpl);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
                        Pakai Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenuId(null);
                          setPreviewTpl(tpl);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
                        Lihat Contoh
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {searchHits.length > 0 && (
            <div className="pt-2">
              <p className="mb-2 text-xs font-bold text-slate-300">
                Hasil Lainnya ({searchHits.length}+)
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {searchHits.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTemplate(t)}
                    className="ck-card rounded-xl p-2.5 text-left hover:border-[#22D3EE] cursor-pointer"
                  >
                    <p className="truncate text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {t.categoryLabel} · {t.defaultRatio}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Kategori Template — Exact 5-col × 2-row icon grid matching Ref 1 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-extrabold text-white">
              Kategori Template
            </h2>
            <button
              type="button"
              onClick={() => onOpenGallery('all')}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              Lihat Semua
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {REF_CATEGORY_GRID.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.action === 'tool' && item.tool) onOpenImageToolMode(item.tool);
                    else if (item.cat) onOpenGallery(item.cat);
                  }}
                  className="ck-card flex flex-col items-center gap-1.5 rounded-xl px-1.5 py-2.5 text-center hover:border-[#FACC15]/70 transition-colors cursor-pointer"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="w-full truncate text-[10px] font-extrabold text-white leading-tight">
                    {item.label}
                  </span>
                  <span className="w-full truncate text-[9px] text-slate-400 leading-none">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Terakhir Dipakai / Favorit quick badges only if populated */}
        {(favoriteTemplateIds.length > 0 || recentTemplateIds.length > 0) && (
          <section className="flex flex-wrap gap-2 pt-1">
            {favoriteTemplateIds.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenGallery('all')}
                className="rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-1.5 text-[11px] font-bold text-rose-300 cursor-pointer"
              >
                ♥ {favoriteTemplateIds.length} Favorit
              </button>
            )}
            {recentTemplateIds.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenGallery('all')}
                className="rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-1.5 text-[11px] font-bold text-[#22D3EE] cursor-pointer"
              >
                ↺ {recentTemplateIds.length} Terakhir Dipakai
              </button>
            )}
          </section>
        )}
      </main>

      {/* Preview Example Modal */}
      {previewTpl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="ck-card w-full max-w-md rounded-2xl p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="truncate font-display text-base font-extrabold text-white">
                {previewTpl.name}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                aria-label="Tutup"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mx-auto max-w-[260px] overflow-hidden rounded-xl border border-[#23304D]">
              <PosterCanvas
                templateId={previewTpl.layoutId}
                ratio={resolveAspectRatio(previewTpl.defaultRatio, 'portrait')}
                palette={resolvePalette(previewTpl.defaultPaletteId, false, '#FACC15')}
                brand={brand}
                content={previewTpl.defaultContent}
                renderScale={1}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const chosen = previewTpl;
                setPreviewTpl(null);
                onSelectTemplate(chosen);
              }}
              className="ck-yellow-cta mt-4 w-full rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
            >
              Pakai Template
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
