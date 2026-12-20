import {
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  OverlayLayer,
  PhotoFilterId,
  PosterContent,
  PosterFontStyle,
} from '../types';

export interface ExtraLayoutContext {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  pad: number;
  innerW: number;
  isStory: boolean;
  isSquare: boolean;
  ratio: AspectRatioPreset;
  palette: ColorPalette;
  brand: BrandKit;
  content: PosterContent;
  photoImg: HTMLImageElement | null;
  logoImg: HTMLImageElement | null;
  qrCanvas: HTMLCanvasElement | null;
  onPrimary: string;
  onPrimaryMuted: string;
  displayFont: string;
  titleText: string;
  photoFilterCss: string;
  drawPattern: (isDarkBg: boolean) => void;
}

export function getDisplayFontFamily(style?: PosterFontStyle): string {
  switch (style) {
    case 'editorial':
      return '"Playfair Display", Georgia, serif';
    case 'condensed':
      return '"Oswald", "Bricolage Grotesque", sans-serif';
    case 'mono':
      return '"JetBrains Mono", ui-monospace, monospace';
    default:
      return '"Bricolage Grotesque", sans-serif';
  }
}

export function getPhotoFilterCss(filter?: PhotoFilterId): string {
  switch (filter) {
    case 'warm':
      return 'sepia(0.24) saturate(1.18) brightness(1.03)';
    case 'mono':
      return 'grayscale(1) contrast(1.12)';
    case 'contrast':
      return 'contrast(1.24) saturate(1.16)';
    case 'fade':
      return 'contrast(0.88) brightness(1.08) saturate(0.82)';
    default:
      return 'none';
  }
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

function roundRect(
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

function drawFilteredCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  filterCss: string
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  ctx.clip();
  if (filterCss && filterCss !== 'none') {
    ctx.filter = filterCss;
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

function wrapText(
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

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  startSize: number,
  minSize: number,
  weight: number,
  fontFamily: string,
  lineHeight: number,
  maxLines: number,
  align: CanvasTextAlign = 'left'
): number {
  let fs = startSize;
  let lines: string[] = [];
  while (fs >= minSize) {
    ctx.font = `${weight} ${fs}px ${fontFamily}`;
    lines = wrapText(ctx, text, maxWidth, maxLines);
    if (lines.length * fs * lineHeight <= maxHeight) break;
    fs -= 2;
  }
  ctx.font = `${weight} ${fs}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * fs * lineHeight));
  return y + lines.length * fs * lineHeight;
}

function drawParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  lineHeight: number,
  maxLines: number,
  color: string,
  align: CanvasTextAlign = 'left',
  weight = 400
): number {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, text, maxWidth, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lineHeight));
  ctx.restore();
  return y + lines.length * size * lineHeight;
}

function drawMiniQr(
  ctx: CanvasRenderingContext2D,
  qrCanvas: HTMLCanvasElement | null,
  xRight: number,
  y: number,
  size: number,
  label: string,
  subLabel: string,
  labelColor: string,
  subColor: string,
  showQris = false
) {
  if (!qrCanvas) return;
  const qx = xRight - size;
  ctx.save();
  roundRect(ctx, qx, y, size, size, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const p = Math.round(size * 0.09);
  ctx.drawImage(qrCanvas, qx + p, y + p, size - p * 2, size - p * 2);

  if (showQris) {
    const bw = Math.round(size * 0.62);
    const bh = 20;
    roundRect(ctx, qx + (size - bw) / 2, y - 9, bw, bh, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QRIS / CEK', qx + size / 2, y + 1);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = labelColor;
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(label || 'Verifikasi', qx - 16, y + size * 0.22);

  ctx.fillStyle = subColor;
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText(subLabel, qx - 16, y + size * 0.54);
  ctx.restore();
}

function drawCrest(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  brand: BrandKit,
  content: PosterContent,
  x: number,
  y: number,
  size: number,
  primary: string,
  onPrimary: string,
  inkColor: string,
  mutedColor: string
) {
  let tx = x;
  if (content.showLogo) {
    ctx.save();
    roundRect(ctx, x, y, size, size, size * 0.22);
    if (logoImg) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      const pad = size * 0.12;
      const inner = size - pad * 2;
      const r = logoImg.width / logoImg.height;
      const dw = r > 1 ? inner : inner * r;
      const dh = r > 1 ? inner / r : inner;
      ctx.drawImage(logoImg, x + pad + (inner - dw) / 2, y + pad + (inner - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = primary;
      ctx.fill();
      const init = (brand.schoolName || 'SK')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('');
      ctx.fillStyle = onPrimary;
      ctx.font = `800 ${Math.round(size * 0.38)}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(init || 'SK', x + size / 2, y + size / 2 + 1);
    }
    ctx.restore();
    tx = x + size + 16;
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = inkColor;
  ctx.font = `700 ${Math.round(size * 0.36)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(wrapText(ctx, brand.schoolName, 440, 1)[0] || '', tx, y + size * 0.1);
  ctx.fillStyle = mutedColor;
  ctx.font = `500 ${Math.round(size * 0.24)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(wrapText(ctx, brand.schoolSubtitle, 440, 1)[0] || '', tx, y + size * 0.56);
  ctx.restore();
}

export function renderMagazineCover(c: ExtraLayoutContext) {
  const { ctx, W, H, pad, innerW, isStory, isSquare, palette, brand, content, photoImg, logoImg, qrCanvas, displayFont, titleText, photoFilterCss } = c;
  const overlay = Math.min(0.85, Math.max(0.15, content.overlayStrength ?? 0.52));

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, W, H);

  if (content.showPhoto && photoImg) {
    drawFilteredCover(ctx, photoImg, 0, 0, W, H, 0, photoFilterCss);
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, palette.primary);
    grad.addColorStop(1, '#09090B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // Dramatic magazine scrim
  const topG = ctx.createLinearGradient(0, 0, 0, 290);
  topG.addColorStop(0, `rgba(9,9,11,${Math.min(0.85, overlay + 0.24)})`);
  topG.addColorStop(1, 'rgba(9,9,11,0)');
  ctx.fillStyle = topG;
  ctx.fillRect(0, 0, W, 290);

  const botG = ctx.createLinearGradient(0, H * 0.36, 0, H);
  botG.addColorStop(0, 'rgba(9,9,11,0)');
  botG.addColorStop(0.45, `rgba(9,9,11,${overlay})`);
  botG.addColorStop(1, `rgba(9,9,11,${Math.min(0.96, overlay + 0.38)})`);
  ctx.fillStyle = botG;
  ctx.fillRect(0, H * 0.36, W, H * 0.64);

  c.drawPattern(true);

  // Masthead header
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(content.kicker || 'MAGAZINE ISSUE', pad, 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.secondary === palette.primary ? '#FBBF24' : palette.secondary;
  ctx.fillText(content.docNumber || 'VOL. 01', W - pad, 56);

  // Thin editorial rule
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(pad, 92, innerW, 2);
  ctx.restore();

  drawCrest(ctx, logoImg, brand, content, pad, 114, 54, '#FFFFFF', '#09090B', '#FFFFFF', 'rgba(255,255,255,0.72)');

  // Price / tag highlight floating right
  if (content.priceText) {
    ctx.save();
    ctx.font = '800 26px "JetBrains Mono", monospace';
    const tw = ctx.measureText(content.priceText).width;
    const bw = tw + 40;
    const bh = 54;
    roundRect(ctx, W - pad - bw, 114, bw, bh, 8);
    ctx.fillStyle = palette.secondary;
    ctx.fill();
    ctx.fillStyle = getReadableOnColor(palette.secondary);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(content.priceText, W - pad - bw / 2, 114 + bh / 2 + 1);
    ctx.restore();
  }

  // Bottom editorial stack
  const footerH = content.showQr ? (isStory ? 176 : 148) : 96;
  const subFont = isSquare ? 21 : 24;
  ctx.font = `400 ${subFont}px "Plus Jakarta Sans", sans-serif`;
  const subLines = wrapText(ctx, content.subtitle, innerW - 40, 3);
  const subH = subLines.length * subFont * 1.44;
  const subY = H - footerH - 58 - subH;

  const titleBoxH = isSquare ? 168 : isStory ? 280 : 220;
  const titleY = subY - 34 - titleBoxH;

  ctx.fillStyle = '#FFFFFF';
  drawFittedText(
    ctx,
    titleText,
    pad,
    titleY,
    innerW,
    titleBoxH,
    isSquare ? 78 : isStory ? 112 : 96,
    48,
    800,
    displayFont,
    0.98,
    3
  );

  ctx.fillStyle = palette.secondary;
  ctx.fillRect(pad, subY - 22, 84, 5);
  drawParagraph(ctx, content.subtitle, pad, subY, innerW - 40, subFont, 1.44, 3, 'rgba(255,255,255,0.88)');

  // Footer rule
  const fy = H - footerH - 18;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(pad, fy, innerW, 1.5);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${isSquare ? 24 : 28}px "Bricolage Grotesque", sans-serif`;
  ctx.fillText(content.ctaLabel || content.dateText, pad, fy + 26);

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${content.dateText} · ${content.locationText}`, pad, fy + 66);
  ctx.fillText(content.contactText || '', pad, fy + 96);
  ctx.restore();

  if (content.showQr) {
    drawMiniQr(
      ctx,
      qrCanvas,
      W - pad,
      fy + 22,
      isStory ? 132 : 112,
      content.qrLabel,
      content.showQrisBadge ? 'QRIS READY' : 'SCAN RESMI',
      '#FFFFFF',
      'rgba(255,255,255,0.7)',
      content.showQrisBadge
    );
  }
}

export function renderBrutalistQuote(c: ExtraLayoutContext) {
  const { ctx, W, H, pad, innerW, isStory, isSquare, palette, brand, content, logoImg, qrCanvas, onPrimary, onPrimaryMuted, displayFont, titleText } = c;

  ctx.fillStyle = palette.primary;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural circle rings in background
  ctx.save();
  ctx.strokeStyle = hexToRgba(onPrimary, 0.08);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W * 0.9, H * 0.14, 240, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W * 0.1, H * 0.88, 190, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  c.drawPattern(true);

  drawCrest(ctx, logoImg, brand, content, pad, 62, 66, onPrimary, palette.primary, onPrimary, onPrimaryMuted);

  if (content.priceText) {
    ctx.save();
    ctx.font = '800 30px "JetBrains Mono", monospace';
    const tw = ctx.measureText(content.priceText).width;
    const bw = tw + 44;
    const bh = 62;
    roundRect(ctx, W - pad - bw, 62, bw, bh, 10);
    ctx.fillStyle = palette.secondary === palette.primary ? '#FFFFFF' : palette.secondary;
    ctx.fill();
    ctx.fillStyle = getReadableOnColor(palette.secondary === palette.primary ? '#FFFFFF' : palette.secondary);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(content.priceText, W - pad - bw / 2, 62 + bh / 2 + 1);
    ctx.restore();
  }

  // Kicker
  const midStartY = isSquare ? 200 : isStory ? 340 : 250;
  ctx.save();
  ctx.fillStyle = palette.secondary === palette.primary ? onPrimaryMuted : palette.secondary;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(content.kicker || 'CATATAN', pad, midStartY);
  ctx.restore();

  // Giant bold quote headline
  ctx.fillStyle = onPrimary;
  const maxHeadH = isSquare ? 320 : isStory ? 600 : 450;
  const afterTitleY = drawFittedText(
    ctx,
    titleText,
    pad,
    midStartY + 46,
    innerW,
    maxHeadH,
    isSquare ? 84 : isStory ? 124 : 104,
    52,
    800,
    displayFont,
    1.0,
    4
  );

  ctx.fillStyle = palette.secondary === palette.primary ? onPrimary : palette.secondary;
  ctx.fillRect(pad, afterTitleY + 26, 128, 7);

  drawParagraph(
    ctx,
    content.subtitle,
    pad,
    afterTitleY + 56,
    innerW - 60,
    isSquare ? 24 : isStory ? 30 : 27,
    1.46,
    4,
    onPrimaryMuted
  );

  // Clean bottom band
  const fy = H - (isStory ? 226 : isSquare ? 172 : 200);
  ctx.fillStyle = hexToRgba(onPrimary, 0.22);
  ctx.fillRect(pad, fy - 24, innerW, 2);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = onPrimary;
  ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
  ctx.fillText(content.ctaLabel || content.dateText, pad, fy + 10);
  ctx.fillStyle = onPrimaryMuted;
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${content.dateText} · ${content.locationText}`, pad, fy + 52);
  ctx.fillText(content.contactText || '', pad, fy + 86);
  ctx.restore();

  if (content.showQr) {
    drawMiniQr(
      ctx,
      qrCanvas,
      W - pad,
      fy + 4,
      isStory ? 132 : 114,
      content.qrLabel,
      content.showQrisBadge ? 'QRIS READY' : 'CEK RESMI',
      onPrimary,
      onPrimaryMuted,
      content.showQrisBadge
    );
  }
}

export function renderSplitVersus(c: ExtraLayoutContext) {
  const { ctx, W, H, pad, innerW, isStory, isSquare, palette, brand, content, photoImg, logoImg, qrCanvas, onPrimary, onPrimaryMuted, displayFont, titleText, photoFilterCss } = c;

  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(0, 0, W, H);

  const photoH = Math.round(H * (isSquare ? 0.44 : isStory ? 0.46 : 0.46));
  if (content.showPhoto && photoImg) {
    drawFilteredCover(ctx, photoImg, 0, 0, W, photoH, 0, photoFilterCss);
    const sc = ctx.createLinearGradient(0, 0, 0, photoH);
    sc.addColorStop(0, 'rgba(11,15,25,0.68)');
    sc.addColorStop(0.5, 'rgba(11,15,25,0.12)');
    sc.addColorStop(1, 'rgba(11,15,25,0.92)');
    ctx.fillStyle = sc;
    ctx.fillRect(0, 0, W, photoH);
  } else {
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, photoH);
  }

  c.drawPattern(true);

  drawCrest(ctx, logoImg, brand, content, pad, 46, 62, palette.primary, onPrimary, '#FFFFFF', 'rgba(255,255,255,0.78)');

  // Tournament kicker tag top right
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(content.docNumber || content.kicker, W - pad, 76);
  ctx.restore();

  // Headline anchored bottom of photo
  ctx.fillStyle = '#FFFFFF';
  drawFittedText(
    ctx,
    titleText,
    pad,
    photoH - (isSquare ? 132 : 172),
    innerW,
    130,
    isSquare ? 56 : 74,
    38,
    800,
    displayFont,
    1.0,
    2
  );

  // VS Matchup Bar overlapping photo split
  const barY = photoH + 22;
  const barH = isSquare ? 114 : 138;
  const teamW = (innerW - 116) / 2;

  // Team A
  roundRect(ctx, pad, barY, teamW, barH, 14);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.save();
  ctx.fillStyle = onPrimary;
  ctx.font = `800 ${isSquare ? 34 : 42}px ${displayFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(wrapText(ctx, content.ctaLabel || 'TIM A', teamW - 28, 1)[0] || 'TIM A', pad + teamW / 2, barY + barH / 2 + 2);
  ctx.restore();

  // Center VS badge
  ctx.save();
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(W / 2, barY + barH / 2, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0B0F19';
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', W / 2, barY + barH / 2 + 1);
  ctx.restore();

  // Team B
  const rightX = W - pad - teamW;
  roundRect(ctx, rightX, barY, teamW, barH, 14);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${isSquare ? 34 : 42}px ${displayFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(wrapText(ctx, content.contactText || 'TIM B', teamW - 28, 1)[0] || 'TIM B', rightX + teamW / 2, barY + barH / 2 + 2);
  ctx.restore();

  // Prize / info highlight
  const infoY = barY + barH + (isSquare ? 28 : 42);
  if (content.priceText) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(content.priceText, W / 2, infoY);
    ctx.restore();
  }

  drawParagraph(
    ctx,
    content.subtitle,
    W / 2,
    infoY + (content.priceText ? 44 : 8),
    innerW - 80,
    isSquare ? 20 : 24,
    1.45,
    2,
    'rgba(255,255,255,0.78)',
    'center'
  );

  // Schedule bottom band
  const footerY = H - (isStory ? 236 : isSquare ? 168 : 206);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(pad, footerY - 22, innerW, 2);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
  ctx.fillText(content.dateText || 'Segera', pad, footerY + 10);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${content.timeText} · ${content.locationText}`, pad, footerY + 54);
  ctx.restore();

  if (content.showQr) {
    drawMiniQr(
      ctx,
      qrCanvas,
      W - pad,
      footerY + 4,
      isStory ? 132 : 112,
      content.qrLabel,
      'JADWAL LAGA',
      '#FFFFFF',
      onPrimaryMuted
    );
  }
}

export function renderMenuBoard(c: ExtraLayoutContext) {
  const { ctx, W, H, pad, innerW, isStory, isSquare, palette, brand, content, photoImg, logoImg, qrCanvas, onPrimary, onPrimaryMuted, displayFont, titleText, photoFilterCss } = c;

  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, W, H);
  c.drawPattern(false);
  ctx.fillStyle = palette.primary;
  ctx.fillRect(0, 0, W, 16);

  drawCrest(ctx, logoImg, brand, content, pad, isSquare ? 36 : 48, 60, palette.primary, onPrimary, palette.ink, palette.muted);

  if (content.priceText) {
    ctx.save();
    ctx.font = '700 22px "JetBrains Mono", monospace';
    const tw = ctx.measureText(content.priceText).width;
    const bw = tw + 34;
    const bh = 50;
    roundRect(ctx, W - pad - bw, isSquare ? 38 : 52, bw, bh, 8);
    ctx.fillStyle = palette.primary;
    ctx.fill();
    ctx.fillStyle = onPrimary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(content.priceText, W - pad - bw / 2, (isSquare ? 38 : 52) + bh / 2 + 1);
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = palette.primary;
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(content.kicker || 'DAFTAR HARGA', pad, isSquare ? 116 : 134);
  ctx.restore();

  ctx.fillStyle = palette.ink;
  const afterTitleY = drawFittedText(
    ctx,
    titleText,
    pad,
    isSquare ? 144 : 164,
    innerW,
    isSquare ? 70 : 96,
    isSquare ? 48 : isStory ? 68 : 58,
    36,
    800,
    displayFont,
    1.04,
    1
  );

  const afterSubY = drawParagraph(
    ctx,
    content.subtitle,
    pad,
    afterTitleY + 8,
    innerW - 20,
    isSquare ? 18 : 21,
    1.4,
    2,
    palette.muted
  );

  let cursorY = afterSubY + (isSquare ? 20 : 28);
  if (content.showPhoto && photoImg) {
    const ph = isSquare ? 180 : isStory ? 340 : 236;
    drawFilteredCover(ctx, photoImg, pad, cursorY, innerW, ph, 16, photoFilterCss);
    cursorY += ph + 26;
  }

  // Crisp itemized menu / ledger rows
  const items = content.menuItems && content.menuItems.length > 0
    ? content.menuItems
    : [{ label: 'Item Contoh', detail: 'Keterangan singkat', value: 'Rp 10.000' }];

  const footerH = isStory ? 236 : isSquare ? 156 : 196;
  const availH = Math.max(220, H - footerH - cursorY - 26);
  const rowStep = Math.min(isSquare ? 76 : 94, availH / items.length);

  items.forEach((it, idx) => {
    const ry = cursorY + idx * rowStep;
    const isTotal = idx === items.length - 1 && it.label.toLowerCase().includes('total');

    if (isTotal) {
      roundRect(ctx, pad, ry - 4, innerW, rowStep - 6, 10);
      ctx.fillStyle = hexToRgba(palette.primary, 0.1);
      ctx.fill();
    } else if (idx > 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.fillRect(pad, ry - 8, innerW, 1.5);
    }

    const px = isTotal ? pad + 18 : pad;
    const rightX = isTotal ? W - pad - 18 : W - pad;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = isTotal ? palette.primary : palette.ink;
    ctx.font = `700 ${isSquare ? 22 : 25}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(wrapText(ctx, it.label, innerW - 220, 1)[0] || it.label, px, ry + 8);

    if (it.detail) {
      ctx.fillStyle = palette.muted;
      ctx.font = `400 ${isSquare ? 16 : 18}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(wrapText(ctx, it.detail, innerW - 220, 1)[0] || it.detail, px, ry + 40);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = palette.primary;
    ctx.font = `700 ${isSquare ? 22 : 25}px "JetBrains Mono", monospace`;
    ctx.fillText(it.value, rightX, ry + 14);
    ctx.restore();
  });

  // Footer
  ctx.fillStyle = palette.primary;
  ctx.fillRect(0, H - footerH, W, footerH);
  ctx.fillStyle = palette.secondary;
  ctx.fillRect(0, H - footerH, W, 6);

  const fy = H - footerH + (isSquare ? 30 : 40);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = onPrimary;
  ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
  ctx.fillText(content.ctaLabel || 'Pesan Sekarang', pad, fy);
  ctx.fillStyle = onPrimaryMuted;
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${content.locationText} · ${content.contactText}`, pad, fy + 44);
  ctx.fillText(`${content.dateText} · ${content.timeText}`, pad, fy + 78);
  ctx.restore();

  if (content.showQr) {
    drawMiniQr(
      ctx,
      qrCanvas,
      W - pad,
      H - footerH + (footerH - (isStory ? 132 : 112)) / 2,
      isStory ? 132 : 112,
      content.qrLabel,
      content.showQrisBadge ? 'QRIS READY' : 'CEK DETAIL',
      onPrimary,
      onPrimaryMuted,
      content.showQrisBadge
    );
  }
}

export function renderRetroPolaroid(c: ExtraLayoutContext) {
  const { ctx, W, H, pad, isStory, isSquare, palette, brand, content, photoImg, logoImg, qrCanvas, displayFont, titleText, photoFilterCss } = c;

  // Soft warm print background
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, W, H);

  c.drawPattern(false);

  // Top subtle kicker bar
  drawCrest(ctx, logoImg, brand, content, pad, isSquare ? 36 : 54, 52, palette.primary, '#FFFFFF', palette.ink, palette.muted);

  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.primary;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(content.kicker || 'POLAROID FRAME', W - pad, isSquare ? 62 : 80);
  ctx.restore();

  // Tactile Polaroid card
  const cardW = isSquare ? 780 : isStory ? 860 : 860;
  const cardH = isSquare ? 760 : isStory ? 1160 : 970;
  const cardX = (W - cardW) / 2;
  const cardY = isSquare ? 132 : isStory ? 240 : 158;
  const borderPad = 36;
  const imgH = isSquare ? 480 : isStory ? 760 : 620;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  roundRect(ctx, cardX, cardY, cardW, cardH, 6);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  // Subtle top tape rectangle accent
  ctx.save();
  ctx.fillStyle = hexToRgba(palette.secondary, 0.55);
  ctx.translate(W / 2, cardY - 4);
  ctx.rotate(-0.04);
  ctx.fillRect(-76, -16, 152, 34);
  ctx.restore();

  const imgX = cardX + borderPad;
  const imgY = cardY + borderPad;
  const imgW = cardW - borderPad * 2;
  if (content.showPhoto && photoImg) {
    drawFilteredCover(ctx, photoImg, imgX, imgY, imgW, imgH, 2, photoFilterCss);
  } else {
    ctx.fillStyle = hexToRgba(palette.primary, 0.1);
    ctx.fillRect(imgX, imgY, imgW, imgH);
    ctx.fillStyle = palette.primary;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Unggah Foto Polaroid', imgX + imgW / 2, imgY + imgH / 2);
  }

  // Bottom caption area inside polaroid
  const capY = imgY + imgH + (isSquare ? 26 : 38);
  ctx.fillStyle = palette.ink;
  const afterT = drawFittedText(
    ctx,
    titleText,
    imgX,
    capY,
    imgW,
    isSquare ? 72 : 108,
    isSquare ? 42 : 54,
    30,
    700,
    displayFont,
    1.08,
    2
  );

  drawParagraph(
    ctx,
    content.subtitle,
    imgX,
    afterT + 10,
    imgW - (content.showQr ? 150 : 0),
    isSquare ? 18 : 21,
    1.42,
    2,
    palette.muted
  );

  // Stamp metadata bottom inside polaroid
  ctx.save();
  ctx.fillStyle = palette.primary;
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(
    `${content.dateText} · ${content.timeText} · ${content.locationText}`,
    imgX,
    cardY + cardH - 28
  );
  ctx.restore();

  if (content.showQr) {
    drawMiniQr(
      ctx,
      qrCanvas,
      cardX + cardW - borderPad,
      cardY + cardH - 124,
      96,
      '',
      '',
      palette.ink,
      palette.muted
    );
  }

  // Bottom subtle account/caption line outside card
  ctx.save();
  ctx.fillStyle = palette.muted;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${content.ctaLabel} · ${content.contactText}`, W / 2, H - 46);
  ctx.restore();
}

export function drawOuterEditorialFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.restore();
}

export function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points = 12
) {
  const innerR = outerR * 0.72;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawOverlayLayers(
  ctx: CanvasRenderingContext2D,
  layers: OverlayLayer[] | undefined,
  W: number,
  H: number,
  selectedLayerId?: string | null
) {
  if (!layers || layers.length === 0) return;

  layers.forEach((layer) => {
    const cx = layer.x * W;
    const cy = layer.y * H;
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0.2, layer.opacity ?? 1));
    ctx.translate(cx, cy);
    ctx.rotate(((layer.rotation ?? 0) * Math.PI) / 180);

    if (layer.kind === 'shape_circle') {
      ctx.beginPath();
      ctx.arc(0, 0, layer.size, 0, Math.PI * 2);
      ctx.fillStyle = layer.bgColor || layer.color;
      ctx.fill();
      if (layer.text) {
        ctx.fillStyle = layer.color;
        ctx.font = `800 ${Math.round(layer.size * 0.34)}px "Bricolage Grotesque", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, 1);
      }
    } else if (layer.kind === 'shape_star') {
      drawStarburst(ctx, 0, 0, layer.size, 12);
      ctx.fillStyle = layer.bgColor || '#F59E0B';
      ctx.fill();
      if (layer.text) {
        ctx.fillStyle = layer.color || '#0F172A';
        ctx.font = `800 ${Math.round(layer.size * 0.3)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, 1);
      }
    } else if (layer.kind === 'shape_line') {
      ctx.fillStyle = layer.color || '#F59E0B';
      ctx.fillRect(-layer.size, -5, layer.size * 2, 10);
    } else {
      // text or badge
      const isBadge = layer.kind === 'badge';
      ctx.font = `${isBadge ? 800 : 700} ${layer.size}px ${
        isBadge ? '"JetBrains Mono", monospace' : '"Bricolage Grotesque", sans-serif'
      }`;
      const metrics = ctx.measureText(layer.text || 'Teks');
      const tw = metrics.width;
      const th = layer.size;
      if (layer.useBg || isBadge) {
        const px = isBadge ? 26 : 20;
        const py = isBadge ? 14 : 10;
        roundRect(ctx, -tw / 2 - px, -th / 2 - py, tw + px * 2, th + py * 2, isBadge ? 10 : 8);
        ctx.fillStyle = layer.bgColor || '#0F172A';
        ctx.fill();
      }
      ctx.fillStyle = layer.color || '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.text || 'Teks', 0, 1);
    }

    // Subtle dashed selection guide ONLY in live preview (never exported because selectedLayerId is omitted on export)
    if (selectedLayerId && layer.id === selectedLayerId) {
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      const boxR = layer.kind === 'shape_line' ? layer.size + 16 : Math.max(88, layer.size * 1.4);
      ctx.strokeRect(-boxR, -56, boxR * 2, 112);
    }

    ctx.restore();
  });
}
