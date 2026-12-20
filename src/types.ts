export type AppView =
  | 'home'
  | 'musik'
  | 'editor'
  | 'drafts'
  | 'profil'
  | 'templates'
  | 'brand'
  | 'video_template';

export type AspectRatioId =
  | '1:1'
  | '4:5'
  | '9:16'
  | '16:9'
  | '3:1'
  | 'A4'
  | 'F4'
  | 'A3'
  | 'A2'
  | 'A1'
  | 'A0';

export type PosterOrientation = 'portrait' | 'landscape';

export type TemplateCategory =
  | 'all'
  | 'undangan'
  | 'menu'
  | 'cv'
  | 'jadwal'
  | 'cover'
  | 'ucapan'
  | 'sosmed'
  | 'laporan'
  | 'penghargaan'
  | 'quotes'
  | 'geografi'
  | 'lautan'
  | 'arsitektur'
  | 'seni'
  | 'kesehatan'
  | 'teknologi'
  | 'komunitas'
  | 'olahraga'
  | 'kelas'
  | 'osis'
  | 'pengumuman'
  | 'umkm'
  | 'kampanye'
  | 'kreatif';

export type BackgroundPatternId =
  | 'none'
  | 'topo_map'
  | 'blueprint_grid'
  | 'starfield'
  | 'ocean_waves'
  | 'botanical_leaves'
  | 'geo_bauhaus'
  | 'dot_matrix'
  | 'sunburst'
  | 'diagonal_stripes'
  | 'paper_grain';

export type TemplateLayoutId =
  | 'osis_event'
  | 'pengumuman_resmi'
  | 'kantin_promo'
  | 'anti_bullying'
  | 'adiwiyata_sampah'
  | 'ppdb_rekrutmen'
  | 'jadwal_piket'
  | 'welcome_end'
  | 'jadwal_pelajaran'
  | 'struktur_kelas'
  | 'ucapan_hari_besar'
  | 'sertifikat_lomba'
  | 'magazine_cover'
  | 'brutalist_quote'
  | 'split_versus'
  | 'menu_board'
  | 'retro_polaroid'
  | 'laporan_resmi';

export type PosterFontStyle = 'display' | 'editorial' | 'condensed' | 'mono';

export type PhotoFilterId = 'none' | 'warm' | 'mono' | 'contrast' | 'fade';

export type OverlayLayerKind = 'text' | 'badge' | 'shape_circle' | 'shape_star' | 'shape_line';

export interface OverlayLayer {
  id: string;
  kind: OverlayLayerKind;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  bgColor: string;
  useBg: boolean;
  rotation: number;
  opacity: number;
}

export interface AspectRatioPreset {
  id: AspectRatioId;
  label: string;
  group: 'digital' | 'print';
  ratioText: string;
  sizeText: string;
  usage: string;
  width: number;
  height: number;
  cmWidth?: number;
  cmHeight?: number;
  canFlipOrientation?: boolean;
}

export interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  surface: string;
  ink: string;
  muted: string;
  accentText: string;
}

export interface BrandKit {
  schoolName: string;
  schoolSubtitle: string;
  logoDataUrl: string | null;
  defaultPaletteId: string;
  customPrimary: string;
  useCustomPrimary: boolean;
  defaultVerifyBase: string;
  lockBrand: boolean;
}

export interface ScheduleDayItem {
  day: string;
  entries: string;
}

export interface OrgRoleItem {
  role: string;
  name: string;
}

export interface MenuLineItem {
  label: string;
  detail: string;
  value: string;
}

export interface PosterContent {
  kicker: string;
  title: string;
  subtitle: string;
  dateText: string;
  timeText: string;
  locationText: string;
  ctaLabel: string;
  contactText: string;
  priceText: string;
  docNumber: string;
  signerName: string;
  signerRole: string;
  recipientName: string;
  points: [string, string, string];
  scheduleDays: ScheduleDayItem[];
  orgRoles: OrgRoleItem[];
  menuItems?: MenuLineItem[];
  photoDataUrl: string | null;
  showPhoto: boolean;
  showLogo: boolean;
  showQr: boolean;
  qrLabel: string;
  qrCodeValue: string;
  showQrisBadge: boolean;
  fontStyle?: PosterFontStyle;
  photoFilter?: PhotoFilterId;
  overlayStrength?: number;
  uppercaseTitle?: boolean;
  showOuterFrame?: boolean;
  bgPattern?: BackgroundPatternId;
  bgPatternOpacity?: number;
  depth3d?: boolean;
  layers?: OverlayLayer[];
}

