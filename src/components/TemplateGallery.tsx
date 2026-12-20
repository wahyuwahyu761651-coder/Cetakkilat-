import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Heart, Search } from 'lucide-react';
import {
  POSTER_TEMPLATES,
  TEMPLATE_CATEGORIES,
  resolveAspectRatio,
  resolvePalette,
} from '../data/presets';
import { BrandKit, ColorPalette, TemplateCategory, TemplateDefinition } from '../types';
import { PosterCanvas } from './PosterCanvas';
import { AppHeaderBar } from './AppHeaderBar';

interface TemplateGalleryProps {
  brand: BrandKit;
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  activeTemplateId: string;
  initialCategory?: TemplateCategory;
  initialQuery?: string;
  favoriteTemplateIds: string[];
  onToggleFavoriteTemplate: (id: string) => void;
  onSelectTemplate: (template: TemplateDefinition) => void;
  onBackHome: () => void;
  onOpenProfile: () => void;
}

const HIDDEN_WORDS = ['kartu', 'nota', 'invoice'];

function LazyTemplatePreview({
  tpl,
  brand,
  palette,
}: {
  tpl: TemplateDefinition;
  brand: BrandKit;
  palette: ColorPalette;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '220px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const previewRatio = resolveAspectRatio(tpl.defaultRatio, 'portrait');

  return (
    <div ref={ref} className="w-full overflow-hidden rounded-xl bg-[#0B1120]">
      {visible ? (
        <PosterCanvas
          templateId={tpl.layoutId}
          ratio={previewRatio}
          palette={palette}
          brand={brand}
          renderScale={1}
          content={{
            ...tpl.defaultContent,
            qrCodeValue: `https://cetakkilat.netlify.app/?template=${tpl.id}`,
          }}
        />
      ) : (
        <div
          style={{
            aspectRatio: `${previewRatio.width} / ${previewRatio.height}`,
            backgroundColor: palette.primary,
          }}
          className="flex items-end p-3"
        >
          <span className="font-display text-xs font-bold text-white leading-tight line-clamp-2">
            {tpl.name}
          </span>
        </div>
      )}
    </div>
  );
}

export function TemplateGallery({
  brand,
  avatarDataUrl,
  manualOffline,
  isOnline,
  activeTemplateId,
  initialCategory = 'all',
  initialQuery = '',
  favoriteTemplateIds,
  onToggleFavoriteTemplate,
  onSelectTemplate,
  onBackHome,
  onOpenProfile,
}: TemplateGalleryProps) {
  const PAGE_SIZE = 16;
  const [category, setCategory] = useState<TemplateCategory>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [sizeFilter, setSizeFilter] = useState<'all' | 'digital' | 'print'>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => setCategory(initialCategory), [initialCategory]);
  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 240);
    return () => window.clearTimeout(t);
  }, [query]);
  useEffect(() => setVisibleCount(PAGE_SIZE), [category, sizeFilter, debouncedQuery]);

  const cleanCategories = useMemo(
    () =>
      TEMPLATE_CATEGORIES.filter(
        (c) => !HIDDEN_WORDS.some((w) => c.label.toLowerCase().includes(w))
      ),
    []
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return POSTER_TEMPLATES.filter((t) => {
      const hayAll = `${t.category} ${t.categoryLabel} ${t.name}`.toLowerCase();
      if (HIDDEN_WORDS.some((w) => hayAll.includes(w))) return false;
      if (category !== 'all' && t.category !== category) return false;
      const isPrint = ['A4', 'F4', 'A3', 'A2', 'A1', 'A0'].includes(t.defaultRatio);
      if (sizeFilter === 'print' && !isPrint) return false;
      if (sizeFilter === 'digital' && isPrint) return false;
      if (!q) return true;
      return `${t.name} ${t.shortDesc} ${t.categoryLabel} ${t.defaultContent.title}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, sizeFilter, debouncedQuery]);

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle={`Katalog ${filtered.length.toLocaleString('id-ID')} template`}
        onGoHome={onBackHome}
        onOpenProfile={onOpenProfile}
        leftSlot={
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Kembali ke Beranda"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        }
      />

      <main className="mx-auto max-w-6xl space-y-4 px-4 pt-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dari 1.116+ template..."
              className="w-full rounded-xl border border-[#23304D] bg-[#131B2E] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#FACC15]"
            />
          </div>
          <div className="flex gap-1.5">
            {([
              ['all', 'Semua'],
              ['print', 'Cetak A/F4'],
              ['digital', 'Digital'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSizeFilter(id)}
                className={`rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  sizeFilter === id
                    ? 'bg-[#22D3EE] text-[#042433]'
                    : 'border border-[#23304D] bg-[#131B2E] text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {cleanCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                category === c.id
                  ? 'bg-[#FACC15] text-[#080D18]'
                  : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.slice(0, visibleCount).map((tpl) => {
            const pal = resolvePalette(tpl.defaultPaletteId, false, '#FACC15');
            const isFav = favoriteTemplateIds.includes(tpl.id);
            const active = activeTemplateId === tpl.id;
            return (
              <article
                key={tpl.id}
                className={`ck-card flex flex-col gap-2.5 rounded-2xl p-2.5 transition-colors ${
                  active ? 'border-[#FACC15]' : 'hover:border-[#22D3EE]/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="text-left cursor-pointer"
                >
                  <LazyTemplatePreview tpl={tpl} brand={brand} palette={pal} />
                </button>
                <div className="flex items-start justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-extrabold text-white">{tpl.name}</h3>
                    <p className="text-[10px] text-slate-400">
                      {tpl.categoryLabel} · {tpl.defaultRatio}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteTemplate(tpl.id)}
                    aria-label={isFav ? 'Hapus Favorit' : 'Tambah ke Favorit'}
                    className={`rounded-lg p-1 shrink-0 cursor-pointer ${
                      isFav ? 'text-rose-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-400' : ''}`} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="ck-yellow-cta w-full rounded-xl py-2 text-xs font-extrabold cursor-pointer"
                >
                  Pakai Template
                </button>
              </article>
            );
          })}
        </div>

        {visibleCount < filtered.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="rounded-xl border border-[#23304D] bg-[#131B2E] px-6 py-2.5 text-xs font-extrabold text-[#FACC15] hover:border-[#FACC15] cursor-pointer"
            >
              Muat Lebih Banyak ({(filtered.length - visibleCount).toLocaleString('id-ID')} tersisa)
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
