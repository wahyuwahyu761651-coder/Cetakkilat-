import { ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';
import {
  ASPECT_RATIOS,
  COLOR_PALETTES,
  DEFAULT_BRAND_KIT,
  POSTER_TEMPLATES,
  resolvePalette,
} from '../data/presets';
import { BrandKit } from '../types';
import { PosterCanvas } from './PosterCanvas';

interface BrandSettingsProps {
  brand: BrandKit;
  onChange: (next: BrandKit) => void;
  onNotify: (msg: string) => void;
}

export function BrandSettings({ brand, onChange, onNotify }: BrandSettingsProps) {
  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify('Ukuran logo maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({ ...brand, logoDataUrl: String(reader.result) });
      onNotify('Logo sekolah berhasil dipasang.');
    };
    reader.readAsDataURL(file);
  };

  const previewTemplate =
    POSTER_TEMPLATES.find((t) => t.id === 'pengumuman_resmi') || POSTER_TEMPLATES[0];
  const previewPalette = resolvePalette(
    brand.defaultPaletteId,
    brand.useCustomPrimary,
    brand.customPrimary
  );

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8 pb-32">
      <div className="glass-panel rounded-3xl p-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Brand Sekolah Terkunci
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Atur sekali untuk seluruh divisi OSIS, guru, dan koperasi. Setiap poster baru akan otomatis mengikuti logo, warna resmi, dan tautan verifikasi sekolah.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onChange(DEFAULT_BRAND_KIT);
            onNotify('Brand sekolah dikembalikan ke contoh awal.');
          }}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Reset Default
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="glass-panel lg:col-span-7 space-y-6 rounded-3xl p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kunci Warna di Semua Template
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Saat aktif, seluruh poster di galeri dan editor memakai palet resmi sekolah.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={brand.lockBrand}
              onClick={() => onChange({ ...brand, lockBrand: !brand.lockBrand })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                brand.lockBrand ? 'bg-blue-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  brand.lockBrand ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="school-name" className="block text-sm font-semibold text-slate-800">
                Nama Sekolah / Instansi
              </label>
              <input
                id="school-name"
                type="text"
                value={brand.schoolName}
                onChange={(e) => onChange({ ...brand, schoolName: e.target.value })}
                placeholder="Contoh: SMAN 1 Nusantara"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="school-subtitle" className="block text-sm font-semibold text-slate-800">
                Kota / Subjudul
              </label>
              <input
                id="school-subtitle"
                type="text"
                value={brand.schoolSubtitle}
                onChange={(e) => onChange({ ...brand, schoolSubtitle: e.target.value })}
                placeholder="Kota Bandung · Terakreditasi A"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Logo Resmi Sekolah
            </span>
            <p className="mt-0.5 text-xs text-slate-500">
              PNG transparan atau JPG (maks. 2 MB). Jika kosong, poster menampilkan monogram inisial otomatis.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {brand.logoDataUrl ? (
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <img
                    src={brand.logoDataUrl}
                    alt="Logo sekolah"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded object-contain bg-white p-1 border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ ...brand, logoDataUrl: null })}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Hapus Logo
                  </button>
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm font-bold text-slate-500">
                  {brand.schoolName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() || '')
                    .join('') || 'SK'}
                </div>
              )}

              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer">
                <Upload className="h-4 w-4 text-slate-600" />
                <span>{brand.logoDataUrl ? 'Ganti Logo' : 'Unggah Logo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleLogoUpload}
                />
              </label>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Palet Warna Resmi Default
            </span>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {COLOR_PALETTES.map((pal) => {
                const selected = !brand.useCustomPrimary && brand.defaultPaletteId === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...brand,
                        defaultPaletteId: pal.id,
                        useCustomPrimary: false,
                      })
                    }
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'border-blue-700 bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-md border border-black/10"
                      style={{ backgroundColor: pal.primary }}
                    />
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {pal.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <label htmlFor="brand-custom-color" className="text-xs font-semibold text-slate-700">
                Atau warna kustom:
              </label>
              <input
                id="brand-custom-color"
                type="color"
                value={brand.customPrimary}
                onChange={(e) =>
                  onChange({
                    ...brand,
                    customPrimary: e.target.value,
                    useCustomPrimary: true,
                  })
                }
                className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              />
              <span className="font-mono text-xs text-slate-600 uppercase tabular-nums">
                {brand.useCustomPrimary ? brand.customPrimary : 'Mengikuti palet'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <label htmlFor="verify-base" className="block text-sm font-semibold text-slate-800">
              Domain Dasar QR Verifikasi Anti-Hoaks
            </label>
            <input
              id="verify-base"
              type="url"
              value={brand.defaultVerifyBase}
              onChange={(e) => onChange({ ...brand, defaultVerifyBase: e.target.value })}
              placeholder="https://cek-resmi.sekolah.id/SMAN1-BDG"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Tersimpan otomatis di perangkat ini (lokal, hemat kuota, tanpa perlu login).
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-slate-200 studio-grid-bg p-6">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Pratinjau Surat Resmi</span>
              <span className="font-mono tabular-nums">1080 × 1350</span>
            </div>
            <div className="mx-auto max-w-[340px] overflow-hidden rounded-lg shadow-lg">
              <PosterCanvas
                templateId={previewTemplate.layoutId}
                ratio={ASPECT_RATIOS.find((r) => r.id === '4:5') || ASPECT_RATIOS[1]}
                palette={previewPalette}
                brand={brand}
                content={{
                  ...previewTemplate.defaultContent,
                  qrCodeValue: `${brand.defaultVerifyBase}/se-118-2026`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