export interface TemplateDefinition {
  id: string;
  layoutId: TemplateLayoutId;
  name: string;
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  shortDesc: string;
  defaultPaletteId: string;
  defaultRatio: AspectRatioId;
  supportsPhoto: boolean;
  supportsPrice: boolean;
  supportsPoints: boolean;
  supportsSigner: boolean;
  supportsQris: boolean;
  supportsSchedule?: boolean;
  scheduleLabel?: string;
  supportsOrg?: boolean;
  supportsRecipient?: boolean;
  supportsMenu?: boolean;
  defaultContent: PosterContent;
}

export interface DesignPage {
  id: string;
  templateId: string;
  layoutId: TemplateLayoutId;
  paletteId: string;
  customPrimary: string;
  useCustomPrimary: boolean;
  content: PosterContent;
  note?: string;
}

export type ProjectStatus = 'editing' | 'done';

export interface SavedDraft {
  id: string;
  name: string;
  templateId: string;
  layoutId?: TemplateLayoutId;
  ratioId: AspectRatioId;
  orientation?: PosterOrientation;
  paletteId: string;
  customPrimary: string;
  useCustomPrimary: boolean;
  content: PosterContent;
  pages?: DesignPage[];
  status?: ProjectStatus;
  progress?: number;
  thumbnailUrl: string;
  updatedAt: string;
}

export type BannerMode = 'photo' | 'video';

export interface UserProfile {
  name: string;
  handle: string;
  role: string;
  bio: string;
  location: string;
  institution: string;
  website: string;
  email: string;
  avatarDataUrl: string | null;
  bannerMode: BannerMode;
  bannerPhotoUrl: string | null;
  bannerVideoUrl: string | null;
  bannerVideoLocalKey: string | null;
  bannerDim: number;
  bannerMuted: boolean;
  useBannerAsAppBg: boolean;
  glassIntensity: 'soft' | 'medium' | 'frost';
  accentColor: string;
}

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverUrl: string;
  channelAvatarUrl?: string;
  genre: string;
  source: 'synth' | 'upload' | 'youtube';
  youtubeVideoId?: string;
  bpm?: number;
  moodKey?: number;
  localAudioKey?: string;
  lyrics?: LyricLine[];
  playedAt?: string;
}

export type QuoteThemeId =
  | 'buku'
  | 'pemandangan_dubai'
  | 'jaksel'
  | 'masjid_senja'
  | 'gunung'
  | 'laut_malam'
  | 'kota_dubai'
  | 'perpustakaan'
  | 'meja_engineer'
  | 'langit_bintang';

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string;
  updatedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface PrayerRegion {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  utcOffset: number;
}

export interface DigitalAlarm {
  id: string;
  label: string;
  time: string; // HH:MM
  enabled: boolean;
  lockscreen: boolean;
  repeatDaily: boolean;
}

export type ImageEditToolMode = 'general' | 'banner' | 'stiker' | 'pasfoto' | 'fotocopy';
export type FrameStyleId = 'none' | 'minimal' | 'gold' | 'polaroid' | 'shadow' | 'double';
export type CropRatioId = 'free' | '1:1' | '3:4' | '4:5' | '9:16' | '16:9' | '2x3' | '3x4' | '4x6';

export interface ActiveAlarmAlert {
  id: string;
  kind: 'sholat' | 'digital';
  title: string;
  time: string;
  subtitle: string;
}

export type ToolModalId =
  | null
  | 'tabungan'
  | 'catatan'
  | 'sholat'
  | 'alarm'
  | 'quotes'
  | 'fotocopy'
  | 'pasfoto'
  | 'apikey';

export interface VideoTemplateHandoff {
  id: string;
  html?: string;
  videoFile?: File | null;
  videoUrl?: string | null;
  photoDataUrl?: string | null;
  overlayText?: string;
  overlayAuthor?: string;
  coverBox?: {
    enabled: boolean;
    mode: 'blur' | 'solid';
    color: string;
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface TikTokQuoteHistoryItem {
  id: string;
  text: string;
  author: string;
  tiktokUrl?: string;
  tiktokTitle?: string;
  tiktokAuthor?: string;
  photoDataUrl?: string | null;
  keyword?: string;
  createdAt: string;
}

export interface VideoExportHistoryItem {
  id: string;
  title: string;
  durationSec: number;
  format: '9:16' | '1:1' | '16:9';
  fps: 24 | 30 | 60;
  quality: '720p' | '1080p';
  createdAt: string;
}
