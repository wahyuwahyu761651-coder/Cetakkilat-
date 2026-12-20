import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AspectRatioPreset, BrandKit, DesignPage } from '../types';
import { resolvePalette } from '../data/presets';
import { PosterCanvas } from './PosterCanvas';

interface PresentModalProps {
  open: boolean;
  pages: DesignPage[];
  initialIndex: number;
  ratio: AspectRatioPreset;
  brand: BrandKit;
  onClose: () => void;
}

export function PresentModal({
  open,
  pages,
  initialIndex,
  ratio,
  brand,
  onClose,
}: PresentModalProps) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, pages.length - 1)));
  }, [open, initialIndex, pages.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(pages.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pages.length, onClose]);

  if (!open || pages.length === 0) return null;

  const page = pages[index] || pages[0];
  const palette = brand.lockBrand
    ? resolvePalette(brand.defaultPaletteId, brand.useCustomPrimary, brand.customPrimary)
    : resolvePalette(page.paletteId, page.useCustomPrimary, page.customPrimary);

  const isWide = ratio.width > ratio.height;
  const maxWidth = isWide ? 'max-w-[92vw] max-h-[80vh]' : ratio.id === '9:16' ? 'max-w-[380px]' : 'max-w-[540px]';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Mode presentasi poster"
    >
      <div className="flex items-center justify-between px-6 py-4">
        <div className="text-sm font-medium text-slate-300 truncate max-w-[60vw]">
          {page.content.title || 'Desain Poster'}
          <span className="ml-3 font-mono text-xs text-slate-400 tabular-nums">
            {index + 1} / {pages.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
        >
          <X className="h-4 w-4" />
          Keluar
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-14 pb-10">
        {pages.length > 1 && (
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            aria-label="Halaman sebelumnya"
            className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div className={`w-full ${maxWidth} overflow-hidden rounded-md shadow-2xl`}>
          <PosterCanvas
            templateId={page.layoutId}
            ratio={ratio}
            palette={palette}
            brand={brand}
            content={page.content}
            renderScale={2}
          />
        </div>

        {pages.length > 1 && (
          <button
            type="button"
            disabled={index >= pages.length - 1}
            onClick={() => setIndex((i) => Math.min(pages.length - 1, i + 1))}
            aria-label="Halaman berikutnya"
            className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
