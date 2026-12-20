import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Download,
  FilePlus2,
  Home,
  Maximize2,
  Play,
  Redo2,
  RotateCcw,
  Share2,
  Undo2,
  X,
} from 'lucide-react';
import { ASPECT_RATIOS } from '../data/presets';
import { AspectRatioId, AspectRatioPreset, PosterOrientation } from '../types';

interface EditorHeaderProps {
  title: string;
  ratio: AspectRatioPreset;
  orientation: PosterOrientation;
  pageCount: number;
  canUndo: boolean;
  canRedo: boolean;
  isSaving: boolean;
  isCopying: boolean;
  isExporting: boolean;
  onGoHome: () => void;
  onOpenCreateModal: () => void;
  onChangeTitle: (next: string) => void;
  onChangeRatio: (id: AspectRatioId) => void;
  onChangeOrientation: (orientation: PosterOrientation) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSaveDraft: () => void;
  onResetContent: () => void;
  onCopyPng: () => void;
  onOpenPresent: () => void;
  onExport: (format: 'png' | 'jpeg', scale: 1 | 2, scope: 'current' | 'all') => void;
}

export function EditorHeader({
  title,
  ratio,
  orientation,
  pageCount,
  canUndo,
  canRedo,
  isSaving,
  isCopying,
  isExporting,
  onGoHome,
  onOpenCreateModal,
  onChangeTitle,
  onChangeRatio,
  onChangeOrientation,
  onUndo,
  onRedo,
  onSaveDraft,
  onResetContent,
  onCopyPng,
  onOpenPresent,
  onExport,
}: EditorHeaderProps) {
  const [openMenu, setOpenMenu] = useState<'file' | 'resize' | 'share' | null>(null);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [exportScale, setExportScale] = useState<1 | 2>(2);
  const [exportScope, setExportScope] = useState<'current' | 'all'>('current');
  const barRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onClickOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  return (
    <header
      ref={barRef}
      className="glass-bar relative z-40 flex h-[56px] shrink-0 items-center justify-between gap-3 border-b px-3 sm:px-4"
    >
      {/* Left controls: Home, File, Resize, Undo/Redo */}
      <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Kembali ke Beranda"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Home className="h-4 w-4 text-teal-700" />
          <span className="hidden sm:inline font-display text-sm">Beranda</span>
        </button>

        {/* File Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
            className={`inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              openMenu === 'file'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            File
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {openMenu === 'file' && (
            <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenCreateModal();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <FilePlus2 className="h-4 w-4 text-slate-500" />
                Buat desain baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onSaveDraft();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Bookmark className="h-4 w-4 text-slate-500" />
                  Simpan proyek
                </span>
                <span className="font-mono text-[10px] text-slate-400">Ctrl+S</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onResetContent();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-slate-500" />
                Reset halaman ini
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onExport('png', 2, 'current');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-teal-700 hover:bg-teal-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Unduh PNG HD (2×)
              </button>
            </div>
          )}
        </div>

        {/* Resize / Ubah Ukuran Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'resize' ? null : 'resize')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              openMenu === 'resize'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden md:inline">Ubah Ukuran</span>
            <span className="md:hidden font-mono">{ratio.id}</span>
          </button>

          {openMenu === 'resize' && (
            <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Ubah Ukuran Kanvas</span>
                <button
                  type="button"
                  onClick={() => setOpenMenu(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  aria-label="Tutup ukuran"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {ratio.canFlipOrientation && (
                <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => onChangeOrientation('portrait')}
                    className={`rounded-md py-1 text-[11px] font-semibold cursor-pointer ${
                      orientation === 'portrait'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Tegak (Portrait)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeOrientation('landscape')}
                    className={`rounded-md py-1 text-[11px] font-semibold cursor-pointer ${
                      orientation === 'landscape'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Melebar (Landscape)
                  </button>
                </div>
              )}

              <div className="max-h-72 space-y-2.5 overflow-y-auto thin-scroll pr-1">
                <div>
                  <p className="mb-1 px-1 text-[10px] font-bold text-slate-400 uppercase">
                    Digital & Medsos (px)
                  </p>
                  <div className="space-y-0.5">
                    {ASPECT_RATIOS.filter((a) => a.group === 'digital').map((ar) => (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => {
                          onChangeRatio(ar.id);
                          setOpenMenu(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                          ratio.id === ar.id
                            ? 'bg-teal-50 font-bold text-teal-800'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="truncate">{ar.label}</span>
                        <span className="ml-2 font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                          {ar.sizeText}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-2">
                  <p className="mb-1 px-1 text-[10px] font-bold text-slate-400 uppercase">
                    Cetak Seri A (cm)
                  </p>
                  <div className="space-y-0.5">
                    {ASPECT_RATIOS.filter((a) => a.group === 'print').map((ar) => (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => {
                          onChangeRatio(ar.id);
                          setOpenMenu(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                          ratio.id === ar.id
                            ? 'bg-teal-50 font-bold text-teal-800'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="truncate">{ar.label}</span>
                        <span className="ml-2 font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                          {ar.sizeText}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <span className="hidden sm:inline-block h-5 w-px bg-slate-200 mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Urungkan (Ctrl+Z)"
          aria-label="Urungkan"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer shrink-0"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Ulangi (Ctrl+Y)"
          aria-label="Ulangi"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer shrink-0"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* Center: Inline Editable Design Title */}
      <div className="hidden lg:flex flex-1 max-w-sm items-center justify-center px-2">
        <input
          type="text"
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          aria-label="Nama desain"
          placeholder="Desain tanpa judul"
          className="w-full rounded-md border border-transparent bg-transparent px-2.5 py-1 text-center text-sm font-semibold text-slate-800 hover:border-slate-200 focus:border-teal-600 focus:bg-slate-50 focus:outline-none truncate"
        />
      </div>

      {/* Right actions: Save, Present, Share/Download */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={isSaving}
          title="Simpan ke Proyek (Ctrl+S)"
          className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Menyimpan...' : 'Simpan'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPresent}
          title="Tampilkan layar penuh"
          aria-label="Mode presentasi"
          className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Presentasi</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'share' ? null : 'share')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Bagikan</span>
          </button>

          {openMenu === 'share' && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Unduh & Bagikan</h3>
                <button
                  type="button"
                  onClick={() => setOpenMenu(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  aria-label="Tutup bagikan"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Format File
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setExportFormat('png')}
                    className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                      exportFormat === 'png'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    PNG (Tajam)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportFormat('jpeg')}
                    className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                      exportFormat === 'jpeg'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    JPG (Ringan)
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Kualitas Resolusi
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setExportScale(2)}
                    className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                      exportScale === 2
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    2× HD Cetak
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportScale(1)}
                    className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                      exportScale === 1
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    1× Standar
                  </button>
                </div>
                <p className="mt-1 font-mono text-[10px] text-slate-500 tabular-nums">
                  {ratio.width * exportScale} × {ratio.height * exportScale} px · {ratio.sizeText}
                </p>
              </div>

              {pageCount > 1 && (
                <div>
                  <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                    Pilih Halaman
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setExportScope('current')}
                      className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                        exportScope === 'current'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      Halaman ini
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportScope('all')}
                      className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                        exportScope === 'all'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      Semua ({pageCount})
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isExporting}
                onClick={() => {
                  setOpenMenu(null);
                  onExport(exportFormat, exportScale, pageCount > 1 ? exportScope : 'current');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                {isExporting
                  ? 'Memproses...'
                  : `Unduh ${exportFormat.toUpperCase()}${exportScope === 'all' && pageCount > 1 ? ` (${pageCount} hal)` : ''}`}
              </button>

              <button
                type="button"
                disabled={isCopying}
                onClick={() => {
                  onCopyPng();
                  setOpenMenu(null);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                {isCopying ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {isCopying ? 'Disalin!' : 'Salin Gambar ke Clipboard'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
