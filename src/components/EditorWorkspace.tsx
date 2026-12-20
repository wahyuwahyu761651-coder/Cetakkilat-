import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Minus,
  Palette,
  Play,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COLOR_PALETTES,
  GENERATED_PHOTOS,
  POSTER_TEMPLATES,
  TEMPLATE_CATEGORIES,
  resolvePalette,
} from '../data/presets';
import {
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  DesignPage,
  OverlayLayer,
  OverlayLayerKind,
  PhotoFilterId,
  PosterContent,
  PosterFontStyle,
  TemplateCategory,
  TemplateDefinition,
} from '../types';
import { BACKGROUND_PATTERNS } from '../utils/posterBackgrounds';
import { matchThemeAssetsByText } from '../utils/themeMatcher';
import { UploadedPhotoItem } from '../utils/storage';
import { PosterCanvas } from './PosterCanvas';

type StudioTab = 'desain' | 'elemen' | 'teks' | 'brand' | 'unggahan' | 'latar' | 'qr';
type MobilePane = 'panel' | 'canvas';

interface EditorWorkspaceProps {
  template: TemplateDefinition;
  ratio: AspectRatioPreset;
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
  onSelectLayer: (id: string | null) => void;
  onSelectTemplate: (tpl: TemplateDefinition) => void;
  onAddTemplateAsPage: (tpl: TemplateDefinition) => void;
  onChangePalette: (paletteId: string, useCustom: boolean, customHex?: string) => void;
  onUnlockBrand: () => void;
  onToggleLockBrand: () => void;
  onOpenBrandSettings: () => void;
  onChangeContent: (patch: Partial<PosterContent>) => void;
  onAddUploadedPhoto: (item: UploadedPhotoItem) => void;
  onRemoveUploadedPhoto: (id: string) => void;
  onSelectPage: (index: number) => void;
  onAddBlankPage: () => void;
  onDuplicatePage: (index: number) => void;
  onDeletePage: (index: number) => void;
  onMovePage: (index: number, direction: 'prev' | 'next') => void;
  onOpenPresent: () => void;
  onNotify: (msg: string) => void;
}

const SAMPLE_PHOTOS = [
  { id: 'art', label: 'Studio Lukis', src: GENERATED_PHOTOS.art },
  { id: 'batik', label: 'Batik Nusantara', src: GENERATED_PHOTOS.batik },
  { id: 'health', label: 'Klinik & Posyandu', src: GENERATED_PHOTOS.health },
  { id: 'tech', label: 'Coding & Startup', src: GENERATED_PHOTOS.tech },
  { id: 'agro', label: 'Sawah Terasering', src: GENERATED_PHOTOS.agro },
  { id: 'badminton', label: 'Bulu Tangkis', src: GENERATED_PHOTOS.badminton },
  { id: 'bakery', label: 'Roti & Kue Lapis', src: GENERATED_PHOTOS.bakery },
  { id: 'mosque', label: 'Masjid & Ramadan', src: GENERATED_PHOTOS.mosque },
  { id: 'wedding', label: 'Pernikahan & Bunga', src: GENERATED_PHOTOS.wedding },
  { id: 'umkm', label: 'Toko & UMKM', src: GENERATED_PHOTOS.umkm },
  { id: 'geography', label: 'Peta & Kompas', src: GENERATED_PHOTOS.geography },
  { id: 'volcano', label: 'Gunung Berapi', src: GENERATED_PHOTOS.volcano },
  { id: 'forest', label: 'Hutan Tropis', src: GENERATED_PHOTOS.forest },
  { id: 'ocean', label: 'Laut & Penyu', src: GENERATED_PHOTOS.ocean },
  { id: 'space', label: 'Galaksi & Planet', src: GENERATED_PHOTOS.space },
  { id: 'architecture', label: 'Rumah Tropis', src: GENERATED_PHOTOS.architecture },
  { id: 'farewell', label: 'Kenangan Kelas', src: GENERATED_PHOTOS.farewell },
  { id: 'futsal', label: 'Turnamen Futsal', src: GENERATED_PHOTOS.futsal },
  { id: 'music', label: 'Malam Akustik', src: GENERATED_PHOTOS.music },
  { id: 'library', label: 'Perpustakaan', src: GENERATED_PHOTOS.library },
  { id: 'coffee', label: 'Kopi & Pastry', src: GENERATED_PHOTOS.coffee },
  { id: 'ceremony', label: 'Hari Nasional', src: GENERATED_PHOTOS.ceremony },
  { id: 'osis', label: 'Pentas OSIS', src: GENERATED_PHOTOS.osis },
  { id: 'kantin', label: 'Ayam Geprek', src: GENERATED_PHOTOS.kantin },
  { id: 'adiwiyata', label: 'Taman Sekolah', src: GENERATED_PHOTOS.adiwiyata },
  { id: 'campus', label: 'Gedung Sekolah', src: GENERATED_PHOTOS.campus },
  { id: 'luxurySkyline', label: 'Skyline Bisnis', src: GENERATED_PHOTOS.luxurySkyline },
  { id: 'interiorRoom', label: 'Interior Rumah', src: GENERATED_PHOTOS.interiorRoom },
  { id: 'beachCoral', label: 'Pantai & Karang', src: GENERATED_PHOTOS.beachCoral },
  { id: 'rocketCosmos', label: 'Roket & Kosmos', src: GENERATED_PHOTOS.rocketCosmos },
  { id: 'healthyWellness', label: 'Gizi & Sehat', src: GENERATED_PHOTOS.healthyWellness },
  { id: 'roboticsLab', label: 'Lab Robotik', src: GENERATED_PHOTOS.roboticsLab },
  { id: 'mountainSunrise', label: 'Puncak Gunung', src: GENERATED_PHOTOS.mountainSunrise },
  { id: 'trophyGold', label: 'Piala Emas', src: GENERATED_PHOTOS.trophyGold },
  { id: 'marathonRunner', label: 'Lari & Maraton', src: GENERATED_PHOTOS.marathonRunner },
  { id: 'indonesianSatay', label: 'Sate Nusantara', src: GENERATED_PHOTOS.indonesianSatay },
  { id: 'culturalDance', label: 'Tari Tradisional', src: GENERATED_PHOTOS.culturalDance },
  { id: 'floristBouquet', label: 'Buket Bunga', src: GENERATED_PHOTOS.floristBouquet },
];

const FONT_OPTIONS: { id: PosterFontStyle; label: string; sample: string }[] = [
  { id: 'display', label: 'Bricolage', sample: 'Modern & Bulat' },
  { id: 'editorial', label: 'Playfair', sample: 'Klasik & Estetik' },
  { id: 'condensed', label: 'Oswald', sample: 'Tegas & Sporty' },
  { id: 'mono', label: 'JetBrains', sample: 'Teknis & Rapi' },
];

