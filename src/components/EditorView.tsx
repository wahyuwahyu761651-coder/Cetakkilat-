import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crop,
  Download,
  Frame,
  Image as ImageIcon,
  Layers,
  Palette,
  Printer,
  RotateCcw,
  Save,
  Sliders,
  Smile,
  Sparkles,
  Type,
  Undo2,
  Redo2,
  Upload,
  X,
} from 'lucide-react';
import {
  AspectRatioId,
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  CropRatioId,
  DesignPage,
  FrameStyleId,
  ImageEditToolMode,
  OverlayLayer,
  PosterContent,
  PosterOrientation,
  TemplateDefinition,
} from '../types';
import { compressImageFile } from '../utils/imageCompress';
import { UploadedPhotoItem } from '../utils/storage';
import { AppHeaderBar } from './AppHeaderBar';
import { PosterCanvas } from './PosterCanvas';
import { EditorWorkspace } from './EditorWorkspace';
import { ReferenceBirthdayPoster } from './ReferencePosters';

type QuickTool =
  | 'teks'
  | 'foto'
  | 'stiker'
  | 'bingkai'
  | 'crop'
  | 'latar'
  | 'ukuran'
  | 'layer'
  | null;

const STICKER_PRESETS = [
  '🎉 PESTA',
  '⭐ SPESIAL',
  '🔥 PROMO',
  '✔ RESMI',
  '💯 HD',
  '⚡ KILAT',
  '🎈 ULTAH',
  '👑 VIP',
];

const BG_COLOR_PRESETS = [
  { id: 'navy', label: 'Navy Pesta', hex: '#0C1E3E' },
  { id: 'merah', label: 'Merah Pas Foto', hex: '#DC2626' },
  { id: 'biru', label: 'Biru Pas Foto', hex: '#2563EB' },
  { id: 'putih', label: 'Putih Bersih', hex: '#FFFFFF' },
  { id: 'kuning', label: 'Kuning Kilat', hex: '#FACC15' },
  { id: 'hijau', label: 'Hijau Emerald', hex: '#059669' },
];

const FRAME_OPTIONS: { id: FrameStyleId; label: string }[] = [
  { id: 'none', label: 'Tanpa Bingkai' },
  { id: 'minimal', label: 'Minimalis Putih' },
  { id: 'gold', label: 'Bingkai Emas' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'double', label: 'Garis Ganda' },
  { id: 'shadow', label: 'Bayangan Tebal' },
];

const CROP_OPTIONS: { id: CropRatioId; label: string; ratio: string; dim: [number, number] }[] = [
  { id: '2x3', label: 'Pas Foto 2×3', ratio: '2 / 3', dim: [600, 900] },
  { id: '3x4', label: 'Pas Foto 3×4', ratio: '3 / 4', dim: [600, 800] },
  { id: '4x6', label: 'Pas Foto 4×6', ratio: '4 / 6', dim: [800, 1200] },
  { id: '1:1', label: 'Persegi 1:1', ratio: '1 / 1', dim: [1080, 1080] },
  { id: '4:5', label: 'Feed 4:5', ratio: '4 / 5', dim: [1080, 1350] },
  { id: '9:16', label: 'Story 9:16', ratio: '9 / 16', dim: [1080, 1920] },
  { id: '16:9', label: 'Banner 16:9', ratio: '16 / 9', dim: [1280, 720] },
];

const SIZE_PRESETS: { id: AspectRatioId; label: string; dim: string }[] = [
  { id: 'A4', label: 'A4', dim: '210 × 297 mm' },
  { id: 'F4', label: 'F4 / Folio', dim: '215 × 330 mm' },
  { id: 'A3', label: 'A3', dim: '297 × 420 mm' },
  { id: '1:1', label: 'Persegi', dim: '1080 × 1080' },
  { id: '4:5', label: 'Feed IG', dim: '1080 × 1350' },
  { id: '9:16', label: 'Story', dim: '1080 × 1920' },
];

