import QRCode from 'qrcode';
import {
  AspectRatioPreset,
  BackgroundPatternId,
  BrandKit,
  ColorPalette,
  PosterContent,
  TemplateLayoutId,
} from '../types';
import {
  drawOuterEditorialFrame,
  drawOverlayLayers,
  getDisplayFontFamily,
  getPhotoFilterCss,
  renderBrutalistQuote,
  renderMagazineCover,
  renderMenuBoard,
  renderRetroPolaroid,
  renderSplitVersus,
} from './canvaLayouts';
import { drawBackgroundPattern, hashTextSeed } from './posterBackgrounds';
import { renderLandscapePoster } from './landscapeRenderer';
import { renderLaporanResmi } from './laporanRenderer';
import { matchThemeAssetsByText } from './themeMatcher';

const LAYOUT_FALLBACK_PATTERN: Record<TemplateLayoutId, BackgroundPatternId> = {
  jadwal_piket: 'dot_matrix',
  welcome_end: 'starfield',
  jadwal_pelajaran: 'blueprint_grid',
  struktur_kelas: 'geo_bauhaus',
  ucapan_hari_besar: 'sunburst',
  sertifikat_lomba: 'sunburst',
  osis_event: 'geo_bauhaus',
  pengumuman_resmi: 'paper_grain',
  kantin_promo: 'sunburst',
  anti_bullying: 'diagonal_stripes',
  adiwiyata_sampah: 'botanical_leaves',
  ppdb_rekrutmen: 'blueprint_grid',
  magazine_cover: 'diagonal_stripes',
  brutalist_quote: 'geo_bauhaus',
  split_versus: 'diagonal_stripes',
  menu_board: 'paper_grain',
  retro_polaroid: 'dot_matrix',
  laporan_resmi: 'paper_grain',
};

function resolveEffectivePattern(
  explicit: BackgroundPatternId | undefined,
  templateId: TemplateLayoutId,
  title: string,
  subtitle: string
): BackgroundPatternId {
  if (explicit === 'none') return 'none';
  if (explicit) return explicit;
  const matched = matchThemeAssetsByText(title, subtitle);
  if (matched) return matched.bgPattern;
  return LAYOUT_FALLBACK_PATTERN[templateId] ?? 'paper_grain';
}

export interface RenderPosterOptions {
  templateId: TemplateLayoutId;
  ratio: AspectRatioPreset;
  palette: ColorPalette;
  brand: BrandKit;
  content: PosterContent;
  selectedLayerId?: string | null;
  renderScale?: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
const qrCache = new Map<string, Promise<HTMLCanvasElement | null>>();

function loadImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

function getQrCanvas(value: string, darkColor: string): Promise<HTMLCanvasElement | null> {
  const safeValue = (value || 'https://cetakkilat.netlify.app').trim();
  const key = `${safeValue}::${darkColor}`;
  const existing = qrCache.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const c = document.createElement('canvas');
      await QRCode.toCanvas(c, safeValue, {
        width: 512,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: darkColor,
          light: '#FFFFFF',
        },
      });
      return c;
    } catch {
      return null;
    }
  })();

  qrCache.set(key, promise);
  return promise;
}

function getReadableOnColor(hex: string): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return '#FFFFFF';
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#0F172A' : '#FFFFFF';
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return `rgba(15, 23, 42, ${alpha})`;
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0
) {
  ctx.save();
  if (radius > 0) {
    drawRoundedRect(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Combine remaining and truncate cleanly if needed
        const rest = words.slice(i).join(' ');
        if (ctx.measureText(rest).width <= maxWidth) {
          lines.push(rest);
        } else {
          let trimmed = rest;
          while (trimmed.length > 3 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
            trimmed = trimmed.slice(0, -1).trimEnd();
          }
          lines.push(`${trimmed}...`);
        }
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawFittedHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  startSize: number,
  minSize: number,
  fontWeight: number,
  fontFamily: string,
  lineHeightRatio: number,
  maxLines: number,
  align: CanvasTextAlign = 'left'
): number {
  let fontSize = startSize;
  let lines: string[] = [];

  while (fontSize >= minSize) {
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    lines = wrapLines(ctx, text, maxWidth, maxLines);
    const totalHeight = lines.length * fontSize * lineHeightRatio;
    if (totalHeight <= maxHeight) {
      break;
    }
    fontSize -= 2;
  }

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const step = fontSize * lineHeightRatio;
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * step);
  });
  return y + lines.length * step;
}

function drawParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  lineHeightRatio: number,
  maxLines: number,
  color: string,
  fontFamily = '"Plus Jakarta Sans", sans-serif',
  weight = 400,
  align: CanvasTextAlign = 'left'
): number {
  ctx.save();
  ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  const step = fontSize * lineHeightRatio;
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * step);
  });
  ctx.restore();
  return y + lines.length * step;
}

function drawSchoolEmblem(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  schoolName: string,
  x: number,
  y: number,
  size: number,
  primary: string,
  onPrimary: string
) {
  ctx.save();
  if (logoImg) {
    drawRoundedRect(ctx, x, y, size, size, size * 0.22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pad = size * 0.12;
    const inner = size - pad * 2;
    const ratio = logoImg.width / logoImg.height;
    let dw = inner;
    let dh = inner;
    let dx = x + pad;
    let dy = y + pad;
    if (ratio > 1) {
      dh = inner / ratio;
      dy = y + pad + (inner - dh) / 2;
    } else {
      dw = inner * ratio;
      dx = x + pad + (inner - dw) / 2;
    }
    ctx.drawImage(logoImg, dx, dy, dw, dh);
  } else {
    drawRoundedRect(ctx, x, y, size, size, size * 0.24);
    ctx.fillStyle = primary;
    ctx.fill();

    // Crisp geometric crest monogram
    const initials = (schoolName || 'SK')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    ctx.fillStyle = onPrimary;
    ctx.font = `800 ${Math.round(size * 0.4)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials || 'SK', x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();
}

function drawBrandHeader(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  brand: BrandKit,
  content: PosterContent,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  primary: string,
  inkColor: string,
  mutedColor: string,
  onPrimary: string
) {
  let textX = x;
  if (content.showLogo) {
    drawSchoolEmblem(ctx, logoImg, brand.schoolName, x, y, size, primary, onPrimary);
    textX = x + size + 20;
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = inkColor;
  ctx.font = `700 ${Math.round(size * 0.4)}px "Plus Jakarta Sans", sans-serif`;
  const titleLines = wrapLines(ctx, brand.schoolName || 'Nama Sekolah', maxWidth - (textX - x), 1);
  ctx.fillText(titleLines[0] || '', textX, y + size * 0.08);

  ctx.fillStyle = mutedColor;
  ctx.font = `500 ${Math.round(size * 0.26)}px "Plus Jakarta Sans", sans-serif`;
  const subLines = wrapLines(ctx, brand.schoolSubtitle || '', maxWidth - (textX - x), 1);
  ctx.fillText(subLines[0] || '', textX, y + size * 0.56);
  ctx.restore();
}

function drawQrBlock(
  ctx: CanvasRenderingContext2D,
  qrCanvas: HTMLCanvasElement | null,
  x: number,
  y: number,
  boxSize: number,
  label: string,
  alignRight: boolean,
  labelColor: string,
  subLabelColor: string,
  subLabel: string,
  showQris = false
) {
  if (!qrCanvas) return;
  const qrX = alignRight ? x - boxSize : x;
  ctx.save();
  drawRoundedRect(ctx, qrX, y, boxSize, boxSize, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const pad = Math.round(boxSize * 0.09);
  ctx.drawImage(qrCanvas, qrX + pad, y + pad, boxSize - pad * 2, boxSize - pad * 2);

  if (showQris) {
    const bw = Math.round(boxSize * 0.58);
    const bh = 22;
    const bx = qrX + (boxSize - bw) / 2;
    const by = y - 10;
    drawRoundedRect(ctx, bx, by, bw, bh, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 12px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QRIS / CEK', qrX + boxSize / 2, by + bh / 2 + 0.5);
  }

  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = labelColor;
  ctx.font = `600 19px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(label || 'Verifikasi Resmi', alignRight ? qrX - 20 : qrX + boxSize + 20, y + boxSize * 0.22);

  ctx.fillStyle = subLabelColor;
  ctx.font = `500 15px "JetBrains Mono", monospace`;
  ctx.fillText(subLabel, alignRight ? qrX - 20 : qrX + boxSize + 20, y + boxSize * 0.52);
  ctx.restore();
}

function drawPhotoFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  primary: string,
  label: string
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, hexToRgba(primary, 0.14));
  grad.addColorStop(1, hexToRgba(primary, 0.05));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = hexToRgba(primary, 0.2);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = hexToRgba(primary, 0.65);
  ctx.font = `600 26px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}

function drawShieldGraphic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  strokeColor: string,
  fillColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.52);
  ctx.lineTo(size * 0.44, -size * 0.34);
  ctx.lineTo(size * 0.38, size * 0.14);
  ctx.quadraticCurveTo(size * 0.22, size * 0.42, 0, size * 0.54);
  ctx.quadraticCurveTo(-size * 0.22, size * 0.42, -size * 0.38, size * 0.14);
  ctx.lineTo(-size * 0.44, -size * 0.34);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Checkmark inside
  ctx.beginPath();
  ctx.moveTo(-size * 0.16, 0);
  ctx.lineTo(-size * 0.04, size * 0.14);
  ctx.lineTo(size * 0.19, -size * 0.14);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawLeafAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, size * 0.45);
  ctx.quadraticCurveTo(-size * 0.35, -size * 0.35, size * 0.4, -size * 0.42);
  ctx.quadraticCurveTo(size * 0.3, size * 0.35, -size * 0.3, size * 0.45);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-size * 0.3, size * 0.45);
  ctx.lineTo(size * 0.25, -size * 0.24);
  ctx.stroke();
  ctx.restore();
}

function drawMetaColumns(
  ctx: CanvasRenderingContext2D,
  items: { label: string; value: string }[],
  x: number,
  y: number,
  totalWidth: number,
  labelColor: string,
  valueColor: string,
  dividerColor: string
): number {
  const colW = totalWidth / items.length;
  let maxBottom = y + 66;
  items.forEach((item, i) => {
    const cx = x + i * colW;
    if (i > 0) {
      ctx.save();
      ctx.strokeStyle = dividerColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 18, y + 4);
      ctx.lineTo(cx - 18, y + 64);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = labelColor;
    ctx.font = `600 16px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(item.label, cx, y);
    ctx.restore();

    const endY = drawParagraph(
      ctx,
      item.value || '—',
      cx,
      y + 26,
      colW - 28,
      22,
      1.26,
      2,
      valueColor,
      '"Plus Jakarta Sans", sans-serif',
      700
    );
    if (endY > maxBottom) maxBottom = endY;
  });
  return maxBottom;
}

