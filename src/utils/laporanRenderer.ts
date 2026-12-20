import {
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  PosterContent,
} from '../types';

export interface LaporanRenderCtx {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  pad: number;
  innerW: number;
  isSquare: boolean;
  isStory: boolean;
  ratio: AspectRatioPreset;
  palette: ColorPalette;
  brand: BrandKit;
  content: PosterContent;
  logoImg: HTMLImageElement | null;
  qrCanvas: HTMLCanvasElement | null;
  onPrimary: string;
  drawPattern: (isDarkBg: boolean) => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = (hex || '').replace('#', '');
  if (cleaned.length !== 6) return `rgba(15, 23, 42, ${alpha})`;
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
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
  lines.push(line);
  return lines;
}

function drawEmblemSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  schoolName: string,
  docColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.strokeStyle = hexToRgba(docColor, 0.34);
  ctx.fillStyle = hexToRgba(docColor, 0.34);

  // Double circular institutional ink stamp
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 9, 0, Math.PI * 2);
  ctx.stroke();

  // Horizontal inner stamp rule
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-radius + 14, -12);
  ctx.lineTo(radius - 14, -12);
  ctx.moveTo(-radius + 14, 12);
  ctx.lineTo(radius - 14, 12);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 12px "JetBrains Mono", monospace`;
  ctx.fillText('DISAHKAN', 0, 0);

  ctx.font = `700 9px "Plus Jakarta Sans", sans-serif`;
  const shortOrg = (schoolName || 'RESMI').toUpperCase().slice(0, 18);
  ctx.fillText(shortOrg, 0, -24);
  ctx.fillText('ARSIP RESMI', 0, 24);
  ctx.restore();
}

/**
 * Renders a crisp, realistic Indonesian formal A4 document report:
 * Kop Surat + thick-thin double rule, metadata grid, numbered sections,
 * bordered tabular data with total bar, evaluation points, dual signatures,
 * circular ink stamp seal, and verification QR.
 */
export function renderLaporanResmi(c: LaporanRenderCtx) {
  const { ctx, W, H, pad, innerW, isSquare, isStory, palette, brand, content, logoImg, qrCanvas, onPrimary, drawPattern } = c;

  // Clean archival white paper stock
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  drawPattern(false);

  const m = isSquare ? 48 : 66;
  const cw = W - m * 2;
  const ink = '#0F172A';
  const muted = '#475569';
  const lineCol = '#CBD5E1';
  const headerAccent = palette.primary;

  // Subtle top institutional trim line
  ctx.fillStyle = headerAccent;
  ctx.fillRect(0, 0, W, 10);

  // ── KOP SURAT (Official Indonesian Letterhead) ──
  const kopY = isSquare ? 34 : 48;
  const logoSize = isSquare ? 68 : 88;
  const hasLogoSlot = content.showLogo;

  if (hasLogoSlot) {
    ctx.save();
    ctx.fillStyle = logoImg ? '#FFFFFF' : headerAccent;
    ctx.beginPath();
    ctx.arc(m + logoSize / 2, kopY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(headerAccent, 0.25);
    ctx.lineWidth = 2;
    ctx.stroke();

    if (logoImg) {
      ctx.beginPath();
      ctx.arc(m + logoSize / 2, kopY + logoSize / 2, logoSize / 2 - 4, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, m + 4, kopY + 4, logoSize - 8, logoSize - 8);
    } else {
      ctx.fillStyle = onPrimary;
      ctx.font = `800 ${Math.round(logoSize * 0.36)}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const initials = (brand.schoolName || 'LR')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0] || '')
        .join('')
        .toUpperCase();
      ctx.fillText(initials || 'LR', m + logoSize / 2, kopY + logoSize / 2 + 1);
    }
    ctx.restore();
  }

  const textCenterX = hasLogoSlot ? m + logoSize + (cw - logoSize) / 2 : W / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = ink;
  ctx.font = `800 ${isSquare ? 24 : 30}px "Bricolage Grotesque", sans-serif`;
  ctx.fillText((brand.schoolName || 'INSTANSI RESMI').toUpperCase(), textCenterX, kopY + (isSquare ? 6 : 10));

  ctx.fillStyle = headerAccent;
  ctx.font = `700 ${isSquare ? 14 : 17}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(content.kicker || 'DOKUMEN LAPORAN RESMI', textCenterX, kopY + (isSquare ? 36 : 48));

  ctx.fillStyle = muted;
  ctx.font = `500 ${isSquare ? 13 : 15}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(brand.schoolSubtitle || 'Dokumen Pertanggungjawaban Resmi · Arsip Terverifikasi', textCenterX, kopY + (isSquare ? 56 : 72));
  ctx.restore();

  // Classic Indonesian Kop Surat thick-over-thin double line
  const ruleY = kopY + logoSize + (isSquare ? 14 : 20);
  ctx.fillStyle = ink;
  ctx.fillRect(m, ruleY, cw, 4);
  ctx.fillStyle = headerAccent;
  ctx.fillRect(m, ruleY + 7, cw, 1.5);

  // ── DOCUMENT TITLE (Centered & Underlined like real laporan) ──
  const titleY = ruleY + (isSquare ? 22 : 34);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = ink;
  const titleSize = isSquare ? 26 : isStory ? 36 : 33;
  ctx.font = `800 ${titleSize}px "Bricolage Grotesque", sans-serif`;
  const titleLines = wrapText(ctx, (content.title || 'LAPORAN RESMI').toUpperCase(), cw - 24, 2);
  let curY = titleY;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, W / 2, curY);
    curY += titleSize * 1.15;
  });

  // Crisp underline under title
  const ulW = Math.min(cw - 80, 440);
  ctx.fillStyle = headerAccent;
  ctx.fillRect(W / 2 - ulW / 2, curY + 4, ulW, 3);
  ctx.restore();

  // ── METADATA LETTER BLOCK (Nomor, Lampiran, Periode, Unit) ──
  const metaY = curY + (isSquare ? 18 : 26);
  const metaH = isSquare ? 82 : 96;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(m, metaY, cw, metaH);
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(m, metaY, cw, metaH);

  // Left accent bar inside metadata box
  ctx.fillStyle = headerAccent;
  ctx.fillRect(m, metaY, 5, metaH);

  const metaFontSize = isSquare ? 13 : 16;
  const halfW = cw / 2;
  const drawMetaRow = (lx: number, ly: number, key: string, val: string, maxW: number) => {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = muted;
    ctx.font = `600 ${metaFontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(key, lx, ly);
    ctx.fillStyle = ink;
    ctx.font = `700 ${metaFontSize}px "JetBrains Mono", monospace`;
    ctx.fillText(': ' + (wrapText(ctx, val || '-', maxW - 115, 1)[0] || '-'), lx + 106, ly);
    ctx.restore();
  };

  drawMetaRow(m + 20, metaY + metaH * 0.3, 'Nomor', content.docNumber || '001/LP/XII/2026', halfW - 24);
  drawMetaRow(m + 20, metaY + metaH * 0.72, 'Periode', content.dateText || '-', halfW - 24);
  drawMetaRow(m + halfW + 10, metaY + metaH * 0.3, 'Status', content.timeText || 'Final Resmi', halfW - 24);
  drawMetaRow(m + halfW + 10, metaY + metaH * 0.72, 'Unit', content.locationText || '-', halfW - 24);

  // ── I. RINGKASAN EKSEKUTIF ──
  let y = metaY + metaH + (isSquare ? 22 : 34);
  const secFontSize = isSquare ? 16 : 19;
  const bodyFontSize = isSquare ? 14 : 17;

  const drawSectionHeading = (num: string, label: string, topY: number) => {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = headerAccent;
    ctx.font = `800 ${secFontSize}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(`${num}.`, m, topY);
    ctx.fillStyle = ink;
    ctx.fillText(label.toUpperCase(), m + 36, topY);

    ctx.strokeStyle = hexToRgba(headerAccent, 0.25);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(m, topY + secFontSize + 6);
    ctx.lineTo(W - m, topY + secFontSize + 6);
    ctx.stroke();
    ctx.restore();
    return topY + secFontSize + 18;
  };

  y = drawSectionHeading('I', 'Ringkasan Eksekutif', y);
  ctx.save();
  ctx.font = `400 ${bodyFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const sumLines = wrapText(ctx, content.subtitle || '', cw - 8, isSquare ? 3 : 4);
  sumLines.forEach((ln) => {
    ctx.fillText(ln, m, y);
    y += bodyFontSize * 1.48;
  });
  ctx.restore();

  // ── II. TABEL DATA & REALISASI ──
  y += isSquare ? 16 : 24;
  y = drawSectionHeading('II', 'Rincian Data & Realisasi', y);

  const rows =
    content.menuItems && content.menuItems.length > 0
      ? content.menuItems
      : [
          { label: 'Pemasukan / Target Utama', detail: 'Realisasi penuh', value: 'Rp 0' },
        ];

  const footerSpace = isSquare ? 196 : isStory ? 290 : 250;
  const evalReserve = content.points.some((p) => p.trim()) ? (isSquare ? 115 : 165) : 24;
  const maxTableH = Math.max(180, H - footerSpace - evalReserve - y - 56);
  const headH = isSquare ? 36 : 44;
  const rowH = Math.max(
    isSquare ? 34 : 42,
    Math.min(isSquare ? 48 : 60, Math.floor((maxTableH - headH - 46) / Math.max(1, rows.length)))
  );

  // Column widths
  const colNoW = 54;
  const colValW = isSquare ? 190 : 230;
  const colDetW = isSquare ? 210 : 270;
  const colLabW = cw - colNoW - colValW - colDetW;

  const xNo = m;
  const xLab = xNo + colNoW;
  const xDet = xLab + colLabW;
  const xVal = xDet + colDetW;

  // Header row
  ctx.fillStyle = headerAccent;
  ctx.fillRect(m, y, cw, headH);
  ctx.save();
  ctx.fillStyle = onPrimary;
  ctx.font = `700 ${isSquare ? 13 : 15}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText('NO', xNo + colNoW / 2, y + headH / 2);
  ctx.textAlign = 'left';
  ctx.fillText('URAIAN / ITEM', xLab + 14, y + headH / 2);
  ctx.fillText('KETERANGAN', xDet + 14, y + headH / 2);
  ctx.textAlign = 'right';
  ctx.fillText('NILAI / JUMLAH', xVal + colValW - 16, y + headH / 2);
  ctx.restore();
  y += headH;

  // Data rows
  rows.slice(0, 8).forEach((row, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(m, y, cw, rowH);

    // Cell borders
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1;
    ctx.strokeRect(m, y, cw, rowH);
    ctx.beginPath();
    ctx.moveTo(xLab, y);
    ctx.lineTo(xLab, y + rowH);
    ctx.moveTo(xDet, y);
    ctx.lineTo(xDet, y + rowH);
    ctx.moveTo(xVal, y);
    ctx.lineTo(xVal, y + rowH);
    ctx.stroke();

    const midY = y + rowH / 2;
    const fRow = isSquare ? 13 : 16;
    ctx.save();
    ctx.textBaseline = 'middle';

    // Row index
    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.font = `600 ${fRow - 1}px "JetBrains Mono", monospace`;
    ctx.fillText(String(idx + 1), xNo + colNoW / 2, midY);

    // Label
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = `600 ${fRow}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(wrapText(ctx, row.label || '-', colLabW - 24, 1)[0] || '-', xLab + 14, midY);

    // Detail
    ctx.fillStyle = muted;
    ctx.font = `400 ${fRow - 1}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(wrapText(ctx, row.detail || '-', colDetW - 24, 1)[0] || '-', xDet + 14, midY);

    // Value (tabular monospace)
    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = `700 ${fRow}px "JetBrains Mono", monospace`;
    ctx.fillText(wrapText(ctx, row.value || '-', colValW - 24, 1)[0] || '-', xVal + colValW - 16, midY);

    ctx.restore();
    y += rowH;
  });

  // Total / Summary Footer Bar
  const totalH = isSquare ? 42 : 50;
  ctx.fillStyle = hexToRgba(headerAccent, 0.1);
  ctx.fillRect(m, y, cw, totalH);
  ctx.strokeStyle = headerAccent;
  ctx.lineWidth = 2;
  ctx.strokeRect(m, y, cw, totalH);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = headerAccent;
  ctx.font = `800 ${isSquare ? 14 : 16}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText((content.ctaLabel || 'TOTAL / KESIMPULAN AKHIR').toUpperCase(), m + 18, y + totalH / 2);

  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = `800 ${isSquare ? 18 : 22}px "JetBrains Mono", monospace`;
  ctx.fillText(content.priceText || '-', W - m - 18, y + totalH / 2);
  ctx.restore();
  y += totalH;

  // ── III. CATATAN EVALUASI & TINDAK LANJUT ──
  const validPoints = content.points.map((p) => p.trim()).filter(Boolean);
  if (validPoints.length > 0) {
    y += isSquare ? 18 : 28;
    y = drawSectionHeading('III', 'Evaluasi & Tindak Lanjut', y);
    const pFont = isSquare ? 13 : 16;
    validPoints.slice(0, 3).forEach((pt, i) => {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = headerAccent;
      ctx.font = `700 ${pFont}px "JetBrains Mono", monospace`;
      ctx.fillText(`${i + 1}.`, m + 4, y);
      ctx.fillStyle = '#1E293B';
      ctx.font = `400 ${pFont}px "Plus Jakarta Sans", sans-serif`;
      const lines = wrapText(ctx, pt, cw - 38, 2);
      lines.forEach((ln) => {
        ctx.fillText(ln, m + 32, y);
        y += pFont * 1.4;
      });
      ctx.restore();
      y += 6;
    });
  }

  // ── SIGNATURE, OFFICIAL STAMP SEAL & VERIFICATION QR ──
  const sigTopY = H - (isSquare ? 182 : isStory ? 255 : 226);

  ctx.save();
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(m, sigTopY - 14);
  ctx.lineTo(W - m, sigTopY - 14);
  ctx.stroke();

  // Left: Verification QR block + "Mengetahui"
  const qrSize = isSquare ? 88 : 110;
  if (content.showQr && qrCanvas) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(m, sigTopY + 4, qrSize + 10, qrSize + 10);
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(m, sigTopY + 4, qrSize + 10, qrSize + 10);
    ctx.drawImage(qrCanvas, m + 5, sigTopY + 9, qrSize, qrSize);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = headerAccent;
    ctx.font = `700 12px "JetBrains Mono", monospace`;
    ctx.fillText('VERIFIKASI ARSIP', m + qrSize + 24, sigTopY + 12);

    ctx.fillStyle = muted;
    ctx.font = `500 13px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.qrLabel || 'Pindai QR untuk cek keaslian', m + qrSize + 24, sigTopY + 34);

    if (content.recipientName) {
      ctx.fillStyle = muted;
      ctx.font = `600 13px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('Mengetahui:', m + qrSize + 24, sigTopY + 62);
      ctx.fillStyle = ink;
      ctx.font = `700 15px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(content.recipientName, m + qrSize + 24, sigTopY + 80);
    }
  } else if (content.recipientName) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = muted;
    ctx.font = `500 15px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('Mengetahui,', m, sigTopY + 8);
    ctx.fillStyle = ink;
    ctx.font = `700 18px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(content.recipientName, m, sigTopY + (isSquare ? 88 : 108));
  }

  // Right: Signer block + subtle realistic pen signature stroke
  const rightX = W - m - (isSquare ? 260 : 320);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = muted;
  ctx.font = `500 ${isSquare ? 13 : 15}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`${content.locationText || 'Bandung'}, ${content.dateText || ''}`, rightX, sigTopY + 6);
  ctx.fillStyle = ink;
  ctx.font = `600 ${isSquare ? 14 : 16}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(content.signerRole || 'Penanggung Jawab', rightX, sigTopY + (isSquare ? 26 : 30));

  // Signature line
  const sigLineY = sigTopY + (isSquare ? 94 : 114);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rightX, sigLineY);
  ctx.lineTo(rightX + (isSquare ? 250 : 300), sigLineY);
  ctx.stroke();

  // Signer printed name + ID/contact
  ctx.fillStyle = ink;
  ctx.font = `800 ${isSquare ? 16 : 19}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(content.signerName || brand.schoolName, rightX, sigLineY + 8);
  ctx.fillStyle = muted;
  ctx.font = `500 ${isSquare ? 12 : 14}px "JetBrains Mono", monospace`;
  ctx.fillText(content.contactText || 'NIP / ID: Terverifikasi', rightX, sigLineY + (isSquare ? 30 : 34));
  ctx.restore();

  // Subtle official circular stamp overlapping left edge of signature
  drawEmblemSeal(ctx, rightX - 18, sigTopY + (isSquare ? 78 : 92), isSquare ? 44 : 52, brand.schoolName, headerAccent);

  // Clean real-life bottom page footer
  const footY = H - 30;
  ctx.save();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(m, footY - 10);
  ctx.lineTo(W - m, footY - 10);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#64748B';
  ctx.font = `500 12px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(`ARSIP: ${content.docNumber || 'RESMI'}`, m, footY);
  ctx.textAlign = 'right';
  ctx.fillText(`Halaman 1 dari 1 · ${brand.schoolName}`, W - m, footY);
  ctx.restore();

  // Keep lint happy on unused helpers
  void pad;
  void innerW;
}
