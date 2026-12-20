import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  ChevronRight,
  Eye,
  FileText,
  Flame,
  Heart,
  ImagePlus,
  Mail,
  MoreVertical,
  PlusSquare,
  Quote,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Upload,
  UtensilsCrossed,
  Waves,
  X,
} from 'lucide-react';
import { POSTER_TEMPLATES, TEMPLATE_CATEGORIES, resolveAspectRatio, resolvePalette } from '../data/presets';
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

const HIDDEN_CATEGORY_WORDS = ['kartu', 'nota', 'invoice'];

const SIZE_FILTER_CHIPS: { id: 'all' | AspectRatioId; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'A4', label: 'A4' },
  { id: 'F4', label: 'F4' },
  { id: 'A3', label: 'A3' },
  { id: '1:1', label: 'Persegi Instagram' },
  { id: '9:16', label: 'Story' },
];

const CATEGORY_VISUALS: Partial<
  Record<TemplateCategory, { icon: typeof Mail; bg: string; color: string }>
> = {
  undangan: { icon: Mail, bg: 'bg-pink-500/15', color: 'text-pink-400' },
  menu: { icon: UtensilsCrossed, bg: 'bg-orange-500/15', color: 'text-orange-400' },
  cv: { icon: Briefcase, bg: 'bg-cyan-500/15', color: 'text-cyan-400' },
  jadwal: { icon: Calendar, bg: 'bg-emerald-500/15', color: 'text-emerald-400' },
  cover: { icon: BookOpen, bg: 'bg-indigo-500/15', color: 'text-indigo-400' },
  ucapan: { icon: Heart, bg: 'bg-rose-500/15', color: 'text-rose-400' },
  sosmed: { icon: Share2, bg: 'bg-yellow-500/15', color: 'text-yellow-400' },
  laporan: { icon: FileText, bg: 'bg-sky-500/15', color: 'text-sky-400' },
  penghargaan: { icon: Award, bg: 'bg-amber-500/15', color: 'text-amber-400' },
  quotes: { icon: Quote, bg: 'bg-violet-500/15', color: 'text-violet-400' },
  arsitektur: { icon: Building2, bg: 'bg-stone-500/20', color: 'text-stone-300' },
  lautan: { icon: Waves, bg: 'bg-blue-500/15', color: 'text-blue-400' },
};

function isHiddenTemplate(tpl: TemplateDefinition): boolean {
  const hay = `${tpl.category} ${tpl.categoryLabel} ${tpl.name}`.toLowerCase();
  return HIDDEN_CATEGORY_WORDS.some((word) => hay.includes(word));
}