function drawNumberedPoints(
  ctx: CanvasRenderingContext2D,
  points: [string, string, string],
  x: number,
  y: number,
  maxWidth: number,
  accentColor: string,
  textColor: string,
  dividerColor: string,
  fontSize = 22,
  rowGap = 22
): number {
  let cursorY = y;
  const active = points.filter((p) => p.trim().length > 0);
  active.forEach((pt, idx) => {
    ctx.save();
    ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = accentColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`0${idx + 1}.`, x, cursorY + 2);
    ctx.restore();

    const endY = drawParagraph(
      ctx,
      pt,
      x + 58,
      cursorY,
      maxWidth - 58,
      fontSize,
      1.35,
      2,
      textColor,
      '"Plus Jakarta Sans", sans-serif',
      500
    );

    cursorY = endY + rowGap;
    if (idx < active.length - 1) {
      ctx.save();
      ctx.strokeStyle = dividerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, cursorY - rowGap / 2);
      ctx.lineTo(x + maxWidth, cursorY - rowGap / 2);
      ctx.stroke();
      ctx.restore();
    }
  });
  return cursorY;
}

export async function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  opts: RenderPosterOptions
): Promise<void> {
  const { templateId, ratio, palette, brand, content: rawContent, selectedLayerId, renderScale } = opts;
  const W = ratio.width;
  const H = ratio.height;
  const requestedScale = Math.max(1, renderScale ?? 2);
  const maxPixels = 12_000_000;
  const pixelScale = Math.max(1, Math.min(requestedScale, Math.sqrt(maxPixels / Math.max(1, W * H))));

  canvas.width = Math.round(W * pixelScale);
  canvas.height = Math.round(H * pixelScale);

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if ('textRendering' in ctx) {
    (ctx as CanvasRenderingContext2D & { textRendering?: string }).textRendering = 'geometricPrecision';
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }
  }

  const content: PosterContent = rawContent.uppercaseTitle
    ? { ...rawContent, title: (rawContent.title || '').toUpperCase() }
    : rawContent;

  const displayFont = getDisplayFontFamily(rawContent.fontStyle);
  const photoFilterCss = getPhotoFilterCss(rawContent.photoFilter);

  const [photoImg, logoImg, qrCanvas] = await Promise.all([
    content.showPhoto ? loadImage(content.photoDataUrl) : Promise.resolve(null),
    content.showLogo ? loadImage(brand.logoDataUrl) : Promise.resolve(null),
    content.showQr ? getQrCanvas(content.qrCodeValue, palette.ink) : Promise.resolve(null),
  ]);

  const onPrimary = getReadableOnColor(palette.primary);
  const onPrimaryMuted = onPrimary === '#FFFFFF' ? 'rgba(255,255,255,0.78)' : 'rgba(15,23,42,0.72)';
  const isStory = ratio.id === '9:16';
  const isSquare = ratio.id === '1:1';
  const pad = 72;
  const innerW = W - pad * 2;
  const qrVerifyTag = 'CEK KEASLIAN';

  // Reset background
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, W, H);

  const enable3d = rawContent.depth3d !== false;
  const effectivePattern = resolveEffectivePattern(
    rawContent.bgPattern,
    templateId,
    content.title,
    content.subtitle
  );

  const variantSeed = hashTextSeed(
    `${templateId}::${content.title || ''}::${content.subtitle || ''}::${content.docNumber || ''}`
  );

  const drawBgMotif = (isDarkBg: boolean) => {
    if (effectivePattern !== 'none' || enable3d) {
      drawBackgroundPattern(
        ctx,
        effectivePattern,
        W,
        H,
        palette.primary,
        palette.secondary,
        isDarkBg,
        rawContent.bgPatternOpacity ?? (isDarkBg ? 0.22 : 0.18),
        enable3d,
        variantSeed
      );
    }
  };

  const extraCtx = {
    ctx,
    W,
    H,
    pad,
    innerW,
    isStory,
    isSquare,
    ratio,
    palette,
    brand,
    content,
    photoImg,
    logoImg,
    qrCanvas,
    onPrimary,
    onPrimaryMuted,
    displayFont,
    titleText: content.title,
    photoFilterCss,
    drawPattern: drawBgMotif,
  };

  renderBaseLayout(ctx);

  const isDarkLayout =
    templateId === 'welcome_end' ||
    templateId === 'magazine_cover' ||
    templateId === 'split_versus' ||
    templateId === 'brutalist_quote';

  if (rawContent.showOuterFrame) {
    drawOuterEditorialFrame(
      ctx,
      W,
      H,
      isDarkLayout ? 'rgba(255,255,255,0.45)' : hexToRgba(palette.primary, 0.45)
    );
  }

  drawOverlayLayers(ctx, rawContent.layers, W, H, selectedLayerId);

  function renderBaseLayout(ctx: CanvasRenderingContext2D) {
  if (W > H * 1.15) {
    renderLandscapePoster({
      ctx,
      templateId,
      W,
      H,
      ratio,
      palette,
      brand,
      content,
      photoImg,
      logoImg,
      qrCanvas,
      onPrimary,
      onPrimaryMuted,
      displayFont,
      photoFilterCss,
      drawPattern: drawBgMotif,
    });
    return;
  }
  if (templateId === 'magazine_cover') {
    renderMagazineCover(extraCtx);
    return;
  }
  if (templateId === 'brutalist_quote') {
    renderBrutalistQuote(extraCtx);
    return;
  }
  if (templateId === 'split_versus') {
    renderSplitVersus(extraCtx);
    return;
  }
  if (templateId === 'menu_board') {
    renderMenuBoard(extraCtx);
    return;
  }
  if (templateId === 'retro_polaroid') {
    renderRetroPolaroid(extraCtx);
    return;
  }
  if (templateId === 'laporan_resmi') {
    renderLaporanResmi({
      ctx,
      W,
      H,
      pad,
      innerW,
      isSquare,
      isStory,
      ratio,
      palette,
      brand,
      content,
      logoImg,
      qrCanvas,
      onPrimary,
      drawPattern: drawBgMotif,
    });
    return;
  }

  if (templateId === 'jadwal_piket') {
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    // Top accent bar
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, 16);

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      isSquare ? 42 : 52,
      innerW - 220,
      isSquare ? 58 : 68,
      palette.primary,
      palette.ink,
      palette.muted,
      onPrimary
    );

    // Right kicker
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.primary;
    ctx.font = `700 ${isSquare ? 15 : 17}px "JetBrains Mono", monospace`;
    ctx.fillText(content.kicker || '2026/2027', W - pad, isSquare ? 71 : 86);
    ctx.restore();

    const titleY = isSquare ? 120 : 148;
    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      titleY,
      innerW,
      isSquare ? 68 : 96,
      isSquare ? 50 : isStory ? 72 : 62,
      36,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.05,
      1
    );

    const afterSubY = drawParagraph(
      ctx,
      content.subtitle,
      pad,
      afterTitleY + 10,
      innerW - 20,
      isSquare ? 18 : 21,
      1.38,
      2,
      palette.muted
    );

    const days = content.scheduleDays && content.scheduleDays.length > 0
      ? content.scheduleDays
      : [{ day: 'Senin', entries: 'Raka\nNadia\nBima' }];

    const footerH = isStory ? 226 : isSquare ? 148 : 186;
    const gridTop = afterSubY + (isSquare ? 22 : 30);
    const gridBottom = H - footerH - (isSquare ? 20 : 30);
    const gridH = Math.max(240, gridBottom - gridTop);

    const cols = isStory ? 2 : 3;
    const rows = Math.ceil(days.length / cols);
    const gap = isSquare ? 18 : 22;
    const cardW = (innerW - gap * (cols - 1)) / cols;
    const cardH = (gridH - gap * (rows - 1)) / rows;
    const headerH = isSquare ? 48 : 58;

    days.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = pad + col * (cardW + gap);
      const cy = gridTop + row * (cardH + gap);

      // Clean white card with hairline border
      ctx.save();
      drawRoundedRect(ctx, cx, cy, cardW, cardH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Clip top header bar inside rounded card
      drawRoundedRect(ctx, cx, cy, cardW, cardH, 14);
      ctx.clip();
      ctx.fillStyle = idx % 2 === 0 ? palette.primary : hexToRgba(palette.primary, 0.92);
      ctx.fillRect(cx, cy, cardW, headerH);

      ctx.fillStyle = onPrimary;
      ctx.font = `800 ${isSquare ? 22 : 25}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.day || `Hari ${idx + 1}`, cx + 22, cy + headerH / 2 + 1);

      ctx.fillStyle = onPrimaryMuted;
      ctx.font = `600 15px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(`0${idx + 1}`, cx + cardW - 20, cy + headerH / 2 + 1);
      ctx.restore();

      // Student list lines
      const names = (item.entries || '')
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const listTop = cy + headerH + (isSquare ? 14 : 20);
      const availH = cardH - headerH - (isSquare ? 26 : 36);
      const count = Math.max(names.length, 1);
      const rowStep = Math.min(isSquare ? 36 : isStory ? 52 : 44, availH / count);
      const nameFontSize = Math.max(15, Math.min(isSquare ? 18 : 21, Math.floor(rowStep * 0.56)));

      names.slice(0, 8).forEach((name, nIdx) => {
        const ny = listTop + nIdx * rowStep;
        if (nIdx > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx + 20, ny - 6);
          ctx.lineTo(cx + cardW - 20, ny - 6);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = palette.primary;
        ctx.font = `600 ${Math.max(13, nameFontSize - 4)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`${nIdx + 1}.`, cx + 20, ny + 2);

        ctx.fillStyle = palette.ink;
        ctx.font = `600 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
        const line = wrapLines(ctx, name, cardW - 64, 1)[0] || name;
        ctx.fillText(line, cx + 48, ny);
        ctx.restore();
      });
    });

    // Grounded footer band
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, H - footerH, W, 6);

    const fY = H - footerH + (isSquare ? 28 : 36);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `600 ${isSquare ? 15 : 17}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerRole || 'Wali Kelas', pad, fY);

    ctx.fillStyle = onPrimary;
    ctx.font = `800 ${isSquare ? 24 : 28}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.signerName || brand.schoolName, pad, fY + 26);

    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 ${isSquare ? 16 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      `${content.ctaLabel} · ${content.contactText}`,
      pad,
      fY + (isSquare ? 62 : 74)
    );
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 136 : isSquare ? 98 : 118;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2 + 2,
        qrSize,
        content.qrLabel,
        true,
        onPrimary,
        onPrimaryMuted,
        'PIKET KELAS'
      );
    }
    return;
  }

  if (templateId === 'welcome_end') {
    // Bold cinematic Gen-Z class farewell poster ("Welcome to The End · Kelas X")
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, W, H);

    if (content.showPhoto && photoImg) {
      drawCoverImage(ctx, photoImg, 0, 0, W, H, 0);
      // Warm atmospheric tint + deep contrast scrim for legible editorial typography
      ctx.fillStyle = hexToRgba(palette.primary, 0.22);
      ctx.fillRect(0, 0, W, H);

      const topGrad = ctx.createLinearGradient(0, 0, 0, 260);
      topGrad.addColorStop(0, 'rgba(9, 9, 11, 0.78)');
      topGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, 260);

      const bottomGrad = ctx.createLinearGradient(0, H * 0.34, 0, H);
      bottomGrad.addColorStop(0, 'rgba(9, 9, 11, 0)');
      bottomGrad.addColorStop(0.45, 'rgba(9, 9, 11, 0.72)');
      bottomGrad.addColorStop(1, 'rgba(9, 9, 11, 0.96)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, H * 0.34, W, H * 0.66);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, palette.primary);
      bgGrad.addColorStop(1, '#09090B');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
    }

    drawBgMotif(true);

    // Crisp editorial inset hairline frame
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.restore();

    // Top locked brand mark + edition code
    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      64,
      innerW - 220,
      62,
      '#FFFFFF',
      '#FFFFFF',
      'rgba(255,255,255,0.72)',
      '#09090B'
    );

    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `600 18px "JetBrains Mono", monospace`;
    ctx.fillText(content.docNumber || 'VOL. 01', W - pad, 86);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = `500 15px "JetBrains Mono", monospace`;
    ctx.fillText(content.timeText || '2026 — 2027', W - pad, 112);
    ctx.restore();

    // Bottom-anchored giant editorial headline stack
    const qrRowH = content.showQr ? (isStory ? 168 : 138) : 64;
    const footerTopY = H - qrRowH - 42;

    // Kicker accent bar
    const metaY = footerTopY - 84;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, metaY - 22);
    ctx.lineTo(W - pad, metaY - 22);
    ctx.stroke();
    ctx.restore();

    drawMetaColumns(
      ctx,
      [
        { label: 'Edisi', value: content.dateText },
        { label: 'Periode', value: content.timeText },
        { label: 'Catatan', value: content.locationText },
      ],
      pad,
      metaY,
      innerW,
      palette.secondary === palette.primary ? '#FBBF24' : palette.secondary,
      '#FFFFFF',
      'rgba(255,255,255,0.2)'
    );

    // Subtitle measured upwards
    const subFont = isSquare ? 22 : isStory ? 27 : 24;
    ctx.save();
    ctx.font = `400 ${subFont}px "Plus Jakarta Sans", sans-serif`;
    const subLines = wrapLines(ctx, content.subtitle, innerW - 60, 3);
    const subH = subLines.length * subFont * 1.44;
    ctx.restore();

    const subY = metaY - 46 - subH;
    drawParagraph(
      ctx,
      content.subtitle,
      pad,
      subY,
      innerW - 60,
      subFont,
      1.44,
      3,
      'rgba(255,255,255,0.86)'
    );

    // Accent divider line above subtitle
    ctx.fillStyle = palette.secondary === palette.primary ? '#FBBF24' : palette.secondary;
    ctx.fillRect(pad, subY - 24, 96, 5);

    // Giant expressive title ("Welcome to The End")
    const titleBoxH = isSquare ? 168 : isStory ? 270 : 214;
    const titleY = subY - 46 - titleBoxH;
    ctx.fillStyle = '#FAF9F6';
    drawFittedHeadline(
      ctx,
      content.title,
      pad,
      titleY,
      innerW,
      titleBoxH,
      isSquare ? 82 : isStory ? 116 : 102,
      54,
      800,
      '"Bricolage Grotesque", sans-serif',
      0.96,
      3
    );

    // Class kicker directly above headline
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = palette.secondary === palette.primary ? '#FBBF24' : palette.secondary;
    ctx.font = `700 ${isSquare ? 20 : 24}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.kicker || 'Final Chapter', pad, titleY - 14);
    ctx.restore();

    // Minimal footer bar
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isSquare ? 26 : 30}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.ctaLabel || 'See You On Top', pad, footerTopY + 18);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = `500 20px "JetBrains Mono", monospace`;
    ctx.fillText(content.contactText || '', pad, footerTopY + 60);
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 132 : 112;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        footerTopY + 2,
        qrSize,
        content.qrLabel,
        true,
        '#FFFFFF',
        'rgba(255,255,255,0.68)',
        'ALBUM KELAS'
      );
    }
    return;
  }

  if (templateId === 'jadwal_pelajaran') {
    // Crisp architectural horizontal timetable poster
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    const headerH = isSquare ? 196 : isStory ? 260 : 230;
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, headerH);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, headerH - 8, W, 8);

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      isSquare ? 30 : 40,
      innerW - 220,
      isSquare ? 52 : 60,
      onPrimary,
      onPrimary,
      onPrimaryMuted,
      palette.primary
    );

    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `600 16px "JetBrains Mono", monospace`;
    ctx.fillText(content.timeText || '07.00 – 15.15', W - pad, isSquare ? 56 : 70);
    ctx.restore();

    ctx.fillStyle = onPrimary;
    drawFittedHeadline(
      ctx,
      content.title,
      pad,
      isSquare ? 102 : 124,
      innerW,
      78,
      isSquare ? 44 : isStory ? 66 : 56,
      34,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.05,
      1
    );

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 ${isSquare ? 17 : 20}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.kicker || 'Kurikulum Merdeka', pad, headerH - (isSquare ? 38 : 48));
    ctx.restore();

    const days = content.scheduleDays && content.scheduleDays.length > 0
      ? content.scheduleDays
      : [{ day: 'Senin', entries: 'Matematika\nBahasa Indonesia' }];

    const footerH = isStory ? 230 : isSquare ? 156 : 196;
    const listTop = headerH + (isSquare ? 26 : 36);
    const listBottom = H - footerH - (isSquare ? 24 : 34);
    const availH = Math.max(240, listBottom - listTop);
    const rowGap = isSquare ? 12 : 18;
    const rowH = (availH - rowGap * (days.length - 1)) / days.length;
    const dayColW = isSquare ? 168 : 200;

    days.forEach((item, idx) => {
      const ry = listTop + idx * (rowH + rowGap);

      drawRoundedRect(ctx, pad, ry, innerW, rowH, 12);
      ctx.fillStyle = idx % 2 === 0 ? palette.surface : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Left solid day block
      ctx.save();
      drawRoundedRect(ctx, pad, ry, innerW, rowH, 12);
      ctx.clip();
      ctx.fillStyle = hexToRgba(palette.primary, idx % 2 === 0 ? 1 : 0.88);
      ctx.fillRect(pad, ry, dayColW, rowH);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = onPrimary;
      ctx.font = `800 ${isSquare ? 23 : 27}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.day || `Hari ${idx + 1}`, pad + dayColW / 2, ry + rowH / 2 + 1);
      ctx.restore();

      // Subjects arranged neatly across 2 columns inside row
      const subjects = (item.entries || '')
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const subjX = pad + dayColW + 28;
      const subjW = innerW - dayColW - 48;
      const subCols = 2;
      const subColW = subjW / subCols;
      const subRows = Math.ceil(subjects.length / subCols);
      const stepY = Math.min(isSquare ? 30 : 38, (rowH - 22) / Math.max(subRows, 1));
      const startY = ry + (rowH - stepY * subRows) / 2;
      const fSize = Math.max(15, Math.min(isSquare ? 18 : 21, Math.floor(stepY * 0.58)));

      subjects.slice(0, 8).forEach((subj, sIdx) => {
        const sc = sIdx % subCols;
        const sr = Math.floor(sIdx / subCols);
        const sx = subjX + sc * subColW;
        const sy = startY + sr * stepY;

        ctx.save();
        ctx.fillStyle = palette.primary;
        ctx.font = `700 ${Math.max(13, fSize - 4)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${sIdx + 1}`, sx, sy + stepY / 2);

        ctx.fillStyle = palette.ink;
        ctx.font = `600 ${fSize}px "Plus Jakarta Sans", sans-serif`;
        const clipped = wrapLines(ctx, subj, subColW - 42, 1)[0] || subj;
        ctx.fillText(clipped, sx + 34, sy + stepY / 2);
        ctx.restore();
      });
    });

    // Bottom info strip
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, H - footerH, W, footerH);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, H - footerH);
    ctx.lineTo(W, H - footerH);
    ctx.stroke();

    const fY = H - footerH + (isSquare ? 30 : 40);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.muted;
    ctx.font = `600 ${isSquare ? 15 : 17}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerRole || 'Wali Kelas', pad, fY);

    ctx.fillStyle = palette.ink;
    ctx.font = `800 ${isSquare ? 24 : 28}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.signerName || brand.schoolName, pad, fY + 26);

    ctx.fillStyle = palette.primary;
    ctx.font = `600 ${isSquare ? 16 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.contactText || content.ctaLabel, pad, fY + (isSquare ? 62 : 72));
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 136 : isSquare ? 98 : 118;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2,
        qrSize,
        content.qrLabel,
        true,
        palette.ink,
        palette.muted,
        'JADWAL DIGITAL'
      );
    }
    return;
  }

  if (templateId === 'struktur_kelas') {
    // Visual classroom org-chart hierarchy drawn cleanly on Canvas
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, 16);

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      isSquare ? 42 : 52,
      innerW - 220,
      isSquare ? 58 : 68,
      palette.primary,
      palette.ink,
      palette.muted,
      onPrimary
    );

    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.primary;
    ctx.font = `700 17px "JetBrains Mono", monospace`;
    ctx.fillText(content.kicker || '2026/2027', W - pad, isSquare ? 71 : 86);
    ctx.restore();

    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      W / 2,
      isSquare ? 124 : 154,
      innerW,
      isSquare ? 68 : 92,
      isSquare ? 46 : isStory ? 68 : 58,
      36,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.05,
      1,
      'center'
    );

    const afterSubY = drawParagraph(
      ctx,
      content.subtitle,
      W / 2,
      afterTitleY + 10,
      innerW - 80,
      isSquare ? 18 : 22,
      1.4,
      2,
      palette.muted,
      '"Plus Jakarta Sans", sans-serif',
      400,
      'center'
    );

    const roles = content.orgRoles && content.orgRoles.length > 0
      ? content.orgRoles
      : [
          { role: 'Wali Kelas', name: 'Ibu Rini Kartika' },
          { role: 'Ketua Kelas', name: 'Raka Pratama' },
          { role: 'Wakil Ketua', name: 'Nadia Aulia' },
        ];

    const footerH = isStory ? 236 : isSquare ? 150 : 190;
    const treeTop = afterSubY + (isSquare ? 28 : 42);
    const treeBottom = H - footerH - (isSquare ? 26 : 40);
    const treeH = Math.max(360, treeBottom - treeTop);

    // 4 clean tiers: [0] top, [1,2], [3,4], [5,6]
    const tiers = [
      roles.slice(0, 1),
      roles.slice(1, 3),
      roles.slice(3, 5),
      roles.slice(5, 7),
    ].filter((t) => t.length > 0);

    const rowGap = isSquare ? 36 : isStory ? 76 : 52;
    const boxH = Math.min(isSquare ? 108 : 138, (treeH - rowGap * (tiers.length - 1)) / tiers.length);
    const twoBoxW = (innerW - 56) / 2;
    const singleBoxW = Math.min(520, innerW * 0.62);

    const drawNode = (
      x: number,
      y: number,
      w: number,
      h: number,
      role: string,
      name: string,
      isPrimaryNode: boolean
    ) => {
      ctx.save();
      drawRoundedRect(ctx, x, y, w, h, 14);
      ctx.fillStyle = isPrimaryNode ? palette.primary : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isPrimaryNode ? palette.primary : 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!isPrimaryNode) {
        drawRoundedRect(ctx, x, y, w, h, 14);
        ctx.clip();
        ctx.fillStyle = palette.secondary;
        ctx.fillRect(x, y, w, 6);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isPrimaryNode ? onPrimaryMuted : palette.primary;
      ctx.font = `700 ${isSquare ? 15 : 17}px "JetBrains Mono", monospace`;
      ctx.fillText(role || 'Pengurus', x + w / 2, y + h * 0.34);

      ctx.fillStyle = isPrimaryNode ? onPrimary : palette.ink;
      ctx.font = `800 ${isSquare ? 22 : 27}px "Bricolage Grotesque", sans-serif`;
      const fitted = wrapLines(ctx, name || 'Belum Diisi', w - 32, 1)[0] || name;
      ctx.fillText(fitted, x + w / 2, y + h * 0.66);
      ctx.restore();
    };

    // Connector spine lines
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.primary, 0.35);
    ctx.lineWidth = 3;
    const spineBottomY = treeTop + (tiers.length - 1) * (boxH + rowGap) + boxH / 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, treeTop + boxH / 2);
    ctx.lineTo(W / 2, spineBottomY);
    ctx.stroke();

    tiers.forEach((tier, tIdx) => {
      const ty = treeTop + tIdx * (boxH + rowGap);
      if (tier.length === 2) {
        const leftX = pad;
        const rightX = pad + twoBoxW + 56;
        // Horizontal branch line between pair
        ctx.beginPath();
        ctx.moveTo(leftX + twoBoxW, ty + boxH / 2);
        ctx.lineTo(rightX, ty + boxH / 2);
        ctx.stroke();
      }
    });
    ctx.restore();

    // Nodes on top of connectors
    tiers.forEach((tier, tIdx) => {
      const ty = treeTop + tIdx * (boxH + rowGap);
      if (tier.length === 1) {
        drawNode(
          W / 2 - singleBoxW / 2,
          ty,
          singleBoxW,
          boxH,
          tier[0].role,
          tier[0].name,
          tIdx === 0
        );
      } else {
        drawNode(pad, ty, twoBoxW, boxH, tier[0].role, tier[0].name, false);
        drawNode(pad + twoBoxW + 56, ty, twoBoxW, boxH, tier[1].role, tier[1].name, false);
      }
    });

    // Bottom footer band
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, H - footerH, W, 6);

    const fY = H - footerH + (isSquare ? 34 : 44);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimary;
    ctx.font = `800 ${isSquare ? 26 : 32}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.ctaLabel || 'Kompak & Berprestasi', pad, fY);

    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 ${isSquare ? 17 : 20}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${content.locationText} · ${content.contactText}`, pad, fY + 46);
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 136 : isSquare ? 98 : 118;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2,
        qrSize,
        content.qrLabel,
        true,
        onPrimary,
        onPrimaryMuted,
        'INFO KELAS'
      );
    }
    return;
  }

  if (templateId === 'ucapan_hari_besar') {
    // Dignified ceremonial tribute poster for national / school holidays
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    // Subtle geometric sunburst arch motif top right
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.primary, 0.08);
    ctx.lineWidth = 2;
    [180, 260, 340, 420].forEach((r) => {
      ctx.beginPath();
      ctx.arc(W - 80, 90, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, 18);

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      58,
      innerW - 140,
      74,
      palette.primary,
      palette.ink,
      palette.muted,
      onPrimary
    );

    ctx.save();
    ctx.fillStyle = palette.primary;
    ctx.font = `700 ${isSquare ? 19 : 22}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(content.kicker || 'Hari Besar Nasional', pad, isSquare ? 156 : 170);
    ctx.restore();

    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      isSquare ? 190 : 210,
      innerW,
      isSquare ? 132 : 200,
      isSquare ? 56 : isStory ? 84 : 74,
      44,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.04,
      3
    );

    const footerH = isStory ? 236 : isSquare ? 156 : 196;
    const photoY = afterTitleY + (isSquare ? 22 : 30);
    const quoteReserve = isSquare ? 110 : 150;
    const photoH = Math.max(200, H - footerH - quoteReserve - photoY - 24);

    if (content.showPhoto) {
      if (photoImg) {
        drawCoverImage(ctx, photoImg, pad, photoY, innerW, photoH, 20);
        ctx.save();
        drawRoundedRect(ctx, pad, photoY, innerW, photoH, 20);
        ctx.strokeStyle = hexToRgba(palette.primary, 0.14);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else {
        drawPhotoFallback(ctx, pad, photoY, innerW, photoH, 20, palette.primary, 'Unggah Foto Upacara / Kegiatan');
      }
    }

    const quoteY = (content.showPhoto ? photoY + photoH : afterTitleY) + 26;
    drawParagraph(
      ctx,
      content.subtitle,
      pad,
      quoteY,
      innerW - 40,
      isSquare ? 20 : 24,
      1.48,
      3,
      palette.muted
    );

    // Ceremonial footer bar
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, H - footerH, W, 6);

    const fY = H - footerH + (isSquare ? 30 : 42);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `600 ${isSquare ? 16 : 18}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.ctaLabel || 'Keluarga Besar', pad, fY);

    ctx.fillStyle = onPrimary;
    ctx.font = `800 ${isSquare ? 26 : 32}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.signerName || brand.schoolName, pad, fY + 28);

    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 ${isSquare ? 16 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${content.signerRole} · ${content.contactText}`, pad, fY + (isSquare ? 68 : 78));
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 136 : isSquare ? 98 : 118;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2,
        qrSize,
        content.qrLabel,
        true,
        onPrimary,
        onPrimaryMuted,
        'DOKUMENTASI'
      );
    }
    return;
  }

  if (templateId === 'sertifikat_lomba') {
    // Archival formal award certificate frame with highlighted recipient & verification QR
    ctx.fillStyle = '#FCFBF7';
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    // Ornate double border + corner squares
    const outerM = 34;
    const innerM = 50;
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 6;
    ctx.strokeRect(outerM, outerM, W - outerM * 2, H - outerM * 2);

    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 2;
    ctx.strokeRect(innerM, innerM, W - innerM * 2, H - innerM * 2);

    // Corner accent diamonds/squares
    const cs = 16;
    ctx.fillStyle = palette.primary;
    [
      [outerM, outerM],
      [W - outerM - cs, outerM],
      [outerM, H - outerM - cs],
      [W - outerM - cs, H - outerM - cs],
    ].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, cs, cs);
    });

    // Centered crest & letterhead
    const crestSize = isSquare ? 72 : 94;
    const crestY = isSquare ? 82 : 106;
    if (content.showLogo) {
      drawSchoolEmblem(
        ctx,
        logoImg,
        brand.schoolName,
        W / 2 - crestSize / 2,
        crestY,
        crestSize,
        palette.primary,
        onPrimary
      );
    }

    const schoolY = content.showLogo ? crestY + crestSize + 18 : 118;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.primary;
    ctx.font = `800 ${isSquare ? 28 : 34}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(brand.schoolName || 'SMAN 1 Nusantara', W / 2, schoolY);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 ${isSquare ? 17 : 20}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(brand.schoolSubtitle || '', W / 2, schoolY + 40);

    // Certificate title + number
    const certTitleY = schoolY + (isSquare ? 96 : 138);
    ctx.fillStyle = palette.ink;
    ctx.font = `800 ${isSquare ? 42 : isStory ? 60 : 52}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.kicker || 'Sertifikat Penghargaan', W / 2, certTitleY);

    if (content.docNumber) {
      ctx.fillStyle = palette.muted;
      ctx.font = `500 ${isSquare ? 15 : 18}px "JetBrains Mono", monospace`;
      ctx.fillText(content.docNumber, W / 2, certTitleY + (isSquare ? 54 : 68));
    }

    // Recipient label
    const recLabelY = certTitleY + (isSquare ? 108 : isStory ? 180 : 146);
    ctx.fillStyle = palette.muted;
    ctx.font = `600 ${isSquare ? 19 : 22}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.ctaLabel || 'Diberikan Kepada:', W / 2, recLabelY);

    // Giant highlighted recipient name
    ctx.fillStyle = palette.primary;
    const afterRecY = drawFittedHeadline(
      ctx,
      content.recipientName || 'Nama Penerima',
      W / 2,
      recLabelY + 40,
      innerW - 80,
      isSquare ? 90 : 130,
      isSquare ? 54 : isStory ? 78 : 68,
      36,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.05,
      2,
      'center'
    );

    // Elegant underline under name
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(W / 2 - 220, afterRecY + 14, 440, 4);

    // Achievement title
    ctx.fillStyle = palette.ink;
    const afterAchY = drawFittedHeadline(
      ctx,
      content.title,
      W / 2,
      afterRecY + (isSquare ? 36 : 54),
      innerW - 90,
      isSquare ? 78 : 112,
      isSquare ? 34 : 44,
      28,
      700,
      '"Bricolage Grotesque", sans-serif',
      1.12,
      2,
      'center'
    );

    drawParagraph(
      ctx,
      content.subtitle,
      W / 2,
      afterAchY + (isSquare ? 14 : 22),
      innerW - 140,
      isSquare ? 19 : 23,
      1.5,
      3,
      palette.muted,
      '"Plus Jakarta Sans", sans-serif',
      400,
      'center'
    );
    ctx.restore();

    // Bottom signature + verification QR
    const bottomY = H - (isStory ? 280 : isSquare ? 192 : 240);
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.primary, 0.18);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad + 24, bottomY - 26);
    ctx.lineTo(W - pad - 24, bottomY - 26);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.muted;
    ctx.font = `500 ${isSquare ? 15 : 18}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${content.locationText}, ${content.dateText}`, pad + 24, bottomY);

    // Signature line space
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad + 24, bottomY + (isSquare ? 74 : 92));
    ctx.lineTo(pad + 340, bottomY + (isSquare ? 74 : 92));
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${isSquare ? 21 : 25}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerName || brand.schoolName, pad + 24, bottomY + (isSquare ? 82 : 102));

    ctx.fillStyle = palette.primary;
    ctx.font = `600 ${isSquare ? 16 : 18}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerRole || 'Kepala Sekolah', pad + 24, bottomY + (isSquare ? 110 : 134));
    ctx.restore();

    if (content.showQr) {
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad - 24,
        bottomY + 4,
        isStory ? 148 : isSquare ? 112 : 132,
        content.qrLabel,
        true,
        palette.ink,
        palette.primary,
        'TERVERIFIKASI'
      );
    }
    return;
  }

  if (templateId === 'osis_event') {
    // Bold editorial split event poster
    drawBgMotif(false);
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, 16);

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      54,
      innerW - 140,
      74,
      palette.primary,
      palette.ink,
      palette.muted,
      onPrimary
    );

    // Kicker right line
    ctx.save();
    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pad, 160);
    ctx.lineTo(pad + 56, 160);
    ctx.stroke();

    ctx.fillStyle = palette.primary;
    ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(content.kicker || 'Acara Sekolah', pad + 72, 160);
    ctx.restore();

    // Big headline
    ctx.fillStyle = palette.ink;
    const headMaxH = isSquare ? 150 : isStory ? 260 : 190;
    const headStart = isSquare ? 64 : isStory ? 88 : 78;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      192,
      innerW,
      headMaxH,
      headStart,
      46,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.04,
      3
    );

    const afterSubY = drawParagraph(
      ctx,
      content.subtitle,
      pad,
      afterTitleY + 18,
      innerW - 40,
      isSquare ? 22 : 25,
      1.42,
      isSquare ? 2 : 3,
      palette.muted
    );

    // Footer height reserved
    const footerH = isStory ? 250 : 210;
    const metaH = 112;
    const photoY = afterSubY + 34;
    const photoH = Math.max(200, H - footerH - metaH - photoY - 24);

    if (content.showPhoto) {
      if (photoImg) {
        drawCoverImage(ctx, photoImg, pad, photoY, innerW, photoH, 20);
        // Subtle inner edge frame
        ctx.save();
        drawRoundedRect(ctx, pad, photoY, innerW, photoH, 20);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else {
        drawPhotoFallback(ctx, pad, photoY, innerW, photoH, 20, palette.primary, 'Unggah Foto Acara');
      }
    }

    // Meta row
    const metaY = H - footerH - metaH + 8;
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, metaY - 18);
    ctx.lineTo(W - pad, metaY - 18);
    ctx.stroke();
    ctx.restore();

    drawMetaColumns(
      ctx,
      [
        { label: 'Tanggal', value: content.dateText },
        { label: 'Waktu', value: content.timeText },
        { label: 'Lokasi', value: content.locationText },
      ],
      pad,
      metaY,
      innerW,
      palette.primary,
      palette.ink,
      'rgba(15, 23, 42, 0.12)'
    );

    // Solid footer band
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);

    // Accent bar top of footer
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, H - footerH, 160, 8);

    const fCenterY = H - footerH / 2;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimary;
    ctx.font = `800 ${isStory ? 38 : 34}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.ctaLabel || 'Daftar Sekarang', pad, fCenterY - 40);

    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 22px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.contactText || '', pad, fCenterY + 12);
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 148 : 132;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2,
        qrSize,
        content.qrLabel,
        true,
        onPrimary,
        onPrimaryMuted,
        qrVerifyTag
      );
    }
    return;
  }

  if (templateId === 'pengumuman_resmi') {
    // Formal institutional broadsheet with archival double border
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    // Subtle cream inner tone
    ctx.fillStyle = hexToRgba(palette.primary, 0.025);
    ctx.fillRect(36, 36, W - 72, H - 72);

    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 5;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.strokeStyle = hexToRgba(palette.primary, 0.35);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(50, 50, W - 100, H - 100);

    // Top letterhead centered
    const crestSize = isSquare ? 64 : 86;
    const topLogoY = isSquare ? 68 : 88;
    if (content.showLogo) {
      drawSchoolEmblem(
        ctx,
        logoImg,
        brand.schoolName,
        W / 2 - crestSize / 2,
        topLogoY,
        crestSize,
        palette.primary,
        onPrimary
      );
    }

    const headBaseY = content.showLogo ? topLogoY + crestSize + (isSquare ? 14 : 20) : isSquare ? 82 : 112;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.primary;
    ctx.font = `800 ${isSquare ? 28 : 34}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(brand.schoolName || 'Sekolah Resmi', W / 2, headBaseY);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 ${isSquare ? 18 : 21}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(brand.schoolSubtitle || '', W / 2, headBaseY + (isSquare ? 34 : 42));
    ctx.restore();

    // Double rule under letterhead
    const ruleY = headBaseY + (isSquare ? 68 : 88);
    ctx.fillStyle = palette.primary;
    ctx.fillRect(pad + 16, ruleY, innerW - 32, 4);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(pad + 16, ruleY + 9, innerW - 32, 2);

    // Kicker + doc number
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${isSquare ? 18 : 20}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.kicker || 'Pengumuman Resmi', W / 2, ruleY + (isSquare ? 22 : 34));

    if (content.docNumber) {
      ctx.fillStyle = palette.muted;
      ctx.font = `500 ${isSquare ? 15 : 18}px "JetBrains Mono", monospace`;
      ctx.fillText(content.docNumber, W / 2, ruleY + (isSquare ? 48 : 66));
    }
    ctx.restore();

    // Main title centered
    const titleStartY = ruleY + (content.docNumber ? (isSquare ? 82 : 116) : isSquare ? 60 : 86);
    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      W / 2,
      titleStartY,
      innerW - 60,
      isSquare ? 116 : 210,
      isSquare ? 48 : isStory ? 72 : 62,
      36,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.08,
      isSquare ? 2 : 3,
      'center'
    );

    const afterSubY = drawParagraph(
      ctx,
      content.subtitle,
      W / 2,
      afterTitleY + (isSquare ? 12 : 20),
      innerW - 96,
      isSquare ? 19 : 25,
      1.45,
      isSquare ? 2 : 3,
      palette.muted,
      '"Plus Jakarta Sans", sans-serif',
      400,
      'center'
    );

    // Clean boxed schedule summary band
    const bandY = afterSubY + (isStory ? 54 : isSquare ? 22 : 38);
    const bandH = isSquare ? 104 : 122;
    drawRoundedRect(ctx, pad + 16, bandY, innerW - 32, bandH, 10);
    ctx.fillStyle = hexToRgba(palette.primary, 0.06);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(palette.primary, 0.18);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawMetaColumns(
      ctx,
      [
        { label: 'Periode / Tanggal', value: content.dateText },
        { label: 'Waktu', value: content.timeText },
        { label: 'Tempat', value: content.locationText },
      ],
      pad + 44,
      bandY + (isSquare ? 18 : 26),
      innerW - 88,
      palette.primary,
      palette.ink,
      hexToRgba(palette.primary, 0.2)
    );

    // Points section
    const ptsY = bandY + bandH + (isStory ? 60 : isSquare ? 24 : 40);
    const ptEndY = drawNumberedPoints(
      ctx,
      content.points,
      pad + 24,
      ptsY,
      innerW - 48,
      palette.primary,
      palette.ink,
      hexToRgba(palette.primary, 0.14),
      isSquare ? 18 : 23,
      isStory ? 34 : isSquare ? 16 : 24
    );

    // Bottom official verification + signature row
    const bottomY = Math.max(ptEndY + 14, H - (isStory ? 280 : isSquare ? 186 : 230));
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.primary, 0.2);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad + 16, bottomY - 20);
    ctx.lineTo(W - pad - 16, bottomY - 20);
    ctx.stroke();
    ctx.restore();

    // Signer left
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = palette.muted;
    ctx.font = `500 ${isSquare ? 16 : 18}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerRole || 'Kepala Sekolah', pad + 18, bottomY + 6);

    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${isSquare ? 22 : 26}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.signerName || brand.schoolName, pad + 18, bottomY + 32);

    ctx.fillStyle = palette.primary;
    ctx.font = `600 ${isSquare ? 17 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.contactText || content.ctaLabel, pad + 18, bottomY + (isSquare ? 70 : 86));
    ctx.restore();

    // Anti-hoax QR right
    if (content.showQr) {
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad - 18,
        bottomY,
        isStory ? 148 : isSquare ? 112 : 130,
        content.qrLabel,
        true,
        palette.ink,
        palette.primary,
        'ANTI-HOAKS'
      );
    }
    return;
  }

  if (templateId === 'kantin_promo') {
    // Bold appetizing commercial promo poster for school canteen / UMKM
    drawBgMotif(false);
    const photoRatio = isSquare ? 0.44 : isStory ? 0.44 : 0.47;
    const photoH = Math.round(H * photoRatio);

    if (content.showPhoto && photoImg) {
      drawCoverImage(ctx, photoImg, 0, 0, W, photoH, 0);
      // Soft top scrim for brand readability
      const topScrim = ctx.createLinearGradient(0, 0, 0, 170);
      topScrim.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
      topScrim.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, W, 170);
    } else {
      drawPhotoFallback(ctx, 0, 0, W, photoH, 0, palette.primary, 'Unggah Foto Produk / Menu');
    }

    // Top locked brand mark over scrim
    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      46,
      innerW,
      64,
      palette.primary,
      content.showPhoto && photoImg ? '#FFFFFF' : palette.ink,
      content.showPhoto && photoImg ? 'rgba(255,255,255,0.85)' : palette.muted,
      onPrimary
    );

    // Bold offset price stamp overlapping photo edge
    if (content.priceText) {
      ctx.save();
      ctx.font = `800 50px "Bricolage Grotesque", sans-serif`;
      const tw = ctx.measureText(content.priceText).width;
      const bw = Math.max(250, tw + 68);
      const bh = 96;
      const bx = W - pad - bw;
      const by = photoH - bh / 2;

      // Crisp dark offset shadow (riso print feel)
      drawRoundedRect(ctx, bx + 8, by + 8, bw, bh, 16);
      ctx.fillStyle = '#0F172A';
      ctx.fill();

      drawRoundedRect(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = palette.primary;
      ctx.fill();

      ctx.fillStyle = onPrimary;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(content.priceText, bx + bw / 2, by + bh / 2 + 2);
      ctx.restore();
    }

    // Body area
    const bodyY = photoH + 64;
    ctx.save();
    ctx.fillStyle = palette.primary;
    ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(content.kicker || 'Promo Hari Ini', pad, bodyY);
    ctx.restore();

    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      bodyY + 36,
      innerW,
      isSquare ? 128 : isStory ? 220 : 170,
      isSquare ? 56 : isStory ? 80 : 68,
      44,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.05,
      2
    );

    const afterSubY = drawParagraph(
      ctx,
      content.subtitle,
      pad,
      afterTitleY + 18,
      innerW - 24,
      isSquare ? 22 : 25,
      1.45,
      isSquare ? 2 : 3,
      palette.muted
    );

    // Order info strip above footer
    const footerH = isStory ? 260 : 210;
    const metaY = Math.min(afterSubY + 42, H - footerH - 110);
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, metaY - 20);
    ctx.lineTo(W - pad, metaY - 20);
    ctx.stroke();
    ctx.restore();

    drawMetaColumns(
      ctx,
      [
        { label: 'Buka', value: content.dateText },
        { label: 'Pengambilan', value: content.timeText },
        { label: 'Lokasi Stan', value: content.locationText },
      ],
      pad,
      metaY,
      innerW,
      palette.primary,
      palette.ink,
      'rgba(15, 23, 42, 0.12)'
    );

    // High-contrast bottom strip with QRIS
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, H - footerH, W, footerH);

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, 8);

    const fMidY = H - footerH / 2;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isStory ? 40 : 34}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.ctaLabel || 'Pesan Cepat via WA', pad, fMidY - 40);

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `600 24px "JetBrains Mono", monospace`;
    ctx.fillText(content.contactText || '', pad, fMidY + 12);
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 148 : 132;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2 + 4,
        qrSize,
        content.qrLabel,
        true,
        '#FFFFFF',
        'rgba(255,255,255,0.68)',
        content.showQrisBadge ? 'QRIS READY' : 'PESAN CEPAT',
        content.showQrisBadge
      );
    }
    return;
  }

  if (templateId === 'anti_bullying') {
    // Bold high-contrast graphic campaign poster
    drawBgMotif(false);
    const heroH = Math.round(H * (isSquare ? 0.52 : isStory ? 0.5 : 0.52));
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, heroH);

    // Subtle geometric diagonal accent stripes on hero right
    ctx.save();
    ctx.fillStyle = hexToRgba(onPrimary, 0.06);
    ctx.beginPath();
    ctx.moveTo(W * 0.65, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, heroH);
    ctx.lineTo(W * 0.45, heroH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, heroH);
    ctx.clip();
    drawBgMotif(true);
    ctx.restore();

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      58,
      innerW - 140,
      70,
      onPrimary,
      onPrimary,
      onPrimaryMuted,
      palette.primary
    );

    // Shield vector icon top right
    drawShieldGraphic(
      ctx,
      W - pad - 44,
      94,
      82,
      onPrimary,
      hexToRgba(onPrimary, 0.14)
    );

    // Kicker
    ctx.save();
    ctx.fillStyle = palette.secondary === palette.primary ? onPrimary : palette.secondary;
    ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(content.kicker || 'Sekolah Aman', pad, 178);
    ctx.restore();

    // Big authoritative headline
    ctx.fillStyle = onPrimary;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      222,
      innerW,
      heroH - 360,
      isSquare ? 68 : isStory ? 96 : 84,
      48,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.03,
      3
    );

    drawParagraph(
      ctx,
      content.subtitle,
      pad,
      afterTitleY + 24,
      innerW - 60,
      isSquare ? 22 : 26,
      1.45,
      3,
      onPrimaryMuted
    );

    // Bottom clean light action zone
    const actionY = heroH + (isStory ? 68 : 50);
    ctx.save();
    ctx.fillStyle = palette.primary;
    ctx.font = `700 20px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('Langkah yang Bisa Kamu Lakukan', pad, actionY);
    ctx.restore();

    const ptsEnd = drawNumberedPoints(
      ctx,
      content.points,
      pad,
      actionY + 46,
      innerW,
      palette.primary,
      palette.ink,
      'rgba(15, 23, 42, 0.12)',
      isSquare ? 21 : 25,
      isStory ? 44 : 28
    );

    // Hotline footer strip
    const footerH = isStory ? 240 : 196;
    const footerY = Math.max(ptsEnd + 20, H - footerH);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, footerY, W, H - footerY);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 32px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.contactText || 'Hotline Guru BK', pad, footerY + (H - footerY) / 2 - 36);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = `500 21px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      `${content.ctaLabel} · ${content.locationText}`,
      pad,
      footerY + (H - footerY) / 2 + 12
    );
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 142 : 126;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        footerY + (H - footerY - qrSize) / 2,
        qrSize,
        content.qrLabel,
        true,
        '#FFFFFF',
        'rgba(255,255,255,0.68)',
        'LAPOR ANONIM'
      );
    }
    return;
  }

  if (templateId === 'adiwiyata_sampah') {
    // Fresh clean eco poster with botanical line-art & photo frame
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, W, H);
    drawBgMotif(false);

    // Subtle botanical corner accent
    drawLeafAccent(ctx, W - 78, 86, 110, hexToRgba(palette.primary, 0.22));
    drawLeafAccent(ctx, W - 140, 116, 70, hexToRgba(palette.primary, 0.14));

    drawBrandHeader(
      ctx,
      logoImg,
      brand,
      content,
      pad,
      54,
      innerW - 140,
      70,
      palette.primary,
      palette.ink,
      palette.muted,
      onPrimary
    );

    ctx.save();
    ctx.fillStyle = palette.primary;
    ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(content.kicker || 'Gerakan Adiwiyata', pad, 152);
    ctx.restore();

    ctx.fillStyle = palette.ink;
    const afterTitleY = drawFittedHeadline(
      ctx,
      content.title,
      pad,
      188,
      innerW - 30,
      isSquare ? 132 : 185,
      isSquare ? 56 : isStory ? 80 : 68,
      44,
      800,
      '"Bricolage Grotesque", sans-serif',
      1.04,
      2
    );

    // Photo strip with rate highlight badge
    const photoY = afterTitleY + 26;
    const photoH = isSquare ? 250 : isStory ? 460 : 320;
    if (content.showPhoto) {
      if (photoImg) {
        drawCoverImage(ctx, photoImg, pad, photoY, innerW, photoH, 20);
      } else {
        drawPhotoFallback(ctx, pad, photoY, innerW, photoH, 20, palette.primary, 'Unggah Foto Bank Sampah');
      }

      if (content.priceText) {
        ctx.save();
        ctx.font = `800 34px "JetBrains Mono", monospace`;
        const tw = ctx.measureText(content.priceText).width;
        const bw = tw + 48;
        const bh = 68;
        const bx = pad + 24;
        const by = photoY + photoH - bh - 24;
        drawRoundedRect(ctx, bx, by, bw, bh, 12);
        ctx.fillStyle = palette.primary;
        ctx.fill();
        ctx.fillStyle = onPrimary;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(content.priceText, bx + bw / 2, by + bh / 2 + 1);
        ctx.restore();
      }
    }

    const ptsY = (content.showPhoto ? photoY + photoH : afterTitleY) + 36;
    drawNumberedPoints(
      ctx,
      content.points,
      pad,
      ptsY,
      innerW,
      palette.primary,
      palette.ink,
      hexToRgba(palette.primary, 0.14),
      isSquare ? 20 : 23,
      isStory ? 34 : 24
    );

    const footerH = isStory ? 250 : 210;
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);

    // Top yellow/secondary hairline
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, H - footerH, W, 6);

    const fY = H - footerH + 34;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = onPrimary;
    ctx.font = `800 30px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(content.dateText || 'Setiap Jumat', pad, fY);

    ctx.fillStyle = onPrimaryMuted;
    ctx.font = `500 21px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${content.timeText} · ${content.locationText}`, pad, fY + 46);
    ctx.fillText(content.contactText || content.ctaLabel, pad, fY + 84);
    ctx.restore();

    if (content.showQr) {
      const qrSize = isStory ? 142 : 128;
      drawQrBlock(
        ctx,
        qrCanvas,
        W - pad,
        H - footerH + (footerH - qrSize) / 2 + 2,
        qrSize,
        content.qrLabel,
        true,
        onPrimary,
        onPrimaryMuted,
        'CEK POIN'
      );
    }
    return;
  }

  // Template 6: ppdb_rekrutmen — Modern structured campus recruitment poster
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  drawBgMotif(false);

  // Left vertical geometric accent bar (very subtle editorial stripe on outer edge)
  ctx.fillStyle = palette.primary;
  ctx.fillRect(0, 0, 20, H);

  drawBrandHeader(
    ctx,
    logoImg,
    brand,
    content,
    pad,
    54,
    innerW - 220,
    70,
    palette.primary,
    palette.ink,
    palette.muted,
    onPrimary
  );

  // Right-aligned kicker text (no pill!)
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.secondary;
  ctx.font = `700 20px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker || '2027/2028', W - pad, 88);
  ctx.restore();

  ctx.fillStyle = palette.ink;
  const afterTitleY = drawFittedHeadline(
    ctx,
    content.title,
    pad,
    158,
    innerW,
    isSquare ? 136 : 196,
    isSquare ? 60 : isStory ? 84 : 74,
    46,
    800,
    '"Bricolage Grotesque", sans-serif',
    1.03,
    2
  );

  const afterSubY = drawParagraph(
    ctx,
    content.subtitle,
    pad,
    afterTitleY + 14,
    innerW - 40,
    isSquare ? 21 : 24,
    1.42,
    2,
    palette.muted
  );

  const photoY = afterSubY + 28;
  const photoH = isSquare ? 236 : isStory ? 440 : 300;
  if (content.showPhoto) {
    if (photoImg) {
      drawCoverImage(ctx, photoImg, pad, photoY, innerW, photoH, 16);
    } else {
      drawPhotoFallback(ctx, pad, photoY, innerW, photoH, 16, palette.primary, 'Unggah Foto Gedung / Kegiatan');
    }
  }

  const ptsY = (content.showPhoto ? photoY + photoH : afterSubY) + 34;
  drawNumberedPoints(
    ctx,
    content.points,
    pad,
    ptsY,
    innerW,
    palette.secondary,
    palette.ink,
    'rgba(15, 23, 42, 0.1)',
    isSquare ? 20 : 23,
    isStory ? 34 : 22
  );

  const footerH = isStory ? 260 : 218;
  ctx.fillStyle = palette.primary;
  ctx.fillRect(0, H - footerH, W, footerH);

  drawMetaColumns(
    ctx,
    [
      { label: 'Pendaftaran', value: content.dateText },
      { label: 'Lokasi', value: content.locationText },
    ],
    pad,
    H - footerH + 34,
    innerW - (content.showQr ? 260 : 0),
    palette.secondary,
    onPrimary,
    hexToRgba(onPrimary, 0.2)
  );

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = onPrimaryMuted;
  ctx.font = `600 20px "JetBrains Mono", monospace`;
  ctx.fillText(content.contactText || content.ctaLabel, pad, H - 56);
  ctx.restore();

  if (content.showQr) {
    const qrSize = isStory ? 148 : 136;
    drawQrBlock(
      ctx,
      qrCanvas,
      W - pad,
      H - footerH + (footerH - qrSize) / 2,
      qrSize,
      content.qrLabel,
      true,
      onPrimary,
      onPrimaryMuted,
      'PORTAL RESMI'
    );
  }
  }
}

export async function exportPosterToDataUrl(
  opts: RenderPosterOptions,
  format: 'png' | 'jpeg' = 'png',
  quality = 0.92
): Promise<string> {
  const offscreen = document.createElement('canvas');
  await renderPosterToCanvas(offscreen, { ...opts, renderScale: opts.renderScale ?? 2 });
  if (format === 'jpeg') {
    return offscreen.toDataURL('image/jpeg', quality);
  }
  return offscreen.toDataURL('image/png');
}

export async function exportPosterThumbnail(opts: RenderPosterOptions): Promise<string> {
  const offscreen = document.createElement('canvas');
  await renderPosterToCanvas(offscreen, { ...opts, renderScale: 1 });
  const thumb = document.createElement('canvas');
  const maxW = 540;
  const scale = maxW / offscreen.width;
  thumb.width = maxW;
  thumb.height = Math.round(offscreen.height * scale);
  const tctx = thumb.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(offscreen, 0, 0, thumb.width, thumb.height);
  }
  return thumb.toDataURL('image/jpeg', 0.88);
}