interface EditorViewProps {
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  mode: 'poster' | 'image';
  imageToolMode: ImageEditToolMode;
  useRefBirthdayPoster: boolean;
  uploadedOwnImageUrl: string | null;
  projectTitle: string;
  lastSavedAt: string | null;
  template: TemplateDefinition;
  ratio: AspectRatioPreset;
  orientation: PosterOrientation;
  palette: ColorPalette;
  paletteId: string;
  useCustomPrimary: boolean;
  customPrimary: string;
  brand: BrandKit;
  content: PosterContent;
  pages: DesignPage[];
  activePageIndex: number;
  uploadedPhotos: UploadedPhotoItem[];
  selectedLayerId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  isExporting: boolean;
  isSaving: boolean;
  onGoBack: () => void;
  onOpenProfile: () => void;
  onOpenAlarm: () => void;
  onSwitchMode: (mode: 'poster' | 'image') => void;
  onSwitchRefBirthday: (useRefPoster: boolean) => void;
  onSetUploadedOwnImage: (dataUrl: string | null) => void;
  onChangeTitle: (t: string) => void;
  onChangeRatio: (id: AspectRatioId) => void;
  onSelectLayer: (id: string | null) => void;
  onSelectTemplate: (tpl: TemplateDefinition) => void;
  onAddTemplateAsPage: (tpl: TemplateDefinition) => void;
  onChangePalette: (id: string, useCustom: boolean, customHex?: string) => void;
  onUnlockBrand: () => void;
  onToggleLockBrand: () => void;
  onOpenBrandSettings: () => void;
  onChangeContent: (patch: Partial<PosterContent>) => void;
  onAddUploadedPhoto: (item: UploadedPhotoItem) => void;
  onRemoveUploadedPhoto: (id: string) => void;
  onSelectPage: (idx: number) => void;
  onAddBlankPage: () => void;
  onDuplicatePage: (idx: number) => void;
  onDeletePage: (idx: number) => void;
  onMovePage: (idx: number, dir: 'prev' | 'next') => void;
  onUndo: () => void;
  onRedo: () => void;
  onSaveDraft: () => void;
  onExportHD: () => void;
  onOpenPresent: () => void;
  onNotify: (msg: string) => void;
}