function getTemplateSizeBadge(ratio: AspectRatioId): string {
  if (ratio === '1:1') return 'IG 1:1';
  if (ratio === '9:16') return 'Story 9:16';
  return ratio;
}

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
  const [showFilters, setShowFilters] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(null);
  const [visibleCount, setVisibleCount] = useState(8);
  const [showAllCats, setShowAllCats] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  // Debounce search so Android Chrome stays buttery smooth
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 240);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const closeMenu = () => setActiveMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const visibleCatalog = useMemo(
    () => POSTER_TEMPLATES.filter((t) => !isHiddenTemplate(t)),
    []
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const tpl of visibleCatalog) {
      map.set(tpl.category, (map.get(tpl.category) || 0) + 1);
    }
    return TEMPLATE_CATEGORIES.filter(
      (c) =>
        c.id !== 'all' &&
        !HIDDEN_CATEGORY_WORDS.some((w) => c.label.toLowerCase().includes(w)) &&
        (map.get(c.id) || 0) > 0
    ).map((c) => ({
      ...c,
      count: map.get(c.id) || 0,
    }));
  }, [visibleCatalog]);

  const filteredTemplates = useMemo(() => {
    return visibleCatalog.filter((tpl) => {
      if (sizeFilter !== 'all' && tpl.defaultRatio !== sizeFilter) return false;
      if (!debouncedQuery) return true;
      const hay = `${tpl.name} ${tpl.categoryLabel} ${tpl.shortDesc} ${tpl.defaultContent.title}`.toLowerCase();
      return hay.includes(debouncedQuery);
    });
  }, [visibleCatalog, sizeFilter, debouncedQuery]);

  const popularTemplates = useMemo(() => {
    if (debouncedQuery || sizeFilter !== 'all') {
      return filteredTemplates.slice(0, visibleCount);
    }
    const preferredIds = [
      'ext-und-wisuda',
      'ext-menu-kopi',
      'ext-cv-kreatif',
      'ext-sos-promo11',
      'ext-und-ultah',
      'ext-cov-makalah',
      'ext-ucp-lebaran',
      'ext-jdw-sekolah',
    ];
    const picked: TemplateDefinition[] = [];
    for (const id of preferredIds) {
      const found = visibleCatalog.find((t) => t.id === id);
      if (found) picked.push(found);
    }
    for (const t of visibleCatalog) {
      if (picked.length >= visibleCount) break;
      if (!picked.some((x) => x.id === t.id)) picked.push(t);
    }
    return picked;
  }, [debouncedQuery, sizeFilter, filteredTemplates, visibleCatalog, visibleCount]);

  const favoriteTemplates = useMemo(
    () =>
      favoriteTemplateIds
        .map((id) => visibleCatalog.find((t) => t.id === id))
        .filter(Boolean) as TemplateDefinition[],
    [favoriteTemplateIds, visibleCatalog]
  );

  const recentTemplates = useMemo(
    () =>
      recentTemplateIds
        .map((id) => visibleCatalog.find((t) => t.id === id))
        .filter(Boolean) as TemplateDefinition[],
    [recentTemplateIds, visibleCatalog]
  );

  const lastDraft = drafts[0] || null;

  const handleUploadChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadOwnImage(file, 'general');
      e.target.value = '';
    }
  };

  const renderTemplateCard = (tpl: TemplateDefinition, idxLabel?: string) => {
    const isFav = favoriteTemplateIds.includes(tpl.id);
    const palette = resolvePalette(tpl.defaultPaletteId, false, '#FACC15');
    const photo = tpl.defaultContent.photoDataUrl;
    const menuOpen = activeMenuId === `${idxLabel || 'pop'}-${tpl.id}`;

    return (
      <article
        key={`${idxLabel || 'pop'}-${tpl.id}`}
        className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#23304D] bg-[#131B2E] transition-colors hover:border-[#FACC15]/60"
      >
        <button
          type="button"
          onClick={() => onSelectTemplate(tpl)}
          className="relative aspect-[3/4] w-full overflow-hidden bg-[#0C1324] text-left cursor-pointer"
        >
          {photo ? (
            <img
              src={photo}
              alt={tpl.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col justify-between p-3"
              style={{
                background: `linear-gradient(155deg, ${palette.primary} 0%, #0F172A 100%)`,
              }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-300/90">
                {tpl.categoryLabel}
              </span>
              <p className="font-display text-sm font-extrabold leading-tight text-white line-clamp-3">
                {tpl.defaultContent.title}
              </p>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D18]/90 via-[#080D18]/20 to-transparent" />
          <span className="absolute top-2 left-2 rounded-md bg-[#080D18]/80 px-1.5 py-0.5 text-[10px] font-bold text-[#FACC15] backdrop-blur-sm">
            {getTemplateSizeBadge(tpl.defaultRatio)}
          </span>
          <div className="absolute inset-x-2.5 bottom-2.5">
            <p className="line-clamp-2 text-xs font-extrabold leading-snug text-white">
              {tpl.name}
            </p>
          </div>
        </button>

        <div className="flex items-center justify-between gap-1 px-2.5 py-2">
          <span className="truncate text-[10px] font-medium text-slate-400">
            {tpl.categoryLabel}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavoriteTemplate(tpl.id);
              }}
              aria-label={isFav ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}
              className={`rounded-lg p-1 cursor-pointer ${
                isFav ? 'text-rose-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-400' : ''}`} />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(menuOpen ? null : `${idxLabel || 'pop'}-${tpl.id}`);
                }}
                aria-label="Menu template"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <MoreVertical className="h-3.5 w-3.5" />
              </button>
              {menuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 bottom-7 z-30 w-44 rounded-xl border border-[#2A395B] bg-[#0D1526] p-1 shadow-2xl"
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
                      onToggleFavoriteTemplate(tpl.id);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-400 text-rose-400' : 'text-slate-300'}`} />
                    {isFav ? 'Hapus Favorit' : 'Tambah ke Favorit'}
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
            </div>
          </div>
        </div>
      </article>
    );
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

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-4 sm:px-6">
        {/* Search Bar + Filter Toggle */}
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
            onClick={() => setShowFilters((s) => !s)}
            aria-label="Filter ukuran template"
            className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
              showFilters || sizeFilter !== 'all'
                ? 'bg-[#22D3EE] text-[#042433]'
                : 'border border-[#23304D] bg-[#131B2E] text-cyan-400 hover:border-[#22D3EE]'
            }`}
          >
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Size Filter Strip */}
        <div
          className={`${showFilters ? 'flex' : 'flex'} items-center gap-2 overflow-x-auto no-scrollbar pb-0.5`}
        >
          {SIZE_FILTER_CHIPS.map((chip) => {
            const active = sizeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSizeFilter(chip.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FACC15] text-[#080D18]'
                    : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:border-[#FACC15]/50 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Dominant Yellow Upload CTA (Ref 1 Exact Focal Anchor) */}
        <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="ck-yellow-cta md:col-span-2 relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl px-5 py-5 text-left shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <div className="space-y-1.5 z-10">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/35 text-[#080D18]">
                <Upload className="h-5 w-5" />
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight text-[#080D18]">
                Upload Foto/Gambar Sendiri
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#080D18]/85">
                Edit, fotocopy &amp; print foto sendiri
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </div>
            <ImagePlus
              aria-hidden="true"
              className="h-20 w-20 shrink-0 text-[#080D18]/18 hidden sm:block"
              strokeWidth={1.6}
            />
          </button>

          <button
            type="button"
            onClick={() => onCreateBlank(sizeFilter === 'all' ? 'A4' : sizeFilter)}
            className="ck-cyan-cta flex flex-col justify-between gap-2 rounded-2xl px-5 py-4 text-left shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/30 text-[#042433]">
              <PlusSquare className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-[#042433]">
                Buat Kosong / Blank
              </p>
              <p className="text-xs font-semibold text-[#042433]/80">
                Mulai desain baru dari kanvas bersih
              </p>
            </div>
          </button>
        </section>

        {/* Lanjutin Proyek Terakhir */}
        {lastDraft && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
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
              onClick={() => onResumeDraft(lastDraft)}
              className="ck-card flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition-colors hover:border-[#FACC15]/70 cursor-pointer"
            >
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0C1324] border border-[#23304D]">
                {lastDraft.thumbnailUrl ? (
                  <img
                    src={lastDraft.thumbnailUrl}
                    alt={lastDraft.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <FileText className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-white">
                  {lastDraft.name}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Terakhir diedit · {lastDraft.ratioId} ·{' '}
                  {new Date(lastDraft.updatedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#FACC15]"
                    style={{ width: `${lastDraft.progress || (lastDraft.status === 'done' ? 100 : 70)}%` }}
                  />
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#FACC15] px-3 py-1.5 text-xs font-extrabold text-[#080D18]">
                Lanjut Edit
              </span>
            </button>
          </section>
        )}

        {/* Favorit */}
        {favoriteTemplates.length > 0 && !debouncedQuery && (
          <section className="space-y-2.5">
            <h2 className="font-display text-base font-extrabold text-white">Favorit</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {favoriteTemplates.slice(0, 4).map((tpl) => renderTemplateCard(tpl, 'fav'))}
            </div>
          </section>
        )}

        {/* Terakhir Dipakai */}
        {recentTemplates.length > 0 && !debouncedQuery && (
          <section className="space-y-2.5">
            <h2 className="font-display text-base font-extrabold text-white">
              Terakhir Dipakai
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {recentTemplates.slice(0, 4).map((tpl) => renderTemplateCard(tpl, 'rec'))}
            </div>
          </section>
        )}

        {/* Template Populer */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#FACC15]" />
              <h2 className="font-display text-base font-extrabold text-white">
                {debouncedQuery || sizeFilter !== 'all' ? 'Hasil Pencarian' : 'Template Populer'}
              </h2>
              <span className="text-xs font-medium text-slate-400 tabular-nums">
                · {filteredTemplates.length.toLocaleString('id-ID')} template
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenGallery('all', searchInput)}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer whitespace-nowrap"
            >
              Lihat Semua
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {popularTemplates.length === 0 ? (
            <div className="ck-card rounded-2xl p-6 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Template tidak ditemukan untuk kata kunci tersebut.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSizeFilter('all');
                }}
                className="mt-3 rounded-lg bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#080D18] cursor-pointer"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {popularTemplates.map((tpl) => renderTemplateCard(tpl, 'pop'))}
            </div>
          )}

          {popularTemplates.length < filteredTemplates.length && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 8)}
                className="rounded-xl border border-[#23304D] bg-[#131B2E] px-5 py-2 text-xs font-bold text-[#FACC15] hover:border-[#FACC15] cursor-pointer"
              >
                Muat Lebih Banyak
              </button>
            </div>
          )}
        </section>

        {/* Kategori Template (exact counts + total 1.116+ + Banner/Stiker direct to Edit Gambar) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Kategori Template
              </h2>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Total {visibleCatalog.length.toLocaleString('id-ID')} template siap edit HD
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllCats((s) => !s)}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer whitespace-nowrap"
            >
              {showAllCats ? 'Ringkas' : 'Lihat Semua'}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
            {(showAllCats ? categoryCounts : categoryCounts.slice(0, 8)).map((cat) => {
              const vis = CATEGORY_VISUALS[cat.id] || {
                icon: FileText,
                bg: 'bg-slate-700/40',
                color: 'text-slate-200',
              };
              const Icon = vis.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenGallery(cat.id)}
                  className="ck-card flex flex-col items-start gap-2 rounded-2xl p-3 text-left transition-colors hover:border-[#22D3EE]/70 cursor-pointer"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${vis.bg} ${vis.color}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 w-full">
                    <p className="truncate text-xs font-extrabold text-white">{cat.label}</p>
                    <p className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                      {cat.label} • {cat.count} template
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Banner / Spanduk & Stiker Label go directly into Edit Gambar tool */}
            <button
              type="button"
              onClick={() => onOpenImageToolMode('banner')}
              className="ck-card flex flex-col items-start gap-2 rounded-2xl p-3 text-left transition-colors hover:border-[#FACC15]/70 cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
                <ImagePlus className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 w-full">
                <p className="truncate text-xs font-extrabold text-white">Banner / Spanduk</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Buka di Edit Gambar</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenImageToolMode('stiker')}
              className="ck-card flex flex-col items-start gap-2 rounded-2xl p-3 text-left transition-colors hover:border-[#22D3EE]/70 cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
                <Sticker className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 w-full">
                <p className="truncate text-xs font-extrabold text-white">Stiker Label</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Buka di Edit Gambar</p>
              </div>
            </button>
          </div>
        </section>
      </main>

      {/* Preview Example Modal (Lihat Contoh) */}
      {previewTpl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="ck-card w-full max-w-md rounded-2xl p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-extrabold text-white">
                  {previewTpl.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {previewTpl.categoryLabel} · {previewTpl.defaultRatio}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                aria-label="Tutup pratinjau"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mx-auto max-w-[280px] overflow-hidden rounded-xl border border-[#23304D]">
              <PosterCanvas
                templateId={previewTpl.layoutId}
                ratio={resolveAspectRatio(previewTpl.defaultRatio, 'portrait')}
                palette={resolvePalette(previewTpl.defaultPaletteId, false, '#FACC15')}
                brand={brand}
                content={previewTpl.defaultContent}
                renderScale={1}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleFavoriteTemplate(previewTpl.id);
                }}
                className="flex-1 rounded-xl border border-[#23304D] bg-[#0C1324] px-3 py-2.5 text-xs font-bold text-white hover:border-rose-400 cursor-pointer"
              >
                {favoriteTemplateIds.includes(previewTpl.id)
                  ? 'Hapus Favorit'
                  : 'Tambah ke Favorit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewTpl;
                  setPreviewTpl(null);
                  onSelectTemplate(chosen);
                }}
                className="ck-yellow-cta flex-1 rounded-xl px-3 py-2.5 text-xs font-extrabold cursor-pointer"
              >
                Pakai Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
