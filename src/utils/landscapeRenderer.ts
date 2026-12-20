import {
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  PosterContent,
  TemplateLayoutId,
} from '../types';

export interface LandscapeRenderCtx {
  ctx: CanvasRenderingContext2D;
  templateId: TemplateLayoutId;
  W: number;
  H: number;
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
  photoFilterCss: string;
  drawPattern: (isDarkBg: boolean) => void;
}

function getReadableOnColor(hex: string): string {
  const cleaned = (hex || '').replace('#', '');
  if (cleaned.length !== 6) return '#FFFFFF';
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? '#0F172A' : '#FFFFFF';
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = (hex || '').replace('#', '');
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
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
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

function drawCoverPhoto(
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
  let dw = w;
  let dh = h;
  let ox = x;
  let oy = y;
  if (imgRatio > boxRatio) {
    dh = h;
    dw = h * imgRatio;
    ox = x - (dw - w) / 2;
  } else {
    dw = w;
    dh = w / imgRatio;
    oy = y - (dh - h) / 2;
  }
  ctx.drawImage(img, ox, oy, dw, dh);
  ctx.restore();
}

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  brand: BrandKit,
  showLogo: boolean,
  x: number,
  y: number,
  size: number,
  primary: string,
  textColor: string,
  mutedColor: string
) {
  let tx = x;
  if (showLogo) {
    ctx.save();
    roundRect(ctx, x, y, size, size, size * 0.22);
    ctx.fillStyle = logoImg ? '#FFFFFF' : primary;
    ctx.fill();
    if (logoImg) {
      const pad = size * 0.12;
      const inner = size - pad * 2;
      const r = logoImg.width / logoImg.height;
      const dw = r > 1 ? inner : inner * r;
      const dh = r > 1 ? inner / r : inner;
      ctx.drawImage(logoImg, x + pad + (inner - dw) / 2, y + pad + (inner - dh) / 2, dw, dh);
    } else {
      const init = (brand.schoolName || 'CK')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('');
      ctx.fillStyle = getReadableOnColor(primary);
      ctx.font = `800 ${Math.round(size * 0.38)}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(init || 'CK', x + size / 2, y + size / 2 + 1);
    }
    ctx.restore();
    tx = x + size + 14;
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = textColor;
  ctx.font = `700 ${Math.round(size * 0.38)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(brand.schoolName || 'CetakKilat', tx, y + size * 0.08);
  ctx.fillStyle = mutedColor;
  ctx.font = `500 ${Math.round(size * 0.26)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(brand.schoolSubtitle || '', tx, y + size * 0.56);
  ctx.restore();
}

function drawFittedHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  maxH: number,
  startSize: number,
  minSize: number,
  fontFamily: string,
  lineHeight: number,
  maxLines: number,
  color: string,
  align: CanvasTextAlign = 'left'
): number {
  let fs = startSize;
  let lines: string[] = [];
  while (fs >= minSize) {
    ctx.font = `800 ${fs}px ${fontFamily}`;
    lines = wrapLines(ctx, text, maxW, maxLines);
    if (lines.length * fs * lineHeight <= maxH) break;
    fs -= 2;
  }
  ctx.save();
  ctx.font = `800 ${fs}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * fs * lineHeight));
  ctx.restore();
  return y + lines.length * fs * lineHeight;
}

/**
 * Dedicated adaptive renderer for wide digital ratios (16:9, 3:1)
 * and Landscape A-series print posters (A4, A3, A2, A1, A0 landscape).
 */
export function renderLandscapePoster(c: LandscapeRenderCtx): void {
  const {
    ctx,
    templateId,
    W,
    H,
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
  } = c;

  const aspect = W / H;
  const isBanner = aspect >= 2.2; // 3:1 (1500x500)
  const isDark =
    templateId === 'welcome_end' ||
    templateId === 'magazine_cover' ||
    templateId === 'split_versus' ||
    templateId === 'brutalist_quote';

  // --- MODE 1: ULTRA-WIDE HEADER BANNER (3:1 / 1500x500) ---
  if (isBanner) {
    ctx.fillStyle = isDark ? palette.primary : '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Draw background motif strictly behind text and banner photo
    c.drawPattern(isDark);

    // Subtle right photo band or solid accent block
    const hasPhoto = content.showPhoto && Boolean(photoImg);
    const photoW = hasPhoto ? Math.round(W * 0.34) : 0;

    if (hasPhoto && photoImg) {
      drawCoverPhoto(ctx, photoImg, W - photoW, 0, photoW, H, 0, photoFilterCss);
      const fade = ctx.createLinearGradient(W - photoW, 0, W - photoW + 140, 0);
      fade.addColorStop(0, isDark ? palette.primary : '#FFFFFF');
      fade.addColorStop(1, isDark ? hexToRgba(palette.primary, 0) : 'rgba(255,255,255,0)');
      ctx.fillStyle = fade;
      ctx.fillRect(W - photoW, 0, 140, H);
    }

    // Left vertical brand accent bar
    ctx.fillStyle = isDark ? palette.secondary : palette.primary;
    ctx.fillRect(0, 0, 14, H);

    const padX = 56;
    const padY = 44;
    const contentW = W - padX * 2 - (hasPhoto ? photoW - 30 : 0) - (content.showQr && qrCanvas ? 150 : 0);

    const titleColor = isDark ? onPrimary : palette.ink;
    const subColor = isDark ? onPrimaryMuted : palette.muted;
    const accentColor =
      isDark
        ? palette.secondary === palette.primary
          ? '#FBBF24'
          : palette.secondary
        : palette.primary;

    drawBrandMark(ctx, logoImg, brand, content.showLogo, padX, padY, 44, accentColor, titleColor, subColor);

    // Kicker inline on top-right of text zone
    ctx.save();
    ctx.fillStyle = accentColor;
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText((content.kicker || '').toUpperCase(), padX, padY + 66);
    ctx.restore();

    const afterTitle = drawFittedHeadline(
      ctx,
      content.title,
      padX,
      padY + 96,
      contentW,
      165,
      62,
      34,
      displayFont,
      1.04,
      2,
      titleColor
    );

    ctx.save();
    ctx.fillStyle = subColor;
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const subLines = wrapLines(ctx, content.subtitle, contentW, 2);
    subLines.forEach((l, i) => ctx.fillText(l, padX, Math.min(afterTitle + 12, H - 122) + i * 28));
    ctx.restore();

    // Compact bottom meta line
    ctx.save();
    ctx.fillStyle = accentColor;
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    const meta = [content.dateText, content.locationText, content.ctaLabel].filter(Boolean).join('  ·  ');
    ctx.fillText(wrapLines(ctx, meta, contentW, 1)[0] || '', padX, H - 36);
    ctx.restore();

    if (content.showQr && qrCanvas) {
      const qs = 114;
      const qx = hasPhoto ? W - photoW - qs - 28 : W - qs - 48;
      const qy = (H - qs) / 2;
      ctx.save();
      roundRect(ctx, qx, qy, qs, qs, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.drawImage(qrCanvas, qx + 8, qy + 8, qs - 16, qs - 16);
      ctx.restore();
    }
    return;
  }

  // --- MODE 2: STANDARD LANDSCAPE (16:9 & Landscape A4/A3/A2/A1/A0) ---
  const pad = Math.round(Math.min(W, H) * 0.062);
  const bg = isDark ? palette.primary : palette.surface;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Draw background motif strictly behind all landscape content
  c.drawPattern(isDark);

  // Top crisp accent stripe
  ctx.fillStyle = isDark ? palette.secondary : palette.primary;
  ctx.fillRect(0, 0, W, Math.max(10, Math.round(H * 0.012)));

  const hasPhoto = content.showPhoto && Boolean(photoImg);
  const isSchedule = templateId === 'jadwal_piket' || templateId === 'jadwal_pelajaran';
  const isMenu = templateId === 'menu_board';

  // Specialized Horizontal Grid for Jadwal Piket / Pelajaran
  if (isSchedule && content.scheduleDays.length > 0) {
    const headerH = Math.round(H * 0.22);
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, headerH);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, headerH - 7, W, 7);

    drawBrandMark(ctx, logoImg, brand, content.showLogo, pad, Math.round(headerH * 0.16), 54, onPrimary, onPrimary, onPrimaryMuted);
    drawFittedHeadline(
      ctx,
      content.title,
      pad,
      Math.round(headerH * 0.5),
      W - pad * 2 - 260,
      Math.round(headerH * 0.42),
      Math.round(H * 0.056),
      32,
      displayFont,
      1.04,
      1,
      onPrimary
    );

    ctx.save();
    ctx.fillStyle = onPrimaryMuted;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(content.kicker || '2026/2027', W - pad, Math.round(headerH * 0.34));
    ctx.fillText(content.timeText || '', W - pad, Math.round(headerH * 0.62));
    ctx.restore();

    const days = content.scheduleDays;
    const cols = Math.min(days.length, 3);
    const rows = Math.ceil(days.length / cols);
    const gap = 24;
    const gridTop = headerH + 34;
    const footerH = Math.round(H * 0.12);
    const gridH = H - gridTop - footerH - 24;
    const cardW = (W - pad * 2 - gap * (cols - 1)) / cols;
    const cardH = (gridH - gap * (rows - 1)) / rows;

    days.forEach((d, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = pad + col * (cardW + gap);
      const cy = gridTop + row * (cardH + gap);

      ctx.save();
      roundRect(ctx, cx, cy, cardW, cardH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip();
      ctx.fillStyle = idx % 2 === 0 ? palette.primary : hexToRgba(palette.primary, 0.9);
      ctx.fillRect(cx, cy, cardW, 48);
      ctx.fillStyle = onPrimary;
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.day, cx + 20, cy + 25);
      ctx.restore();

      const names = (d.entries || '')
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
      const avail = cardH - 68;
      const step = Math.min(36, avail / Math.max(names.length, 1));
      names.slice(0, 7).forEach((name, ni) => {
        ctx.save();
        ctx.fillStyle = palette.primary;
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`${ni + 1}.`, cx + 20, cy + 62 + ni * step);
        ctx.fillStyle = palette.ink;
        ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(wrapLines(ctx, name, cardW - 64, 1)[0] || name, cx + 48, cy + 60 + ni * step);
        ctx.restore();
      });
    });

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, H - footerH, W, footerH);
    ctx.save();
    ctx.fillStyle = onPrimary;
    ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${content.signerName || brand.schoolName}  ·  ${content.ctaLabel}`, pad, H - footerH / 2);
    ctx.restore();
    return;
  }

  // General Split Editorial Landscape Layout (works cleanly for ALL themes & sizes)
  const leftW = hasPhoto ? Math.round((W - pad * 2) * 0.52) : W - pad * 2;
  const rightX = pad + leftW + Math.round(W * 0.04);
  const rightW = W - rightX - pad;

  const titleColor = isDark ? onPrimary : palette.ink;
  const subColor = isDark ? onPrimaryMuted : palette.muted;
  const accentColor =
    isDark
      ? palette.secondary === palette.primary
        ? '#FBBF24'
        : palette.secondary
      : palette.primary;

  drawBrandMark(ctx, logoImg, brand, content.showLogo, pad, pad, 56, accentColor, titleColor, subColor);

  // Kicker
  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText((content.kicker || 'Poster Resmi').toUpperCase(), pad, pad + 92);
  ctx.restore();

  // Giant Headline
  const afterTitleY = drawFittedHeadline(
    ctx,
    content.title,
    pad,
    pad + 132,
    leftW,
    Math.round(H * 0.34),
    Math.round(H * 0.09),
    40,
    displayFont,
    1.0,
    3,
    titleColor
  );

  // Accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(pad, afterTitleY + 20, 88, 6);

  // Subtitle / Quote
  const afterSubY = (() => {
    ctx.save();
    ctx.fillStyle = subColor;
    ctx.font = `400 ${Math.round(H * 0.025)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = wrapLines(ctx, content.subtitle, leftW - 12, 4);
    const lh = Math.round(H * 0.036);
    lines.forEach((l, i) => ctx.fillText(l, pad, afterTitleY + 46 + i * lh));
    ctx.restore();
    return afterTitleY + 46 + lines.length * lh;
  })();

  // Optional points or menu preview on left side if no photo or space allows
  const activePoints = content.points.filter((p) => p.trim());
  const menuList = content.menuItems ?? [];
  if (!hasPhoto && isMenu && menuList.length > 0) {
    let my = afterSubY + 34;
    menuList.slice(0, 5).forEach((item) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, pad, my, leftW, 64, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = palette.ink;
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.label, pad + 20, my + 32);
      ctx.fillStyle = palette.primary;
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(item.value, pad + leftW - 20, my + 32);
      ctx.restore();
      my += 76;
    });
  } else if (!hasPhoto && activePoints.length > 0) {
    let py = afterSubY + 30;
    activePoints.forEach((pt, idx) => {
      ctx.save();
      ctx.fillStyle = accentColor;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`0${idx + 1}.`, pad, py);
      ctx.fillStyle = titleColor;
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(wrapLines(ctx, pt, leftW - 60, 1)[0] || pt, pad + 56, py);
      ctx.restore();
      py += 46;
    });
  }

  // Right photo hero frame
  if (hasPhoto && photoImg && rightW > 180) {
    const ph = H - pad * 2;
    drawCoverPhoto(ctx, photoImg, rightX, pad, rightW, ph, 20, photoFilterCss);
    ctx.save();
    roundRect(ctx, rightX, pad, rightW, ph, 20);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    if (content.priceText) {
      ctx.save();
      const bw = Math.min(260, rightW - 40);
      roundRect(ctx, rightX + rightW - bw - 22, pad + 22, bw, 64, 12);
      ctx.fillStyle = palette.secondary;
      ctx.fill();
      ctx.fillStyle = getReadableOnColor(palette.secondary);
      ctx.font = '800 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(content.priceText, rightX + rightW - bw / 2 - 22, pad + 54);
      ctx.restore();
    }
  }

  // Bottom meta + CTA + QR row
  const footerY = H - pad - 104;
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, footerY - 20);
  ctx.lineTo(pad + leftW, footerY - 20);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(content.ctaLabel || brand.schoolName, pad, footerY);

  ctx.fillStyle = titleColor;
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  const metaLine = [content.dateText, content.timeText, content.locationText].filter(Boolean).join('  ·  ');
  ctx.fillText(wrapLines(ctx, metaLine, leftW - (content.showQr ? 130 : 0), 1)[0] || '', pad, footerY + 32);

  ctx.fillStyle = subColor;
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(content.contactText || '', pad, footerY + 66);
  ctx.restore();

  if (content.showQr && qrCanvas) {
    const qs = 98;
    const qx = pad + leftW - qs;
    const qy = footerY + 2;
    ctx.save();
    roundRect(ctx, qx, qy, qs, qs, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(qrCanvas, qx + 7, qy + 7, qs - 14, qs - 14);
    ctx.restore();
  }
}