const FILTER_OPTIONS: { id: PhotoFilterId; label: string }[] = [
  { id: 'none', label: 'Normal' },
  { id: 'warm', label: 'Warm Film' },
  { id: 'mono', label: 'Hitam Putih' },
  { id: 'contrast', label: 'Kontras' },
  { id: 'fade', label: 'Pudar' },
];

const RAIL_ITEMS: { id: StudioTab; label: string; icon: typeof Type }[] = [
  { id: 'desain', label: 'Desain', icon: LayoutTemplate },
  { id: 'elemen', label: 'Elemen', icon: Layers },
  { id: 'teks', label: 'Teks', icon: Type },
  { id: 'brand', label: 'Brand', icon: ShieldCheck },
  { id: 'unggahan', label: 'Unggah', icon: Upload },
  { id: 'latar', label: 'Latar', icon: Palette },
  { id: 'qr', label: 'QR', icon: QrCode },
];

export function EditorWorkspace({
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
  onOpenPresent,
  onNotify,
}: EditorWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('desain');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobilePane, setMobilePane] = useState<MobilePane>('canvas');
  const [autoMatchBg, setAutoMatchBg] = useState(false);

  // Canva studio viewport controls
  const [zoom, setZoom] = useState(1);
  const [showGuides, setShowGuides] = useState(false);
  const [showPageStrip, setShowPageStrip] = useState(true);

  // Drawer search states
  const [tplSearch, setTplSearch] = useState('');
  const [tplCategory, setTplCategory] = useState<TemplateCategory>('all');
  const [tplLimit, setTplLimit] = useState(24);
  const [photoSearch, setPhotoSearch] = useState('');

  const stageRef = useRef<HTMLDivElement | null>(null);

  const layers = content.layers ?? [];
  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || null;

  useEffect(() => {
    setTplLimit(24);
  }, [tplSearch, tplCategory]);

  // Auto-open Element tab if user selects a layer directly on canvas
  const handleSelectLayerFromCanvas = (id: string | null) => {
    onSelectLayer(id);
    if (id) {
      setActiveTab('elemen');
      setDrawerOpen(true);
    }
  };

  // Mouse wheel Ctrl+Zoom on canvas stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom((prev) => {
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        return Math.min(1.75, Math.max(0.4, Number((prev + delta).toFixed(2))));
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return POSTER_TEMPLATES.filter((t) => {
      const matchCat = tplCategory === 'all' || t.category === tplCategory;
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.defaultContent.subtitle.toLowerCase().includes(q) ||
        t.defaultRatio.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [tplSearch, tplCategory]);

  const filteredPhotos = useMemo(() => {
    const q = photoSearch.trim().toLowerCase();
    if (!q) return SAMPLE_PHOTOS;
    return SAMPLE_PHOTOS.filter((p) => p.label.toLowerCase().includes(q));
  }, [photoSearch]);

  const applyThemeMatch = (titleVal: string, subtitleVal: string, silent = false) => {
    const match = matchThemeAssetsByText(titleVal, subtitleVal);
    if (!match) {
      if (!silent) {
        onNotify('Belum ada kata kunci tema yang cocok. Coba kata seperti laut, gunung, kopi, sekolah, atau batik.');
      }
      return;
    }
    const patch: Partial<PosterContent> = { bgPattern: match.bgPattern };
    if (template.supportsPhoto) {
      patch.photoDataUrl = match.photoUrl;
      patch.showPhoto = true;
    }
    onChangeContent(patch);
    if (!brand.lockBrand) {
      onChangePalette(match.paletteId, false);
    }
    if (!silent) {
      onNotify(
        brand.lockBrand
          ? `Motif & foto disesuaikan ke tema "${match.label}". (Warna tetap mengikuti Brand Sekolah)`
          : `Foto, motif & warna disesuaikan ke tema "${match.label}".`
      );
    }
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onNotify('Ukuran foto maksimal 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      onAddUploadedPhoto({
        id: `upl-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Foto',
        dataUrl,
        addedAt: new Date().toISOString(),
      });
      if (template.supportsPhoto) {
        onChangeContent({ photoDataUrl: dataUrl, showPhoto: true });
        onNotify('Foto diunggah & dipasang ke poster.');
      } else {
        onNotify('Foto tersimpan di galeri Unggahan.');
      }
    };
    reader.readAsDataURL(file);
  };

  const updatePoint = (index: 0 | 1 | 2, value: string) => {
    const next: [string, string, string] = [...content.points] as [string, string, string];
    next[index] = value;
    onChangeContent({ points: next });
  };

  const updateScheduleDay = (index: number, patch: { day?: string; entries?: string }) => {
    onChangeContent({
      scheduleDays: content.scheduleDays.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    });
  };

  const toggleSixthDay = () => {
    if (content.scheduleDays.length >= 6) {
      onChangeContent({ scheduleDays: content.scheduleDays.slice(0, 5) });
    } else {
      onChangeContent({
        scheduleDays: [
          ...content.scheduleDays,
          { day: 'Sabtu', entries: 'Kerja Bakti\nBersama\nSeluruh Kelas' },
        ],
      });
    }
  };

  const updateOrgRole = (index: number, patch: { role?: string; name?: string }) => {
    onChangeContent({
      orgRoles: content.orgRoles.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    });
  };

  const updateMenuItem = (
    index: number,
    patch: { label?: string; detail?: string; value?: string }
  ) => {
    const current = content.menuItems ?? [];
    onChangeContent({
      menuItems: current.map((it, idx) => (idx === index ? { ...it, ...patch } : it)),
    });
  };

  const addMenuItem = () => {
    const current = content.menuItems ?? [];
    onChangeContent({
      menuItems: [
        ...current,
        template.layoutId === 'laporan_resmi'
          ? { label: 'Pos Baru', detail: 'Keterangan', value: 'Rp 0' }
          : { label: 'Item Baru', detail: 'Deskripsi singkat', value: 'Rp 10.000' },
      ],
    });
  };

  const removeMenuItem = (index: number) => {
    const current = content.menuItems ?? [];
    onChangeContent({ menuItems: current.filter((_, idx) => idx !== index) });
  };

  const addLayer = (kind: OverlayLayerKind, presetText?: string, presetSize?: number) => {
    const id = `layer-${Date.now()}`;
    const base: OverlayLayer =
      kind === 'badge'
        ? {
            id,
            kind,
            text: presetText || 'TERBATAS',
            x: 0.78,
            y: 0.18,
            size: presetSize || 28,
            color: '#0F172A',
            bgColor: '#F59E0B',
            useBg: true,
            rotation: -6,
            opacity: 1,
          }
        : kind === 'shape_star'
          ? {
              id,
              kind,
              text: presetText || 'BARU!',
              x: 0.8,
              y: 0.24,
              size: presetSize || 82,
              color: '#0F172A',
              bgColor: '#FBBF24',
              useBg: true,
              rotation: -8,
              opacity: 1,
            }
          : kind === 'shape_circle'
            ? {
                id,
                kind,
                text: presetText || 'TOP',
                x: 0.22,
                y: 0.24,
                size: presetSize || 64,
                color: '#FFFFFF',
                bgColor: palette.primary,
                useBg: true,
                rotation: 0,
                opacity: 0.95,
              }
            : kind === 'shape_line'
              ? {
                  id,
                  kind,
                  text: '',
                  x: 0.5,
                  y: 0.5,
                  size: presetSize || 160,
                  color: '#F59E0B',
                  bgColor: '#F59E0B',
                  useBg: false,
                  rotation: 0,
                  opacity: 1,
                }
              : {
                  id,
                  kind: 'text',
                  text: presetText || 'Teks Bebas',
                  x: 0.5,
                  y: 0.48,
                  size: presetSize || 46,
                  color: '#FFFFFF',
                  bgColor: '#0F172A',
                  useBg: true,
                  rotation: 0,
                  opacity: 1,
                };

    onChangeContent({ layers: [...layers, base] });
    onSelectLayer(id);
    onNotify('Elemen ditambahkan—geser langsung di atas kanvas.');
  };

  const updateLayer = (id: string, patch: Partial<OverlayLayer>) => {
    onChangeContent({
      layers: layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    });
  };

  const deleteLayer = (id: string) => {
    onChangeContent({ layers: layers.filter((l) => l.id !== id) });
    if (selectedLayerId === id) onSelectLayer(null);
  };

  const duplicateLayer = (layer: OverlayLayer) => {
    const id = `layer-${Date.now()}`;
    const copy: OverlayLayer = {
      ...layer,
      id,
      x: Math.min(0.9, layer.x + 0.05),
      y: Math.min(0.9, layer.y + 0.05),
    };
    onChangeContent({ layers: [...layers, copy] });
    onSelectLayer(id);
  };

  const moveLayerOrder = (id: string, dir: 'up' | 'down') => {
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const target = dir === 'up' ? idx + 1 : idx - 1;
    if (target < 0 || target >= layers.length) return;
    const next = [...layers];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChangeContent({ layers: next });
  };

  const previewBaseWidth =
    ratio.width / ratio.height >= 2.2
      ? 720
      : ratio.width > ratio.height
        ? 640
        : ratio.id === '9:16'
          ? 300
          : ratio.id === '1:1'
            ? 430
            : 390;

  return (
    <div className="flex flex-1 flex-col overflow-hidden lg:h-[calc(100vh-56px)]">
      {/* Mobile Pane Toggle */}
      <div className="flex border-b border-slate-200 bg-white p-2 lg:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMobilePane('canvas')}
            className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
              mobilePane === 'canvas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Kanvas Poster
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('panel')}
            className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
              mobilePane === 'panel' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Alat & Edit
          </button>
        </div>
      </div>

      {/* Main Studio Body: Left Icon Rail + Collapsible Drawer + Canvas Workspace */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* Far-Left Vertical Canva Tool Rail */}
        <nav
          aria-label="Alat editor studio"
          className={`glass-bar flex shrink-0 border-b lg:w-[72px] lg:flex-col lg:border-b-0 lg:border-r overflow-x-auto lg:overflow-x-visible lg:py-2 ${
            mobilePane === 'canvas' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && drawerOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (activeTab === item.id && drawerOpen) {
                    setDrawerOpen(false);
                  } else {
                    setActiveTab(item.id);
                    setDrawerOpen(true);
                  }
                }}
                className={`relative flex min-w-[64px] flex-col items-center justify-center gap-1 px-2 py-2.5 text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:min-w-0 lg:w-full lg:py-3 ${
                  active
                    ? 'text-teal-700 bg-teal-50/70'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-teal-700"
                  />
                )}
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Collapsible Side Drawer */}
        {drawerOpen && (
          <aside
            className={`glass-panel relative w-full shrink-0 border-b lg:w-[336px] lg:border-b-0 lg:border-r flex flex-col min-h-0 ${
              mobilePane === 'canvas' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
              <h2 className="font-display text-sm font-bold text-slate-900">
                {activeTab === 'desain' && 'Desain & Template'}
                {activeTab === 'elemen' && 'Elemen & Stiker'}
                {activeTab === 'teks' && 'Teks & Isi Poster'}
                {activeTab === 'brand' && 'Brand Sekolah'}
                {activeTab === 'unggahan' && 'Unggahan & Foto'}
                {activeTab === 'latar' && 'Latar, Warna & 3D'}
                {activeTab === 'qr' && 'QR Verifikasi'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                title="Sembunyikan panel"
                aria-label="Sembunyikan panel"
                className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto thin-scroll px-4 py-4 space-y-4">
              {/* TAB: DESAIN */}
              {activeTab === 'desain' && (
                <>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={tplSearch}
                      onChange={(e) => setTplSearch(e.target.value)}
                      placeholder={`Cari ${POSTER_TEMPLATES.length.toLocaleString('id-ID')} template...`}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <select
                    value={tplCategory}
                    onChange={(e) => setTplCategory(e.target.value as TemplateCategory)}
                    aria-label="Filter kategori desain"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                  >
                    {TEMPLATE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2.5">
                    {filteredTemplates.slice(0, tplLimit).map((t) => {
                      const active = t.id === template.id;
                      const p = resolvePalette(
                        brand.lockBrand ? brand.defaultPaletteId : t.defaultPaletteId,
                        brand.lockBrand && brand.useCustomPrimary,
                        brand.customPrimary
                      );
                      return (
                        <div
                          key={t.id}
                          className={`group overflow-hidden rounded-lg border transition-colors ${
                            active ? 'border-teal-600 ring-2 ring-teal-600/20' : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectTemplate(t)}
                            className="block w-full text-left cursor-pointer"
                          >
                            <div
                              className="relative h-24 w-full overflow-hidden p-2 flex flex-col justify-between"
                              style={{ backgroundColor: p.primary }}
                            >
                              {t.defaultContent.photoDataUrl && t.defaultContent.showPhoto && (
                                <img
                                  src={t.defaultContent.photoDataUrl}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                                />
                              )}
                              <span className="relative z-10 text-[9px] font-mono font-bold text-white/90">
                                {t.defaultRatio}
                              </span>
                              <span className="relative z-10 text-[11px] font-bold leading-tight text-white line-clamp-2 drop-shadow">
                                {t.name}
                              </span>
                            </div>
                          </button>
                          <div className="flex items-center justify-between bg-white px-2 py-1">
                            <span className="text-[10px] text-slate-500 truncate">
                              {t.categoryLabel}
                            </span>
                            <button
                              type="button"
                              title="Tambahkan sebagai halaman baru"
                              onClick={() => onAddTemplateAsPage(t)}
                              className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 hover:bg-teal-50 cursor-pointer shrink-0"
                            >
                              +Hal
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {filteredTemplates.length > tplLimit && (
                    <button
                      type="button"
                      onClick={() => setTplLimit((prev) => prev + 24)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      Muat lagi ({filteredTemplates.length - tplLimit} tersisa)
                    </button>
                  )}
                </>
              )}

              {/* TAB: ELEMEN */}
              {activeTab === 'elemen' && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Tambah Bentuk & Stiker
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Klik untuk menambahkan, lalu geser langsung di atas kanvas.
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => addLayer('text', 'Teks Bebas', 46)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50/40 cursor-pointer"
                      >
                        + Teks Kotak
                      </button>
                      <button
                        type="button"
                        onClick={() => addLayer('badge', 'TERBATAS', 28)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50/40 cursor-pointer"
                      >
                        + Label Stempel
                      </button>
                      <button
                        type="button"
                        onClick={() => addLayer('shape_star', 'DISKON!', 82)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50/40 cursor-pointer"
                      >
                        + Bintang Stiker
                      </button>
                      <button
                        type="button"
                        onClick={() => addLayer('shape_circle', 'BARU', 64)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50/40 cursor-pointer"
                      >
                        + Bulat Aksen
                      </button>
                      <button
                        type="button"
                        onClick={() => addLayer('shape_line', '', 180)}
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50/40 cursor-pointer"
                      >
                        + Garis Pembatas
                      </button>
                    </div>
                  </div>

                  {selectedLayer && (
                    <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/40 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-900">Edit Elemen Terpilih</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => moveLayerOrder(selectedLayer.id, 'up')}
                            title="Maju ke depan"
                            className="rounded p-1.5 text-slate-600 hover:bg-white cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLayerOrder(selectedLayer.id, 'down')}
                            title="Kirim ke belakang"
                            className="rounded p-1.5 text-slate-600 hover:bg-white cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateLayer(selectedLayer)}
                            title="Duplikat"
                            className="rounded p-1.5 text-slate-600 hover:bg-white cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteLayer(selectedLayer.id)}
                            title="Hapus"
                            className="rounded p-1.5 text-red-700 hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {selectedLayer.kind !== 'shape_line' && (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Teks Elemen
                          </label>
                          <input
                            type="text"
                            value={selectedLayer.text}
                            onChange={(e) => updateLayer(selectedLayer.id, { text: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700">
                            Warna Teks
                          </label>
                          <input
                            type="color"
                            value={selectedLayer.color}
                            onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                            className="mt-1 h-8 w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                          />
                        </div>
                        {selectedLayer.kind !== 'shape_line' && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Warna Latar
                            </label>
                            <input
                              type="color"
                              value={selectedLayer.bgColor}
                              onChange={(e) =>
                                updateLayer(selectedLayer.id, { bgColor: e.target.value })
                              }
                              className="mt-1 h-8 w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                            />
                          </div>
                        )}
                      </div>

                      {selectedLayer.kind === 'text' && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-slate-700">Kotak Latar</span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={selectedLayer.useBg}
                            onClick={() =>
                              updateLayer(selectedLayer.id, { useBg: !selectedLayer.useBg })
                            }
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                              selectedLayer.useBg ? 'bg-teal-700' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                selectedLayer.useBg ? 'translate-x-4.5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      )}

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                          <span>Ukuran</span>
                          <span className="font-mono tabular-nums">{selectedLayer.size}px</span>
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={180}
                          value={selectedLayer.size}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { size: Number(e.target.value) })
                          }
                          className="mt-1 w-full accent-teal-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                          <span>Rotasi</span>
                          <span className="font-mono tabular-nums">{selectedLayer.rotation}°</span>
                        </div>
                        <input
                          type="range"
                          min={-30}
                          max={30}
                          value={selectedLayer.rotation}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { rotation: Number(e.target.value) })
                          }
                          className="mt-1 w-full accent-teal-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                          <span>Transparansi</span>
                          <span className="font-mono tabular-nums">
                            {Math.round(selectedLayer.opacity * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={Math.round(selectedLayer.opacity * 100)}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { opacity: Number(e.target.value) / 100 })
                          }
                          className="mt-1 w-full accent-teal-700"
                        />
                      </div>
                    </div>
                  )}

                  {layers.length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-100 pt-4">
                      <span className="block text-xs font-semibold text-slate-600">
                        Urutan Layer ({layers.length})
                      </span>
                      {[...layers].reverse().map((layer) => {
                        const active = layer.id === selectedLayerId;
                        return (
                          <div
                            key={layer.id}
                            className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                              active ? 'border-teal-600 bg-teal-50/50' : 'border-slate-200 bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectLayer(layer.id)}
                              className="flex-1 text-left font-semibold text-slate-800 truncate cursor-pointer"
                            >
                              {layer.text || 'Garis Aksen'}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLayer(layer.id)}
                              aria-label="Hapus layer"
                              className="ml-2 text-slate-400 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: TEKS */}
              {activeTab === 'teks' && (
                <div className="space-y-4">
                  <div className="space-y-1.5 pb-3 border-b border-slate-100">
                    <span className="block text-[11px] font-semibold text-slate-500">
                      Tambah Kotak Teks Cepat
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addLayer('text', 'Tambahkan Judul', 56);
                        setActiveTab('elemen');
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-extrabold text-slate-900 hover:border-teal-600 cursor-pointer"
                    >
                      Tambahkan judul
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addLayer('text', 'Tambahkan subjudul singkat', 30);
                        setActiveTab('elemen');
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-semibold text-slate-700 hover:border-teal-600 cursor-pointer"
                    >
                      Tambahkan subjudul
                    </button>
                  </div>

                  <div>
                    <label htmlFor="f-kicker" className="block text-xs font-semibold text-slate-700">
                      Label Atas (Kicker)
                    </label>
                    <input
                      id="f-kicker"
                      type="text"
                      value={content.kicker}
                      onChange={(e) => onChangeContent({ kicker: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="f-title" className="block text-xs font-semibold text-slate-700">
                        Judul Utama Poster
                      </label>
                      <button
                        type="button"
                        onClick={() => applyThemeMatch(content.title, content.subtitle)}
                        className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3" />
                        Sesuaikan Latar
                      </button>
                    </div>
                    <textarea
                      id="f-title"
                      rows={2}
                      value={content.title}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        if (autoMatchBg) {
                          const match = matchThemeAssetsByText(nextTitle, content.subtitle);
                          if (match) {
                            const patch: Partial<PosterContent> = {
                              title: nextTitle,
                              bgPattern: match.bgPattern,
                            };
                            if (template.supportsPhoto) {
                              patch.photoDataUrl = match.photoUrl;
                              patch.showPhoto = true;
                            }
                            onChangeContent(patch);
                            if (!brand.lockBrand) onChangePalette(match.paletteId, false);
                            return;
                          }
                        }
                        onChangeContent({ title: nextTitle });
                      }}
                      className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="f-subtitle" className="block text-xs font-semibold text-slate-700">
                      Deskripsi / Kutipan
                    </label>
                    <textarea
                      id="f-subtitle"
                      rows={3}
                      value={content.subtitle}
                      onChange={(e) => {
                        const nextSub = e.target.value;
                        if (autoMatchBg) {
                          const match = matchThemeAssetsByText(content.title, nextSub);
                          if (match) {
                            const patch: Partial<PosterContent> = {
                              subtitle: nextSub,
                              bgPattern: match.bgPattern,
                            };
                            if (template.supportsPhoto) {
                              patch.photoDataUrl = match.photoUrl;
                              patch.showPhoto = true;
                            }
                            onChangeContent(patch);
                            if (!brand.lockBrand) onChangePalette(match.paletteId, false);
                            return;
                          }
                        }
                        onChangeContent({ subtitle: nextSub });
                      }}
                      className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  {template.supportsPrice && (
                    <div>
                      <label htmlFor="f-price" className="block text-xs font-semibold text-slate-700">
                        {template.layoutId === 'laporan_resmi'
                          ? 'Nilai Total / Saldo'
                          : 'Harga / Badge Promo / Hadiah'}
                      </label>
                      <input
                        id="f-price"
                        type="text"
                        value={content.priceText}
                        onChange={(e) => onChangeContent({ priceText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900"
                      />
                    </div>
                  )}

                  {template.supportsMenu && (
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">
                          {template.layoutId === 'laporan_resmi'
                            ? 'Baris Tabel Laporan'
                            : 'Baris Menu / Rincian'}
                        </span>
                        <button
                          type="button"
                          onClick={addMenuItem}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          Tambah
                        </button>
                      </div>
                      {(content.menuItems ?? []).map((item, idx) => (
                        <div
                          key={idx}
                          className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/60 p-2"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) => updateMenuItem(idx, { label: e.target.value })}
                              placeholder="Item"
                              className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={item.value}
                              onChange={(e) => updateMenuItem(idx, { value: e.target.value })}
                              placeholder="Nilai"
                              className="w-20 rounded border border-slate-200 bg-white px-1.5 py-1 font-mono text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => removeMenuItem(idx)}
                              aria-label="Hapus baris"
                              className="rounded p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={item.detail}
                            onChange={(e) => updateMenuItem(idx, { detail: e.target.value })}
                            placeholder="Keterangan"
                            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {template.supportsRecipient && (
                    <div>
                      <label htmlFor="f-recipient" className="block text-xs font-semibold text-slate-700">
                        Nama Penerima Sertifikat
                      </label>
                      <input
                        id="f-recipient"
                        type="text"
                        value={content.recipientName}
                        onChange={(e) => onChangeContent({ recipientName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900"
                      />
                    </div>
                  )}

                  {template.supportsSchedule && (
                    <div className="space-y-2.5 border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700">
                          {template.scheduleLabel || 'Daftar Harian'}
                        </span>
                        <button
                          type="button"
                          onClick={toggleSixthDay}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          {content.scheduleDays.length >= 6 ? '5 Hari' : '+ Sabtu'}
                        </button>
                      </div>
                      {content.scheduleDays.map((dayItem, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-1.5"
                        >
                          <input
                            type="text"
                            value={dayItem.day}
                            onChange={(e) => updateScheduleDay(idx, { day: e.target.value })}
                            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                          />
                          <textarea
                            rows={2}
                            value={dayItem.entries}
                            onChange={(e) => updateScheduleDay(idx, { entries: e.target.value })}
                            className="w-full resize-none rounded border border-slate-200 bg-white px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {template.supportsOrg && (
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <span className="block text-xs font-semibold text-slate-700">
                        Daftar Pengurus Kelas
                      </span>
                      {content.orgRoles.map((org, idx) => (
                        <div key={idx} className="grid grid-cols-5 gap-1.5">
                          <input
                            type="text"
                            value={org.role}
                            onChange={(e) => updateOrgRole(idx, { role: e.target.value })}
                            className="col-span-2 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold"
                          />
                          <input
                            type="text"
                            value={org.name}
                            onChange={(e) => updateOrgRole(idx, { name: e.target.value })}
                            className="col-span-3 rounded border border-slate-200 px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {template.supportsPoints && (
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <span className="block text-xs font-semibold text-slate-700">
                        Poin Informasi Utama
                      </span>
                      {([0, 1, 2] as const).map((idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <span className="w-5 font-mono text-[11px] text-slate-400">
                            0{idx + 1}.
                          </span>
                          <input
                            type="text"
                            value={content.points[idx]}
                            onChange={(e) => updatePoint(idx, e.target.value)}
                            className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {template.supportsSigner && (
                    <div className="space-y-2.5 border-t border-slate-100 pt-3">
                      <div>
                        <label htmlFor="f-doc" className="block text-xs font-semibold text-slate-700">
                          Nomor Surat / Edisi
                        </label>
                        <input
                          id="f-doc"
                          type="text"
                          value={content.docNumber}
                          onChange={(e) => onChangeContent({ docNumber: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-[11px]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="f-signer" className="block text-[11px] font-semibold text-slate-700">
                            Penandatangan
                          </label>
                          <input
                            id="f-signer"
                            type="text"
                            value={content.signerName}
                            onChange={(e) => onChangeContent({ signerName: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="f-role" className="block text-[11px] font-semibold text-slate-700">
                            Jabatan
                          </label>
                          <input
                            id="f-role"
                            type="text"
                            value={content.signerRole}
                            onChange={(e) => onChangeContent({ signerRole: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                    <div>
                      <label htmlFor="f-date" className="block text-[11px] font-semibold text-slate-700">
                        Tanggal / Edisi
                      </label>
                      <input
                        id="f-date"
                        type="text"
                        value={content.dateText}
                        onChange={(e) => onChangeContent({ dateText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="f-time" className="block text-[11px] font-semibold text-slate-700">
                        Waktu / Periode
                      </label>
                      <input
                        id="f-time"
                        type="text"
                        value={content.timeText}
                        onChange={(e) => onChangeContent({ timeText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="f-loc" className="block text-[11px] font-semibold text-slate-700">
                      Lokasi / Catatan
                    </label>
                    <input
                      id="f-loc"
                      type="text"
                      value={content.locationText}
                      onChange={(e) => onChangeContent({ locationText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <div>
                      <label htmlFor="f-cta" className="block text-[11px] font-semibold text-slate-700">
                        {template.layoutId === 'split_versus'
                          ? 'Nama Tim A'
                          : template.layoutId === 'laporan_resmi'
                            ? 'Label Baris Total'
                            : 'Teks Ajakan (Footer)'}
                      </label>
                      <input
                        id="f-cta"
                        type="text"
                        value={content.ctaLabel}
                        onChange={(e) => onChangeContent({ ctaLabel: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="f-contact" className="block text-[11px] font-semibold text-slate-700">
                        {template.layoutId === 'split_versus' ? 'Nama Tim B' : 'Kontak / Akun / WA'}
                      </label>
                      <input
                        id="f-contact"
                        type="text"
                        value={content.contactText}
                        onChange={(e) => onChangeContent({ contactText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: BRAND */}
              {activeTab === 'brand' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="pr-2">
                      <p className="text-xs font-bold text-slate-900">Tampilkan Logo</p>
                      <p className="text-[11px] text-slate-500 truncate">{brand.schoolName}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={content.showLogo}
                      onClick={() => onChangeContent({ showLogo: !content.showLogo })}
                      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        content.showLogo ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          content.showLogo ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="pr-2">
                      <p className="text-xs font-bold text-slate-900">Kunci Warna Brand</p>
                      <p className="text-[11px] text-slate-500">
                        {brand.lockBrand
                          ? 'Semua poster mengikuti palet resmi'
                          : 'Bebas ganti warna per poster'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={brand.lockBrand}
                      onClick={onToggleLockBrand}
                      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        brand.lockBrand ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          brand.lockBrand ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                    <div className="flex items-center gap-3">
                      {brand.logoDataUrl ? (
                        <img
                          src={brand.logoDataUrl}
                          alt="Logo brand"
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                          {(brand.schoolName || 'CK').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{brand.schoolName}</p>
                        <p className="text-[11px] text-slate-500 truncate">{brand.schoolSubtitle}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenBrandSettings}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      Ubah Logo & Identitas Brand
                    </button>
                  </div>
                </div>
              )}

              {/* TAB: UNGGAHAN & FOTO */}
              {activeTab === 'unggahan' && (
                <div className="space-y-4">
                  <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-teal-500 bg-teal-50/40 px-4 py-3 text-xs font-semibold text-teal-800 hover:bg-teal-50 transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>Unggah Foto dari Perangkat</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={handlePhotoUpload}
                    />
                  </label>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="pr-2">
                      <p className="text-xs font-semibold text-slate-900">Ikuti Judul Otomatis</p>
                      <p className="text-[10px] text-slate-500">
                        Foto & motif berubah mengikuti teks judul
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoMatchBg}
                      onClick={() => {
                        const next = !autoMatchBg;
                        setAutoMatchBg(next);
                        if (next) applyThemeMatch(content.title, content.subtitle);
                      }}
                      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        autoMatchBg ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          autoMatchBg ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {uploadedPhotos.length > 0 && (
                    <div className="space-y-2 border-b border-slate-100 pb-3">
                      <span className="block text-xs font-semibold text-slate-700">
                        Unggahan Anda ({uploadedPhotos.length})
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {uploadedPhotos.map((item) => (
                          <div key={item.id} className="group relative overflow-hidden rounded-lg border border-slate-200">
                            <button
                              type="button"
                              onClick={() => {
                                if (!template.supportsPhoto) {
                                  onNotify('Template ini tidak memakai slot foto utama.');
                                  return;
                                }
                                onChangeContent({ photoDataUrl: item.dataUrl, showPhoto: true });
                              }}
                              className="block w-full cursor-pointer"
                            >
                              <img
                                src={item.dataUrl}
                                alt={item.name}
                                className="h-16 w-full object-cover"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveUploadedPhoto(item.id)}
                              aria-label="Hapus unggahan"
                              className="absolute right-1 top-1 rounded bg-slate-900/70 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {template.supportsPhoto ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">Tampilkan Foto Utama</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={content.showPhoto}
                          onClick={() => onChangeContent({ showPhoto: !content.showPhoto })}
                          className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                            content.showPhoto ? 'bg-teal-700' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                              content.showPhoto ? 'translate-x-5.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                          Filter Warna Foto
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {FILTER_OPTIONS.map((f) => {
                            const active = (content.photoFilter ?? 'none') === f.id;
                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => onChangeContent({ photoFilter: f.id })}
                                className={`rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                                  active
                                    ? 'border-slate-900 bg-slate-900 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {f.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {template.layoutId === 'magazine_cover' && (
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                            <span>Gelapkan Latar Foto</span>
                            <span className="font-mono tabular-nums">
                              {Math.round((content.overlayStrength ?? 0.52) * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={15}
                            max={85}
                            value={Math.round((content.overlayStrength ?? 0.52) * 100)}
                            onChange={(e) =>
                              onChangeContent({ overlayStrength: Number(e.target.value) / 100 })
                            }
                            className="mt-1.5 w-full accent-teal-700"
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="search"
                            value={photoSearch}
                            onChange={(e) => setPhotoSearch(e.target.value)}
                            placeholder={`Cari ${SAMPLE_PHOTOS.length} foto lokal...`}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {filteredPhotos.map((sp) => {
                            const selected = content.photoDataUrl === sp.src && content.showPhoto;
                            return (
                              <button
                                key={sp.id}
                                type="button"
                                onClick={() =>
                                  onChangeContent({ photoDataUrl: sp.src, showPhoto: true })
                                }
                                className={`overflow-hidden rounded-lg border text-left cursor-pointer ${
                                  selected
                                    ? 'border-teal-600 ring-2 ring-teal-600/20'
                                    : 'border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <img
                                  src={sp.src}
                                  alt={sp.label}
                                  referrerPolicy="no-referrer"
                                  className="h-16 w-full object-cover"
                                />
                                <span className="block px-1.5 py-1 text-[10px] font-medium text-slate-700 truncate">
                                  {sp.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                      Template <span className="font-semibold text-slate-900">{template.name}</span> berfokus pada tipografi tajam tanpa slot foto utama.
                    </div>
                  )}
                </div>
              )}

              {/* TAB: LATAR & WARNA */}
              {activeTab === 'latar' && (
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700">Gaya Huruf</span>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {FONT_OPTIONS.map((fo) => {
                        const active = (content.fontStyle ?? 'display') === fo.id;
                        return (
                          <button
                            key={fo.id}
                            type="button"
                            onClick={() => onChangeContent({ fontStyle: fo.id })}
                            className={`rounded-lg border p-2 text-left cursor-pointer ${
                              active
                                ? 'border-teal-600 bg-teal-50/50'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <span className="block text-xs font-bold text-slate-900">{fo.label}</span>
                            <span className="block text-[10px] text-slate-500">{fo.sample}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">Judul Kapital (UPPERCASE)</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(content.uppercaseTitle)}
                        onClick={() => onChangeContent({ uppercaseTitle: !content.uppercaseTitle })}
                        className={`relative inline-flex h-5 w-10 items-center rounded-full cursor-pointer ${
                          content.uppercaseTitle ? 'bg-teal-700' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                            content.uppercaseTitle ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">Bingkai Editorial</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(content.showOuterFrame)}
                        onClick={() => onChangeContent({ showOuterFrame: !content.showOuterFrame })}
                        className={`relative inline-flex h-5 w-10 items-center rounded-full cursor-pointer ${
                          content.showOuterFrame ? 'bg-teal-700' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                            content.showOuterFrame ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="block text-xs font-semibold text-slate-800">Efek 3D Latar</span>
                        <span className="block text-[10px] text-slate-500">Kedalaman & bayangan</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={content.depth3d !== false}
                        onClick={() => onChangeContent({ depth3d: content.depth3d === false })}
                        className={`relative inline-flex h-5 w-10 items-center rounded-full cursor-pointer ${
                          content.depth3d !== false ? 'bg-teal-700' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                            content.depth3d !== false ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <span className="block text-xs font-semibold text-slate-700">
                      Motif Latar ({BACKGROUND_PATTERNS.length})
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {BACKGROUND_PATTERNS.map((bp) => {
                        const active = (content.bgPattern ?? 'none') === bp.id;
                        return (
                          <button
                            key={bp.id}
                            type="button"
                            onClick={() => onChangeContent({ bgPattern: bp.id })}
                            className={`rounded-lg border px-2 py-1.5 text-left cursor-pointer ${
                              active
                                ? 'border-teal-600 bg-teal-50/50'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <span className="block text-[11px] font-semibold text-slate-900 truncate">
                              {bp.label}
                            </span>
                            <span className="block text-[9px] text-slate-500 truncate">
                              {bp.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {(content.bgPattern ?? 'none') !== 'none' && (
                      <div className="pt-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                          <span>Intensitas Motif</span>
                          <span className="font-mono tabular-nums">
                            {Math.round((content.bgPatternOpacity ?? 0.16) * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={40}
                          value={Math.round((content.bgPatternOpacity ?? 0.16) * 100)}
                          onChange={(e) =>
                            onChangeContent({ bgPatternOpacity: Number(e.target.value) / 100 })
                          }
                          className="mt-1 w-full accent-teal-700"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    {brand.lockBrand && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
                        Warna dikunci ke <span className="font-semibold text-slate-900">Brand Sekolah</span>.
                        <button
                          type="button"
                          onClick={onUnlockBrand}
                          className="ml-1 font-semibold text-teal-700 hover:underline cursor-pointer"
                        >
                          Buka kunci
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-1.5">
                      {COLOR_PALETTES.map((pal) => {
                        const active = !useCustomPrimary && paletteId === pal.id;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() => onChangePalette(pal.id, false)}
                            className={`flex items-center gap-2 rounded-lg border p-2 text-left cursor-pointer ${
                              active
                                ? 'border-teal-600 bg-teal-50/50'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <span
                              className="h-5 w-5 shrink-0 rounded border border-black/10"
                              style={{ backgroundColor: pal.primary }}
                            />
                            <span className="text-[11px] font-semibold text-slate-800 truncate">
                              {pal.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      <input
                        id="editor-custom-hex"
                        type="color"
                        value={useCustomPrimary ? customPrimary : palette.primary}
                        onChange={(e) => onChangePalette(paletteId, true, e.target.value)}
                        className="h-8 w-11 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                      />
                      <span className="font-mono text-xs uppercase text-slate-700 tabular-nums">
                        {useCustomPrimary ? customPrimary : palette.primary}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: QR */}
              {activeTab === 'qr' && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
                    <div>
                      <p className="text-xs font-bold text-slate-900">QR Verifikasi Anti-Hoaks</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Dapat dipindai langsung kamera HP untuk validasi keaslian.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={content.showQr}
                      onClick={() => onChangeContent({ showQr: !content.showQr })}
                      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full cursor-pointer ${
                        content.showQr ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          content.showQr ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {content.showQr && (
                    <>
                      <div>
                        <label htmlFor="f-qr-label" className="block text-xs font-semibold text-slate-700">
                          Label QR
                        </label>
                        <input
                          id="f-qr-label"
                          type="text"
                          value={content.qrLabel}
                          onChange={(e) => onChangeContent({ qrLabel: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                        />
                      </div>

                      <div>
                        <label htmlFor="f-qr-url" className="block text-xs font-semibold text-slate-700">
                          Tautan / Kode QR
                        </label>
                        <textarea
                          id="f-qr-url"
                          rows={2}
                          value={content.qrCodeValue}
                          onChange={(e) => onChangeContent({ qrCodeValue: e.target.value })}
                          className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 font-mono text-[11px]"
                        />
                      </div>

                      {template.supportsQris && (
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-xs font-semibold text-slate-900">Tag QRIS</span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={content.showQrisBadge}
                            onClick={() =>
                              onChangeContent({ showQrisBadge: !content.showQrisBadge })
                            }
                            className={`relative inline-flex h-5 w-10 items-center rounded-full cursor-pointer ${
                              content.showQrisBadge ? 'bg-teal-700' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                content.showQrisBadge ? 'translate-x-5.5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Right Canvas Column: Contextual Toolbar + Drafting Stage + Page Strip + Bottom Zoom Bar */}
        <section
          className={`flex-1 min-w-0 min-h-0 flex flex-col studio-canvas-bg ${
            mobilePane === 'panel' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Contextual Top Sub-Toolbar (Canva-style) */}
          <div className="glass-bar flex h-[44px] shrink-0 items-center justify-between gap-2 overflow-x-auto thin-scroll border-b px-3">
            {!drawerOpen && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                title="Buka panel alat"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                Panel
              </button>
            )}

            {selectedLayer ? (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                  Elemen
                </span>
                <div className="flex items-center rounded-md border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() =>
                      updateLayer(selectedLayer.id, { size: Math.max(18, selectedLayer.size - 4) })
                    }
                    className="px-1.5 py-1 hover:bg-slate-100 cursor-pointer"
                    aria-label="Perkecil"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center font-mono text-[11px] tabular-nums">
                    {selectedLayer.size}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateLayer(selectedLayer.id, { size: Math.min(180, selectedLayer.size + 4) })
                    }
                    className="px-1.5 py-1 hover:bg-slate-100 cursor-pointer"
                    aria-label="Perbesar"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <input
                  type="color"
                  title="Warna teks elemen"
                  value={selectedLayer.color}
                  onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                  className="h-7 w-7 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                />
                {selectedLayer.kind !== 'shape_line' && (
                  <input
                    type="color"
                    title="Warna latar elemen"
                    value={selectedLayer.bgColor}
                    onChange={(e) => updateLayer(selectedLayer.id, { bgColor: e.target.value })}
                    className="h-7 w-7 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                  />
                )}
                <button
                  type="button"
                  onClick={() => moveLayerOrder(selectedLayer.id, 'up')}
                  className="rounded-md px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Ke Depan
                </button>
                <button
                  type="button"
                  onClick={() => moveLayerOrder(selectedLayer.id, 'down')}
                  className="rounded-md px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Ke Belakang
                </button>
                <button
                  type="button"
                  onClick={() => duplicateLayer(selectedLayer)}
                  className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                  aria-label="Duplikat elemen"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteLayer(selectedLayer.id)}
                  className="rounded-md p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                  aria-label="Hapus elemen"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectLayer(null)}
                  className="ml-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <select
                  aria-label="Gaya font poster"
                  value={content.fontStyle ?? 'display'}
                  onChange={(e) =>
                    onChangeContent({ fontStyle: e.target.value as PosterFontStyle })
                  }
                  className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-800 focus:border-teal-600 focus:outline-none cursor-pointer"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onChangeContent({ uppercaseTitle: !content.uppercaseTitle })}
                  title="Huruf besar semua"
                  className={`h-7 rounded-md border px-2 text-[11px] font-bold cursor-pointer ${
                    content.uppercaseTitle
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  aA
                </button>

                <button
                  type="button"
                  onClick={() => onChangeContent({ showOuterFrame: !content.showOuterFrame })}
                  className={`h-7 rounded-md border px-2 text-[11px] font-semibold cursor-pointer ${
                    content.showOuterFrame
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Bingkai
                </button>

                <button
                  type="button"
                  onClick={() => onChangeContent({ depth3d: content.depth3d === false })}
                  className={`h-7 rounded-md border px-2 text-[11px] font-semibold cursor-pointer ${
                    content.depth3d !== false
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  3D
                </button>

                <span className="h-4 w-px bg-slate-200 mx-0.5" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => applyThemeMatch(content.title, content.subtitle)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  Sesuaikan Latar
                </button>
              </div>
            )}

            <span className="hidden xl:inline font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap shrink-0">
              {ratio.label} · {ratio.sizeText}
            </span>
          </div>

          {/* Centered Drafting Canvas Stage */}
          <div
            ref={stageRef}
            onClick={(e) => {
              if (e.target === e.currentTarget) onSelectLayer(null);
            }}
            className="flex-1 min-h-[420px] overflow-auto thin-scroll flex flex-col items-center justify-center p-6 sm:p-10"
          >
            <div className="flex flex-col items-center">
              {/* Floating Canva Page Action Bar */}
              <div
                className="mb-2.5 flex w-full items-center justify-between gap-2 text-[11px] text-slate-600"
                style={{ width: `${Math.round(previewBaseWidth * zoom)}px`, maxWidth: '92vw' }}
              >
                <span className="font-semibold text-slate-700 truncate">
                  Halaman {activePageIndex + 1} · {template.name}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  {pages.length > 1 && (
                    <>
                      <button
                        type="button"
                        disabled={activePageIndex === 0}
                        onClick={() => onMovePage(activePageIndex, 'prev')}
                        title="Geser halaman ke kiri"
                        className="rounded p-1 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        disabled={activePageIndex >= pages.length - 1}
                        onClick={() => onMovePage(activePageIndex, 'next')}
                        title="Geser halaman ke kanan"
                        className="rounded p-1 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onDuplicatePage(activePageIndex)}
                    title="Duplikat halaman"
                    className="rounded p-1 hover:bg-slate-200/70 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeletePage(activePageIndex)}
                      title="Hapus halaman"
                      className="rounded p-1 text-red-700 hover:bg-red-100/70 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onAddBlankPage}
                    title="Tambah halaman baru"
                    className="rounded p-1 text-teal-800 hover:bg-teal-100/70 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Scaled Live Poster Surface */}
              <div
                className="relative overflow-hidden rounded-[4px] bg-white shadow-[0_18px_48px_-14px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/5 transition-all duration-150"
                style={{ width: `${Math.round(previewBaseWidth * zoom)}px` }}
              >
                <PosterCanvas
                  templateId={template.layoutId}
                  ratio={ratio}
                  palette={palette}
                  brand={brand}
                  content={content}
                  interactiveLayers
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={handleSelectLayerFromCanvas}
                  onMoveLayer={(id, x, y) => updateLayer(id, { x, y })}
                />

                {/* Optional Non-Exported Print Safe-Margin & Rule-of-Thirds Guides */}
                {showGuides && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  >
                    <div className="absolute inset-[6%] border border-dashed border-cyan-500/75" />
                    <div className="absolute inset-y-0 left-1/3 w-px bg-cyan-500/35" />
                    <div className="absolute inset-y-0 left-2/3 w-px bg-cyan-500/35" />
                    <div className="absolute inset-x-0 top-1/3 h-px bg-cyan-500/35" />
                    <div className="absolute inset-x-0 top-2/3 h-px bg-cyan-500/35" />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onAddBlankPage}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/90 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white hover:border-teal-600 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah halaman
              </button>
            </div>
          </div>

          {/* Expandable Bottom Page Thumbnail Strip */}
          {showPageStrip && (
            <div className="flex shrink-0 items-center gap-2.5 overflow-x-auto thin-scroll border-t border-slate-200 bg-slate-50 px-4 py-2.5">
              {pages.map((pg, idx) => {
                const active = idx === activePageIndex;
                const pgPal = resolvePalette(
                  brand.lockBrand ? brand.defaultPaletteId : pg.paletteId,
                  brand.lockBrand ? brand.useCustomPrimary : pg.useCustomPrimary,
                  brand.lockBrand ? brand.customPrimary : pg.customPrimary
                );
                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => onSelectPage(idx)}
                    className={`group relative flex h-14 shrink-0 items-center justify-center overflow-hidden rounded-md border-2 bg-white px-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-teal-600 shadow-sm'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                    style={{
                      width: ratio.width > ratio.height ? '92px' : '64px',
                      backgroundColor: pgPal.primary,
                    }}
                  >
                    {pg.content.photoDataUrl && pg.content.showPhoto && (
                      <img
                        src={pg.content.photoDataUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover opacity-50"
                      />
                    )}
                    <span className="relative z-10 line-clamp-2 text-[9px] font-bold leading-tight text-white drop-shadow">
                      {pg.content.title || `Hal ${idx + 1}`}
                    </span>
                    <span className="absolute bottom-0.5 right-1 z-10 rounded bg-slate-900/70 px-1 font-mono text-[9px] font-semibold text-white">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onAddBlankPage}
                aria-label="Tambah halaman baru"
                className="flex h-14 w-12 shrink-0 items-center justify-center rounded-md border-2 border-dashed border-slate-300 bg-white text-slate-500 hover:border-teal-600 hover:text-teal-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Bottom Canva Studio Bar */}
          <footer className="glass-bar flex h-[42px] shrink-0 items-center justify-between gap-3 border-t px-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPageStrip((s) => !s)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  showPageStrip ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-100'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span className="font-mono tabular-nums">
                  {activePageIndex + 1} / {pages.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowGuides((g) => !g)}
                title="Tampilkan garis bantu margin & grid"
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  showGuides ? 'bg-teal-50 text-teal-800' : 'hover:bg-slate-100'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Garis Bantu</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
                aria-label="Perkecil zoom"
                className="rounded p-1 hover:bg-slate-100 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min={40}
                max={175}
                value={Math.round(zoom * 100)}
                onChange={(e) => setZoom(Number(e.target.value) / 100)}
                aria-label="Zoom kanvas"
                className="hidden sm:block w-24 accent-teal-700"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.1).toFixed(2))))}
                aria-label="Perbesar zoom"
                className="rounded p-1 hover:bg-slate-100 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-right font-mono text-[11px] font-semibold tabular-nums text-slate-800">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="hidden md:inline rounded-md px-2 py-1 text-[11px] font-semibold hover:bg-slate-100 cursor-pointer"
              >
                Pas
              </button>
              <button
                type="button"
                onClick={onOpenPresent}
                title="Mode presentasi"
                className="rounded-md p-1.5 hover:bg-slate-100 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
              </button>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
