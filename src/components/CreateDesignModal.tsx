import { useEffect, useState } from 'react';
import { Printer, Smartphone, X } from 'lucide-react';
import { ASPECT_RATIOS } from '../data/presets';
import { AspectRatioId, PosterOrientation } from '../types';

interface CreateDesignModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (ratioId: AspectRatioId, orientation: PosterOrientation) => void;
}

export function CreateDesignModal({ open, onClose, onCreate }: CreateDesignModalProps) {
  const [group, setGroup] = useState<'digital' | 'print'>('digital');
  const [orientation, setOrientation] = useState<PosterOrientation>('portrait');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const list = ASPECT_RATIOS.filter((r) => r.group === group);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Buat desain baru"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Buat Desain Baru
            </h2>
            <p className="text-xs text-slate-500">
              Pilih ukuran poster digital (px) atau cetak seri A (cm)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-6 py-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setGroup('digital')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                group === 'digital'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Digital & Medsos (px)
            </button>
            <button
              type="button"
              onClick={() => setGroup('print')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                group === 'print'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Seri A (cm)
            </button>
          </div>

          {group === 'print' && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  orientation === 'portrait'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Tegak
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  orientation === 'landscape'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Melebar
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2 max-h-[60vh] overflow-y-auto thin-scroll">
          {list.map((ar) => {
            const isFlipped = group === 'print' && orientation === 'landscape';
            const rw = isFlipped ? ar.height : ar.width;
            const rh = isFlipped ? ar.width : ar.height;
            const sizeLabel =
              isFlipped && ar.cmWidth && ar.cmHeight
                ? `${String(ar.cmHeight).replace('.', ',')} × ${String(ar.cmWidth).replace('.', ',')} cm`
                : ar.sizeText;
            const maxDim = Math.max(rw, rh);
            const boxW = Math.max(16, Math.round((rw / maxDim) * 44));
            const boxH = Math.max(14, Math.round((rh / maxDim) * 44));

            return (
              <button
                key={ar.id}
                type="button"
                onClick={() => {
                  onCreate(ar.id, ar.canFlipOrientation ? orientation : 'portrait');
                  onClose();
                }}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-teal-600 hover:bg-teal-50/40 transition-colors cursor-pointer"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  <span
                    className="block rounded-[3px] border-2 border-teal-700 bg-teal-600/15"
                    style={{ width: `${boxW}px`, height: `${boxH}px` }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">{ar.label}</p>
                  <p className="font-mono text-xs font-medium text-teal-700 tabular-nums">
                    {sizeLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 truncate">{ar.usage}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