export function EditorView(props: EditorViewProps) {
  const {
    avatarDataUrl,
    manualOffline,
    isOnline,
    mode,
    imageToolMode,
    useRefBirthdayPoster,
    uploadedOwnImageUrl,
    projectTitle,
    lastSavedAt,
    template,
    ratio,
    palette,
    paletteId,
    useCustomPrimary,
    customPrimary,
    brand,
    content,
    pages,
    activePageIndex,
    uploadedPhotos,
    selectedLayerId,
    canUndo,
    canRedo,
    isExporting,
    isSaving,
    onGoBack,
    onOpenProfile,
    onOpenAlarm,
    onSwitchMode,
    onSwitchRefBirthday,
    onSetUploadedOwnImage,
    onChangeTitle,
    onChangeRatio,
    onSelectLayer,
    onSelectTemplate,
    onAddTemplateAsPage,
    onChangePalette,
    onUnlockBrand,
    onToggleLockBrand,
    onOpenBrandSettings,
    onChangeContent,
    onAddUploadedPhoto,
    onRemoveUploadedPhoto,
    onSelectPage,
    onAddBlankPage,
    onDuplicatePage,
    onDeletePage,
    onMovePage,
    onUndo,
    onRedo,
    onSaveDraft,
    onExportHD,
    onOpenPresent,
    onNotify,
  } = props;

  const [quickTool, setQuickTool] = useState<QuickTool>('teks');
  const [showFullStudio, setShowFullStudio] = useState(false);

  // Reference 3 Birthday Invitation live state
  const [refTitle, setRefTitle] = useState('Undangan Ulang Tahun');
  const [refName, setRefName] = useState('Nabila Putri');
  const [refAge, setRefAge] = useState('Yang ke-7 Tahun');
  const [refDate, setRefDate] = useState('Sabtu, 14 Juni 2025');
  const [refTime, setRefTime] = useState('Pukul 15.00 WIB');
  const [refLoc, setRefLoc] = useState('Jl. Mawar Indah No. 12, Bandung');
  const [refFrame, setRefFrame] = useState<string>('none');
  const [refStickers, setRefStickers] = useState<string[]>([]);
  const [refPhotoUrl, setRefPhotoUrl] = useState<string | null>(null);
  const [refBgColor, setRefBgColor] = useState('#0C1E3E');

  // Edit Gambar / Fotocopy / Pas Foto states
  const [imgBgColor, setImgBgColor] = useState('#2563EB');
  const [imgFrame, setImgFrame] = useState<FrameStyleId>('none');
  const [imgCrop, setImgCrop] = useState<CropRatioId>('3x4');
  const [imgOverlayText, setImgOverlayText] = useState(
    imageToolMode === 'banner'
      ? 'BANNER / SPANDUK PROMO'
      : imageToolMode === 'stiker'
        ? 'STIKER LABEL'
        : ''
  );
  const [imgTextColor, setImgTextColor] = useState('#FACC15');
  const [imgSticker, setImgSticker] = useState<string>('');
  const [imgBw, setImgBw] = useState(imageToolMode === 'fotocopy');
  const [imgBrightness, setImgBrightness] = useState(105);
  const [imgContrast, setImgContrast] = useState(imageToolMode === 'fotocopy' ? 135 : 105);
  const [imgScale, setImgScale] = useState(100);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const refPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCropMeta = useMemo(
    () => CROP_OPTIONS.find((c) => c.id === imgCrop) || CROP_OPTIONS[1],
    [imgCrop]
  );

  const handlePickOwnPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 1600, quality: 0.88 });
      onSetUploadedOwnImage(compressed);
      onSwitchMode('image');
      onNotify('Foto siap diedit, diprint, atau difotocopy.');
    } catch {
      onNotify('Gagal memuat gambar.');
    }
    e.target.value = '';
  };

  const handlePickRefPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 1080, quality: 0.88 });
      setRefPhotoUrl(compressed);
      onChangeContent({ photoDataUrl: compressed, showPhoto: true });
      onNotify('Foto pada poster berhasil diperbarui.');
    } catch {
      onNotify('Gagal memuat foto.');
    }
    e.target.value = '';
  };

  const handleAddStickerToPoster = (label: string) => {
    if (useRefBirthdayPoster) {
      setRefStickers((prev) => (prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label].slice(-3)));
      return;
    }
    const nextLayer: OverlayLayer = {
      id: `stk-${Date.now()}`,
      kind: 'badge',
      text: label,
      x: 0.5,
      y: 0.22,
      size: 38,
      color: '#080D18',
      bgColor: '#FACC15',
      useBg: true,
      rotation: -4,
      opacity: 1,
    };
    onChangeContent({
      layers: [...(content.layers || []), nextLayer],
    });
    onNotify(`Stiker "${label}" ditambahkan.`);
  };

  const exportRefBirthdayHD = async () => {
    const W = 1240;
    const H = 1754;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createRadialGradient(W / 2, H * 0.22, 40, W / 2, H * 0.5, H * 0.72);
    grad.addColorStop(0, '#1E3A6E');
    grad.addColorStop(0.55, refBgColor);
    grad.addColorStop(1, '#060E1E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Bokeh balloons
    const drawGlow = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    drawGlow(180, 180, 260, 'rgba(56,189,248,0.45)');
    drawGlow(W - 180, 190, 280, 'rgba(250,204,21,0.45)');
    drawGlow(190, H - 260, 260, 'rgba(245,158,11,0.3)');
    drawGlow(W - 190, H - 220, 250, 'rgba(34,211,238,0.32)');

    // Inner gold frame
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    ctx.textAlign = 'center';
    const firstWord = refTitle.split(' ')[0] || 'Undangan';
    const restWords = refTitle.split(' ').slice(1).join(' ') || 'Ulang Tahun';
    ctx.fillStyle = '#FDE047';
    ctx.font = 'italic 700 84px "Playfair Display", Georgia, serif';
    ctx.fillText(firstWord, W / 2, 260);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 112px "Playfair Display", Georgia, serif';
    ctx.fillText(restWords, W / 2, 390);
    ctx.fillStyle = '#67E8F9';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('UNTUK', W / 2, 475);
    ctx.fillStyle = '#FDE047';
    ctx.font = 'italic 700 104px "Playfair Display", Georgia, serif';
    ctx.fillText(refName, W / 2, 590);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 46px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(refAge, W / 2, 665);

    // Center photo circle
    const cx = W / 2;
    const cy = 960;
    const rad = 205;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.clip();
    if (refPhotoUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const s = Math.max((rad * 2) / img.width, (rad * 2) / img.height);
          ctx.drawImage(img, cx - (img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = refPhotoUrl;
      });
    }
    ctx.restore();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Event Box
    ctx.fillStyle = 'rgba(8, 18, 38, 0.85)';
    ctx.fillRect(140, 1280, W - 280, 290);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(140, 1280, W - 280, 290);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`📅  ${refDate}`, 200, 1365);
    ctx.fillStyle = '#67E8F9';
    ctx.fillText(`🕒  ${refTime}`, 200, 1445);
    ctx.fillStyle = '#FDE047';
    ctx.font = '600 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`📍  ${refLoc}`, 200, 1525);

    const url = canvas.toDataURL('image/png', 1);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cetakkilat-undangan-${refName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-HD.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Poster HD Tanpa Watermark berhasil diunduh!');
  };

  const buildEditedImageCanvas = async (): Promise<HTMLCanvasElement> => {
    const [cw, ch] = selectedCropMeta.dim;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.fillStyle = imgBgColor;
    ctx.fillRect(0, 0, cw, ch);

    const drawImageAndDecor = (img: HTMLImageElement | null) => {
      if (img) {
        const pad = imgFrame === 'polaroid' ? cw * 0.08 : imgFrame === 'minimal' || imgFrame === 'gold' ? cw * 0.045 : 0;
        const bottomPad = imgFrame === 'polaroid' ? ch * 0.16 : pad;
        const boxW = cw - pad * 2;
        const boxH = ch - pad - bottomPad;
        const s = Math.max(boxW / img.width, boxH / img.height) * (imgScale / 100);
        const dw = img.width * s;
        const dh = img.height * s;
        const dx = pad + (boxW - dw) / 2;
        const dy = pad + (boxH - dh) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad, pad, boxW, boxH);
        ctx.clip();
        ctx.filter = `${imgBw ? 'grayscale(100%) ' : ''}brightness(${imgBrightness}%) contrast(${imgContrast}%)`;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      }

      if (imgFrame === 'gold') {
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = cw * 0.035;
        ctx.strokeRect(cw * 0.025, cw * 0.025, cw - cw * 0.05, ch - cw * 0.05);
      } else if (imgFrame === 'minimal') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = cw * 0.03;
        ctx.strokeRect(cw * 0.02, cw * 0.02, cw - cw * 0.04, ch - cw * 0.04);
      } else if (imgFrame === 'double') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = cw * 0.014;
        ctx.strokeRect(cw * 0.03, cw * 0.03, cw - cw * 0.06, ch - cw * 0.06);
        ctx.strokeRect(cw * 0.06, cw * 0.06, cw - cw * 0.12, ch - cw * 0.12);
      } else if (imgFrame === 'polaroid') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cw, cw * 0.07);
        ctx.fillRect(0, 0, cw * 0.07, ch);
        ctx.fillRect(cw - cw * 0.07, 0, cw * 0.07, ch);
        ctx.fillRect(0, ch - ch * 0.16, cw, ch * 0.16);
      }

      if (imgOverlayText.trim()) {
        ctx.fillStyle = 'rgba(8, 13, 24, 0.62)';
        ctx.fillRect(cw * 0.06, ch - ch * 0.19, cw * 0.88, ch * 0.11);
        ctx.fillStyle = imgTextColor;
        ctx.font = `800 ${Math.round(cw * 0.055)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(imgOverlayText.trim(), cw / 2, ch - ch * 0.135);
      }

      if (imgSticker) {
        ctx.save();
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cw * 0.06, ch * 0.05, cw * 0.36, ch * 0.07);
        ctx.fillStyle = '#080D18';
        ctx.font = `800 ${Math.round(cw * 0.04)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(imgSticker, cw * 0.24, ch * 0.085);
        ctx.restore();
      }
    };

    if (!uploadedOwnImageUrl) {
      drawImageAndDecor(null);
      return canvas;
    }

    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawImageAndDecor(img);
        resolve();
      };
      img.onerror = () => {
        drawImageAndDecor(null);
        resolve();
      };
      img.src = uploadedOwnImageUrl;
    });

    return canvas;
  };

  const handleDownloadEditedImage = async () => {
    const canvas = await buildEditedImageCanvas();
    const url = canvas.toDataURL('image/png', 1);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cetakkilat-${imageToolMode}-${imgCrop.replace(':', 'x')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Gambar HD tanpa watermark berhasil diunduh.');
  };

  const handlePrintFotocopy = () => {
    window.print();
    onNotify('Dialog Print / Fotocopy dibuka.');
  };

  if (showFullStudio) {
    return (
      <div className="min-h-screen pb-32">
        <div className="ck-bar sticky top-0 z-30 flex items-center justify-between gap-2 border-b px-4 py-2.5">
          <button
            type="button"
            onClick={() => setShowFullStudio(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#23304D] bg-[#131B2E] px-3 py-1.5 text-xs font-bold text-[#FACC15] hover:border-[#FACC15] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Kembali ke Editor Poster
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              className="rounded-lg border border-[#23304D] p-1.5 text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              className="rounded-lg border border-[#23304D] p-1.5 text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExportHD}
              className="ck-yellow-cta rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
            >
              Download HD
            </button>
          </div>
        </div>
        <EditorWorkspace
          template={template}
          ratio={ratio}
          palette={palette}
          paletteId={paletteId}
          useCustomPrimary={useCustomPrimary}
          customPrimary={customPrimary}
          brand={brand}
          content={content}
          pages={pages}
          activePageIndex={activePageIndex}
          uploadedPhotos={uploadedPhotos}
          selectedLayerId={selectedLayerId}
          onSelectLayer={onSelectLayer}
          onSelectTemplate={onSelectTemplate}
          onAddTemplateAsPage={onAddTemplateAsPage}
          onChangePalette={onChangePalette}
          onUnlockBrand={onUnlockBrand}
          onToggleLockBrand={onToggleLockBrand}
          onOpenBrandSettings={onOpenBrandSettings}
          onChangeContent={onChangeContent}
          onAddUploadedPhoto={onAddUploadedPhoto}
          onRemoveUploadedPhoto={onRemoveUploadedPhoto}
          onSelectPage={onSelectPage}
          onAddBlankPage={onAddBlankPage}
          onDuplicatePage={onDuplicatePage}
          onDeletePage={onDeletePage}
          onMovePage={onMovePage}
          onOpenPresent={onOpenPresent}
          onNotify={onNotify}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle={`Kanvas ${ratio.id} · ${useRefBirthdayPoster && mode === 'poster' ? refTitle : projectTitle}`}
        onGoHome={onGoBack}
        onOpenProfile={onOpenProfile}
        onOpenAlarm={onOpenAlarm}
        leftSlot={
          <button
            type="button"
            onClick={onGoBack}
            aria-label="Kembali"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        }
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handlePickOwnPhoto(e)}
        className="hidden"
      />
      <input
        ref={refPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handlePickRefPhoto(e)}
        className="hidden"
      />

      <main className="mx-auto max-w-4xl space-y-3.5 px-4 pt-3 sm:px-6">
        {/* Title Row matching Ref 3: Editor Poster + A4 210 × 297 mm badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
              <Layers className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-extrabold text-white leading-tight">
                Editor Poster
              </h1>
              <p className="truncate text-xs text-slate-400">
                Kanvas {ratio.id} ·{' '}
                {mode === 'image'
                  ? imageToolMode === 'banner'
                    ? 'Edit Banner / Spanduk'
                    : imageToolMode === 'stiker'
                      ? 'Edit Stiker Label'
                      : imageToolMode === 'pasfoto'
                        ? 'Pas Foto (2×3, 3×4, 4×6)'
                        : 'Edit Foto / Fotocopy'
                  : useRefBirthdayPoster
                    ? refTitle
                    : projectTitle}
              </p>
            </div>
          </div>

          <span className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1 text-[11px] font-bold text-slate-200">
            {ratio.id} {ratio.sizeText}
          </span>
        </div>

        {/* Center Live Canvas Viewport matching Ref 3 (NEVER blank blue!) */}
        <section className="studio-canvas-bg rounded-2xl border border-[#23304D] p-3 sm:p-5">
          {mode === 'poster' ? (
            useRefBirthdayPoster ? (
              <div style={{ backgroundColor: refBgColor }} className="rounded-xl p-1">
                <ReferenceBirthdayPoster
                  title={refTitle}
                  name={refName}
                  ageText={refAge}
                  dateText={refDate}
                  timeText={refTime}
                  locationText={refLoc}
                  frameStyle={refFrame}
                  stickers={refStickers}
                  photoUrl={refPhotoUrl}
                  showSelectionBox
                />
              </div>
            ) : (
              <div className="mx-auto max-w-[330px] overflow-hidden rounded-xl border border-slate-700 shadow-2xl">
                <PosterCanvas
                  templateId={pages[activePageIndex]?.layoutId || template.layoutId}
                  ratio={ratio}
                  palette={palette}
                  brand={brand}
                  content={content}
                  selectedLayerId={selectedLayerId}
                  interactiveLayers
                  renderScale={1.5}
                  onSelectLayer={onSelectLayer}
                  onMoveLayer={(id, x, y) => {
                    onChangeContent({
                      layers: (content.layers || []).map((l) =>
                        l.id === id ? { ...l, x, y } : l
                      ),
                    });
                  }}
                />
              </div>
            )
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div
                style={{
                  aspectRatio: selectedCropMeta.ratio,
                  backgroundColor: imgBgColor,
                }}
                className={`relative w-full max-w-[300px] overflow-hidden rounded-xl transition-all ${
                  imgFrame === 'gold'
                    ? 'border-[10px] border-[#F59E0B]'
                    : imgFrame === 'minimal'
                      ? 'border-[10px] border-white'
                      : imgFrame === 'polaroid'
                        ? 'border-[14px] border-b-[46px] border-white'
                        : imgFrame === 'double'
                          ? 'ring-4 ring-white ring-offset-4 ring-offset-[#080D18]'
                          : imgFrame === 'shadow'
                            ? 'shadow-[0_18px_40px_rgba(0,0,0,0.8)] border border-slate-700'
                            : 'border border-slate-700'
                }`}
              >
                {uploadedOwnImageUrl ? (
                  <img
                    src={uploadedOwnImageUrl}
                    alt="Foto yang sedang diedit"
                    style={{
                      filter: `${imgBw ? 'grayscale(100%) ' : ''}brightness(${imgBrightness}%) contrast(${imgContrast}%)`,
                      transform: `scale(${imgScale / 100})`,
                    }}
                    className="h-full w-full object-cover transition-transform"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-white/90 cursor-pointer"
                  >
                    <Upload className="h-8 w-8 text-[#FACC15]" />
                    <span className="text-xs font-bold">Upload Foto/Gambar Sendiri</span>
                    <span className="text-[11px] text-white/70">
                      Untuk fotocopy, print, pas foto, banner, atau stiker
                    </span>
                  </button>
                )}

                {imgSticker && (
                  <span className="absolute top-3 left-3 rounded-md bg-[#FACC15] px-2.5 py-1 text-xs font-extrabold text-[#080D18] shadow">
                    {imgSticker}
                  </span>
                )}
                {imgOverlayText.trim() && (
                  <div className="absolute inset-x-3 bottom-3 rounded-lg bg-[#080D18]/75 px-3 py-2 text-center backdrop-blur-sm">
                    <p
                      className="text-xs font-extrabold tracking-wide"
                      style={{ color: imgTextColor }}
                    >
                      {imgOverlayText}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#23304D] bg-[#131B2E] px-4 py-2 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                {uploadedOwnImageUrl ? 'Ganti Foto' : 'Pilih Foto'}
              </button>
            </div>
          )}
        </section>

        {/* Primary 4 Big Tool Buttons matching Ref 3: Teks (yellow), Stiker, Bingkai, Crop */}
        <section className="grid grid-cols-4 gap-2">
          {[
            { id: 'teks' as const, label: 'Teks', icon: Type },
            { id: 'stiker' as const, label: 'Stiker', icon: Smile },
            { id: 'bingkai' as const, label: 'Bingkai', icon: Frame },
            { id: 'crop' as const, label: 'Crop', icon: Crop },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = quickTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setQuickTool(active ? null : tool.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-3 text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FACC15] text-[#080D18]'
                    : 'border border-[#23304D] bg-[#131B2E] text-slate-200 hover:border-[#FACC15]/60'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </section>

        {/* Secondary Tool Strip: Foto, Latar, Ukuran, Layer */}
        <section className="grid grid-cols-4 gap-2">
          {[
            { id: 'foto' as const, label: 'Foto', icon: ImageIcon },
            { id: 'latar' as const, label: 'Latar', icon: Palette },
            { id: 'ukuran' as const, label: 'Ukuran', icon: Sliders },
            { id: 'layer' as const, label: 'Layer', icon: Layers },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = quickTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setQuickTool(active ? null : tool.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#22D3EE] text-[#042433]'
                    : 'border border-[#23304D] bg-[#0D1526] text-slate-300 hover:border-[#22D3EE]/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </section>

        {/* Active Quick Tool Drawer */}
        {quickTool && (
          <section className="ck-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-extrabold text-white capitalize">
                Panel {quickTool}
              </h2>
              <button
                type="button"
                onClick={() => setQuickTool(null)}
                aria-label="Tutup panel"
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {quickTool === 'teks' && mode === 'poster' && useRefBirthdayPoster && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={refTitle}
                  onChange={(e) => {
                    setRefTitle(e.target.value);
                    onChangeTitle(e.target.value);
                  }}
                  placeholder="Judul undangan..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-sm font-bold text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={refName}
                    onChange={(e) => setRefName(e.target.value)}
                    placeholder="Nama..."
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={refAge}
                    onChange={(e) => setRefAge(e.target.value)}
                    placeholder="Keterangan usia..."
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={refDate}
                    onChange={(e) => setRefDate(e.target.value)}
                    placeholder="Tanggal acara..."
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={refTime}
                    onChange={(e) => setRefTime(e.target.value)}
                    placeholder="Pukul..."
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={refLoc}
                  onChange={(e) => setRefLoc(e.target.value)}
                  placeholder="Lokasi acara..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
              </div>
            )}

            {quickTool === 'teks' && mode === 'poster' && !useRefBirthdayPoster && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => onChangeTitle(e.target.value)}
                  placeholder="Nama proyek..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={content.title}
                  onChange={(e) => onChangeContent({ title: e.target.value })}
                  placeholder="Judul utama poster..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-sm font-bold text-white"
                />
                <textarea
                  rows={2}
                  value={content.subtitle}
                  onChange={(e) => onChangeContent({ subtitle: e.target.value })}
                  placeholder="Subjudul atau keterangan..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={content.dateText}
                    onChange={(e) => onChangeContent({ dateText: e.target.value })}
                    placeholder="Tanggal"
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={content.locationText}
                    onChange={(e) => onChangeContent({ locationText: e.target.value })}
                    placeholder="Lokasi"
                    className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            )}

            {quickTool === 'teks' && mode === 'image' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={imgOverlayText}
                  onChange={(e) => setImgOverlayText(e.target.value)}
                  placeholder="Ketik teks di atas gambar..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-sm text-white"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Warna Teks:</span>
                  {['#FACC15', '#FFFFFF', '#22D3EE', '#F43F5E', '#080D18'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setImgTextColor(hex)}
                      style={{ backgroundColor: hex }}
                      className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                        imgTextColor === hex ? 'border-[#FACC15] scale-110' : 'border-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {quickTool === 'foto' && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'image') fileRef.current?.click();
                    else if (useRefBirthdayPoster) refPhotoInputRef.current?.click();
                    else fileRef.current?.click();
                  }}
                  className="ck-yellow-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  Upload Foto dari Galeri
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchMode(mode === 'poster' ? 'image' : 'poster')}
                  className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3.5 py-2 text-xs font-bold text-[#22D3EE] cursor-pointer"
                >
                  {mode === 'poster' ? 'Mode Edit Foto / Pas Foto' : 'Kembali ke Kanvas Poster'}
                </button>
                {(refPhotoUrl || uploadedOwnImageUrl) && (
                  <button
                    type="button"
                    onClick={() => {
                      setRefPhotoUrl(null);
                      onSetUploadedOwnImage(null);
                      onNotify('Foto dihapus dari kanvas.');
                    }}
                    className="rounded-xl border border-rose-500/40 px-3 py-2 text-xs font-bold text-rose-400 cursor-pointer"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            )}

            {quickTool === 'stiker' && (
              <div className="flex flex-wrap gap-2">
                {STICKER_PRESETS.map((stk) => (
                  <button
                    key={stk}
                    type="button"
                    onClick={() => {
                      if (mode === 'poster') handleAddStickerToPoster(stk);
                      else setImgSticker(imgSticker === stk ? '' : stk);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      (mode === 'image' && imgSticker === stk) ||
                      (mode === 'poster' && useRefBirthdayPoster && refStickers.includes(stk))
                        ? 'border-[#FACC15] bg-[#FACC15] text-[#080D18]'
                        : 'border-[#23304D] bg-[#0B1120] text-white hover:border-[#FACC15]'
                    }`}
                  >
                    {stk}
                  </button>
                ))}
              </div>
            )}

            {quickTool === 'bingkai' && (
              <div className="grid grid-cols-3 gap-2">
                {FRAME_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (mode === 'poster') {
                        setRefFrame(f.id);
                        onChangeContent({ showOuterFrame: f.id !== 'none' });
                        onNotify(`Bingkai "${f.label}" diterapkan.`);
                      } else {
                        setImgFrame(f.id);
                      }
                    }}
                    className={`rounded-xl border px-2 py-2 text-[11px] font-bold cursor-pointer ${
                      (mode === 'image' && imgFrame === f.id) ||
                      (mode === 'poster' && useRefBirthdayPoster && refFrame === f.id)
                        ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                        : 'border-[#23304D] bg-[#0B1120] text-slate-200 hover:border-[#FACC15]/60'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {quickTool === 'latar' && (
              <div className="flex flex-wrap gap-2">
                {BG_COLOR_PRESETS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      setImgBgColor(bg.hex);
                      setRefBgColor(bg.hex);
                      if (mode === 'poster' && !useRefBirthdayPoster) {
                        onChangePalette(paletteId, true, bg.hex);
                      }
                      onNotify(`Latar "${bg.label}" aktif.`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:border-[#FACC15] cursor-pointer"
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: bg.hex }}
                    />
                    {bg.label}
                  </button>
                ))}
              </div>
            )}

            {quickTool === 'ukuran' && (
              <div className="grid grid-cols-3 gap-2">
                {SIZE_PRESETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onChangeRatio(s.id);
                      onNotify(`Ukuran kanvas diubah ke ${s.label}.`);
                    }}
                    className={`rounded-xl border px-2 py-2 text-left cursor-pointer ${
                      ratio.id === s.id
                        ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                        : 'border-[#23304D] bg-[#0B1120] text-slate-200'
                    }`}
                  >
                    <p className="text-xs font-extrabold">{s.label}</p>
                    <p className="text-[10px] text-slate-400">{s.dim}</p>
                  </button>
                ))}
              </div>
            )}

            {quickTool === 'layer' && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchMode('poster');
                      onSwitchRefBirthday(true);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      mode === 'poster' && useRefBirthdayPoster
                        ? 'bg-[#FACC15] text-[#080D18]'
                        : 'border border-[#23304D] bg-[#0B1120] text-slate-200'
                    }`}
                  >
                    Undangan Ulang Tahun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchMode('poster');
                      onSwitchRefBirthday(false);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      mode === 'poster' && !useRefBirthdayPoster
                        ? 'bg-[#22D3EE] text-[#042433]'
                        : 'border border-[#23304D] bg-[#0B1120] text-slate-200'
                    }`}
                  >
                    Template Studio
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullStudio(true)}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-[#22D3EE]/50 bg-[#22D3EE]/10 px-3 py-2 text-xs font-extrabold text-[#22D3EE] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Buka Studio Lengkap (Layer, QR, Multi-Halaman, 18 Layout)
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {quickTool === 'crop' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {CROP_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setImgCrop(c.id);
                        if (
                          mode === 'poster' &&
                          (c.id === '1:1' || c.id === '4:5' || c.id === '9:16' || c.id === '16:9')
                        ) {
                          onChangeRatio(c.id as AspectRatioId);
                        }
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        imgCrop === c.id
                          ? 'border-[#22D3EE] bg-[#22D3EE] text-[#042433]'
                          : 'border-[#23304D] bg-[#0B1120] text-slate-200'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {mode === 'image' && (
                  <div className="space-y-2 border-t border-[#23304D] pt-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">
                        Mode Fotocopy (Hitam Putih)
                      </span>
                      <button
                        type="button"
                        onClick={() => setImgBw((b) => !b)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                          imgBw ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {imgBw ? 'Aktif' : 'Mati'}
                      </button>
                    </div>
                    <label className="block text-[11px] text-slate-400">
                      Zoom ({imgScale}%)
                      <input
                        type="range"
                        min={80}
                        max={220}
                        value={imgScale}
                        onChange={(e) => setImgScale(Number(e.target.value))}
                        className="w-full accent-[#FACC15]"
                      />
                    </label>
                    <label className="block text-[11px] text-slate-400">
                      Kecerahan ({imgBrightness}%)
                      <input
                        type="range"
                        min={60}
                        max={180}
                        value={imgBrightness}
                        onChange={(e) => setImgBrightness(Number(e.target.value))}
                        className="w-full accent-[#FACC15]"
                      />
                    </label>
                    <label className="block text-[11px] text-slate-400">
                      Kontras ({imgContrast}%)
                      <input
                        type="range"
                        min={60}
                        max={220}
                        value={imgContrast}
                        onChange={(e) => setImgContrast(Number(e.target.value))}
                        className="w-full accent-[#22D3EE]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setImgBw(false);
                        setImgBrightness(100);
                        setImgContrast(100);
                        setImgScale(100);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Warna
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Primary Export & Print Buttons matching Ref 3 */}
        <section className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => {
              if (mode === 'image') void handleDownloadEditedImage();
              else if (useRefBirthdayPoster) void exportRefBirthdayHD();
              else onExportHD();
            }}
            className="ck-yellow-cta flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-left shadow-lg disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-5 w-5 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block text-xs sm:text-sm font-extrabold">Download HD</span>
              <span className="block text-[10px] font-semibold opacity-80">
                Tanpa Watermark
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintFotocopy}
            className="ck-cyan-cta flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-left shadow-lg cursor-pointer"
          >
            <Printer className="h-5 w-5 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block text-xs sm:text-sm font-extrabold">Print Fotocopy</span>
              <span className="block text-[10px] font-semibold opacity-80">
                Cetak &amp; Kirim
              </span>
            </span>
          </button>
        </section>

        {/* Simpan Proyek > Row matching Ref 3 */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#23304D] bg-[#131B2E] px-4 py-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveDraft}
            className="inline-flex items-center gap-2 text-xs font-extrabold text-white hover:text-[#FACC15] disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4 text-[#FACC15]" />
            Simpan Proyek
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          </button>
          <span className="text-[11px] text-slate-400">
            {lastSavedAt ? `Terakhir disimpan ${lastSavedAt}` : 'Terakhir disimpan 09:38'}
          </span>
        </section>
      </main>
    </div>
  );
}
