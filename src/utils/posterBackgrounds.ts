import { BackgroundPatternId } from '../types';

export interface BackgroundPatternMeta {
  id: BackgroundPatternId;
  label: string;
  desc: string;
}

export const BACKGROUND_PATTERNS: BackgroundPatternMeta[] = [
  { id: 'none', label: 'Polos', desc: 'Tanpa motif latar' },
  { id: 'topo_map', label: 'Relief 3D Peta', desc: 'Kontur bukit bertingkat & kompas' },
  { id: 'blueprint_grid', label: '3D Arsitektur', desc: 'Grid & blok rumah isometrik' },
  { id: 'starfield', label: '3D Angkasa', desc: 'Planet bercincin, nebula & bintang' },
  { id: 'ocean_waves', label: '3D Lautan', desc: 'Ombak berlapis & gelembung dalam' },
  { id: 'botanical_leaves', label: '3D Daun Tropis', desc: 'Flora berbayang & urat timbul' },
  { id: 'geo_bauhaus', label: '3D Bauhaus', desc: 'Bola, prisma & balok melayang' },
  { id: 'dot_matrix', label: '3D Halftone', desc: 'Butir emboss berkilau & bayangan' },
  { id: 'sunburst', label: '3D Sinar Emas', desc: 'Berkas cahaya & halo panggung' },
  { id: 'diagonal_stripes', label: '3D Panel Lipit', desc: 'Kisi miring bergradasi cahaya' },
  { id: 'paper_grain', label: '3D Kertas Emboss', desc: 'Tekstur katun & cahaya studio' },
];

export function hashTextSeed(text: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1337;
}

function createSeededRandom(seed: number): () => number {
  let state = (seed || 1337) >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = (hex || '').replace('#', '');
  if (cleaned.length !== 6) return { r: 15, g: 23, b: 42 };
  return {
    r: parseInt(cleaned.substring(0, 2), 16),
    g: parseInt(cleaned.substring(2, 4), 16),
    b: parseInt(cleaned.substring(4, 6), 16),
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA: string, hexB: string, ratio: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawAmbient3DSheen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  primaryColor: string,
  secondaryColor: string,
  isDarkBg: boolean,
  strength: number,
  rand: () => number
): void {
  const lx = W * (0.08 + rand() * 0.84);
  const ly = H * (0.05 + rand() * 0.24);
  const key = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.max(W, H) * 0.82);
  if (isDarkBg) {
    key.addColorStop(0, `rgba(255, 255, 255, ${0.15 * strength})`);
    key.addColorStop(0.45, hexToRgba(secondaryColor, 0.08 * strength));
    key.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    key.addColorStop(0, `rgba(255, 255, 255, ${0.58 * strength})`);
    key.addColorStop(0.55, hexToRgba(secondaryColor, 0.05 * strength));
    key.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, W, H);

  const sx = lx < W * 0.5 ? W * 0.92 : W * 0.08;
  const shade = ctx.createRadialGradient(sx, H * 0.94, 10, sx, H * 0.94, Math.max(W, H) * 0.72);
  shade.addColorStop(0, hexToRgba(primaryColor, isDarkBg ? 0.22 * strength : 0.085 * strength));
  shade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  const bevelTop = ctx.createLinearGradient(0, 0, 0, 26);
  bevelTop.addColorStop(0, isDarkBg ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.65)');
  bevelTop.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = bevelTop;
  ctx.fillRect(0, 0, W, 26);

  const bevelBot = ctx.createLinearGradient(0, H - 30, 0, H);
  bevelBot.addColorStop(0, 'rgba(15,23,42,0)');
  bevelBot.addColorStop(1, isDarkBg ? 'rgba(0,0,0,0.34)' : hexToRgba(primaryColor, 0.08));
  ctx.fillStyle = bevelBot;
  ctx.fillRect(0, H - 30, W, 30);
  ctx.restore();
}

function drawShadedSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  baseHex: string,
  highlightHex: string,
  alpha: number,
  isDarkBg: boolean
): void {
  ctx.save();
  const sh = ctx.createRadialGradient(cx + r * 0.28, cy + r * 0.36, r * 0.1, cx + r * 0.28, cy + r * 0.36, r * 1.18);
  sh.addColorStop(0, isDarkBg ? `rgba(0,0,0,${alpha * 0.55})` : `rgba(15,23,42,${alpha * 0.24})`);
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(cx + r * 0.28, cy + r * 0.36, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.08, cx, cy, r);
  grad.addColorStop(0, mixHex(highlightHex, '#FFFFFF', 0.55));
  grad.addColorStop(0.45, baseHex);
  grad.addColorStop(1, mixHex(baseHex, '#09090B', 0.58));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  const glint = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.36, 0, cx - r * 0.36, cy - r * 0.36, r * 0.42);
  glint.addColorStop(0, `rgba(255,255,255,${isDarkBg ? 0.72 : 0.85})`);
  glint.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.arc(cx - r * 0.36, cy - r * 0.36, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIsoPrism(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  d: number,
  h: number,
  primaryHex: string,
  secondaryHex: string,
  alpha: number,
  isDarkBg: boolean
): void {
  ctx.save();
  ctx.fillStyle = isDarkBg ? `rgba(0,0,0,${alpha * 0.45})` : `rgba(15,23,42,${alpha * 0.16})`;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy + 16);
  ctx.lineTo(cx + w + 16, cy - w * 0.5 + 16);
  ctx.lineTo(cx + w - d + 16, cy - (w + d) * 0.5 + 16);
  ctx.lineTo(cx - d + 12, cy - d * 0.5 + 16);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = alpha;
  const topGrad = ctx.createLinearGradient(cx - d, cy - h - d * 0.5, cx + w, cy - h);
  topGrad.addColorStop(0, mixHex(secondaryHex, '#FFFFFF', 0.45));
  topGrad.addColorStop(1, mixHex(primaryHex, '#FFFFFF', 0.25));
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h);
  ctx.lineTo(cx + w, cy - h - w * 0.5);
  ctx.lineTo(cx + w - d, cy - h - (w + d) * 0.5);
  ctx.lineTo(cx - d, cy - h - d * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = mixHex(primaryHex, '#FFFFFF', isDarkBg ? 0.12 : 0.04);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - d, cy - d * 0.5);
  ctx.lineTo(cx - d, cy - d * 0.5 - h);
  ctx.lineTo(cx, cy - h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = mixHex(primaryHex, '#0F172A', 0.42);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + w, cy - w * 0.5);
  ctx.lineTo(cx + w, cy - w * 0.5 - h);
  ctx.lineTo(cx, cy - h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isDarkBg ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - d, cy - h - d * 0.5);
  ctx.lineTo(cx, cy - h);
  ctx.lineTo(cx + w, cy - h - w * 0.5);
  ctx.moveTo(cx, cy - h);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.restore();
}

/**
 * Deterministic per-poster 3D-shaded Canvas 2D backdrop engine.
 * Pass `variantSeed` derived from the poster's own title/subtitle so every poster has distinct geometry.
 */
export function drawBackgroundPattern(
  ctx: CanvasRenderingContext2D,
  pattern: BackgroundPatternId | undefined,
  W: number,
  H: number,
  primaryColor: string,
  secondaryColor: string,
  isDarkBg: boolean,
  opacity = 0.2,
  enable3d = true,
  variantSeed = 42077
): void {
  const alpha = Math.max(0.05, Math.min(0.45, opacity));
  const rand = createSeededRandom(variantSeed);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  if (enable3d) {
    drawAmbient3DSheen(ctx, W, H, primaryColor, secondaryColor, isDarkBg, Math.min(1.15, alpha * 3.8 + 0.35), rand);
  }

  if (!pattern || pattern === 'none') {
    ctx.restore();
    return;
  }

  const accentSafe = secondaryColor === '#0F172A' || secondaryColor === '#1C1917' ? '#F59E0B' : secondaryColor;
  const strokeMain = isDarkBg ? `rgba(255, 255, 255, ${alpha})` : hexToRgba(primaryColor, alpha);
  const strokeAccent = isDarkBg ? hexToRgba(accentSafe, alpha * 0.95) : hexToRgba(accentSafe, alpha * 0.8);
  const strokeSoft = isDarkBg ? `rgba(255, 255, 255, ${alpha * 0.42})` : hexToRgba(primaryColor, alpha * 0.38);

  if (pattern === 'topo_map') {
    const flipX = rand() > 0.5;
    const peaks = [
      { cx: W * (flipX ? 0.18 : 0.82), cy: H * (0.14 + rand() * 0.18), rx: 120 + rand() * 60, ry: 95 + rand() * 40, rings: 5 + Math.floor(rand() * 3), phase: rand() * Math.PI * 2 },
      { cx: W * (flipX ? 0.84 : 0.16), cy: H * (0.68 + rand() * 0.2), rx: 140 + rand() * 55, ry: 105 + rand() * 40, rings: 5 + Math.floor(rand() * 2), phase: rand() * Math.PI * 2 },
      { cx: W * (0.35 + rand() * 0.3), cy: H * (0.38 + rand() * 0.24), rx: 185 + rand() * 55, ry: 125 + rand() * 35, rings: 4, phase: rand() * Math.PI * 2 },
    ];

    const traceContour = (cx: number, cy: number, rx: number, ry: number, scale: number, phase: number, ring: number, ox = 0, oy = 0) => {
      ctx.beginPath();
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const wobble = 1 + 0.16 * Math.sin(theta * 3 + phase + ring * 0.28) + 0.09 * Math.cos(theta * 5 - phase * 0.7 + ring * 0.19);
        const px = cx + ox + Math.cos(theta) * rx * scale * wobble;
        const py = cy + oy + Math.sin(theta) * ry * scale * wobble;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    peaks.forEach((p, pIdx) => {
      for (let r = p.rings; r >= 1; r--) {
        const scale = r * 0.46;
        const heightNorm = 1 - r / (p.rings + 1);
        if (enable3d && pIdx < 2) {
          ctx.save();
          traceContour(p.cx, p.cy, p.rx, p.ry, scale, p.phase, r, 6, 9);
          ctx.fillStyle = isDarkBg ? `rgba(0,0,0,${alpha * 0.36})` : hexToRgba(primaryColor, alpha * (0.08 + heightNorm * 0.08));
          ctx.fill();
          ctx.restore();

          traceContour(p.cx, p.cy, p.rx, p.ry, scale, p.phase, r);
          const elevGrad = ctx.createLinearGradient(p.cx - p.rx * scale, p.cy - p.ry * scale, p.cx + p.rx * scale, p.cy + p.ry * scale);
          if (isDarkBg) {
            elevGrad.addColorStop(0, `rgba(255,255,255,${alpha * (0.14 + heightNorm * 0.16)})`);
            elevGrad.addColorStop(1, hexToRgba(primaryColor, alpha * 0.25));
          } else {
            elevGrad.addColorStop(0, mixHex('#FFFFFF', accentSafe, 0.12 + heightNorm * 0.15));
            elevGrad.addColorStop(1, hexToRgba(primaryColor, alpha * (0.12 + heightNorm * 0.14)));
          }
          ctx.fillStyle = elevGrad;
          ctx.fill();
        } else {
          traceContour(p.cx, p.cy, p.rx, p.ry, scale, p.phase, r);
        }
        ctx.strokeStyle = r % 3 === 0 ? strokeAccent : pIdx === 2 ? strokeSoft : strokeMain;
        ctx.lineWidth = r % 3 === 0 ? 2.4 : 1.5;
        ctx.stroke();
      }
    });

    ctx.strokeStyle = strokeSoft;
    ctx.lineWidth = 1.2;
    const stepX = Math.round(W / (5 + Math.floor(rand() * 3)));
    const stepY = Math.round(H / (7 + Math.floor(rand() * 3)));
    for (let x = stepX; x < W; x += stepX) {
      for (let y = stepY; y < H; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(x - 10, y);
        ctx.lineTo(x + 10, y);
        ctx.moveTo(x, y - 10);
        ctx.lineTo(x, y + 10);
        ctx.stroke();
      }
    }

    const rx = flipX ? 110 : W - 110;
    const ry = 128 + rand() * 32;
    if (enable3d) drawShadedSphere(ctx, rx, ry, 40, primaryColor, accentSafe, Math.min(0.45, alpha * 1.45), isDarkBg);
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(rx, ry, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx, ry - 58);
    ctx.lineTo(rx, ry + 58);
    ctx.moveTo(rx - 58, ry);
    ctx.lineTo(rx + 58, ry);
    ctx.stroke();
  } else if (pattern === 'blueprint_grid') {
    const minor = 32 + Math.floor(rand() * 14);
    const major = minor * 4;
    ctx.strokeStyle = strokeSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += minor) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 0; y <= H; y += minor) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= W; x += major) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 0; y <= H; y += major) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    if (enable3d) {
      const isoAlpha = Math.min(0.55, alpha * 1.65);
      const count = 3 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const cornerRight = i % 2 === 0;
        const bx = cornerRight ? W - 90 - rand() * 140 : 90 + rand() * 140;
        const by = i < 2 ? 170 + rand() * 140 : H - 65 - rand() * 120;
        drawIsoPrism(
          ctx,
          bx,
          by,
          38 + rand() * 44,
          34 + rand() * 36,
          42 + rand() * 58,
          i % 2 === 0 ? primaryColor : accentSafe,
          i % 2 === 0 ? accentSafe : primaryColor,
          isoAlpha * (0.72 + rand() * 0.28),
          isDarkBg
        );
      }
    }
  } else if (pattern === 'starfield') {
    const nebCount = 2 + Math.floor(rand() * 2);
    for (let i = 0; i < nebCount; i++) {
      const nx = W * (0.12 + rand() * 0.76);
      const ny = H * (0.12 + rand() * 0.76);
      const nr = Math.min(W, H) * (0.28 + rand() * 0.2);
      const grad = ctx.createRadialGradient(nx, ny, 12, nx, ny, nr);
      grad.addColorStop(0, isDarkBg ? hexToRgba(i % 2 === 0 ? accentSafe : primaryColor, alpha * 0.65) : hexToRgba(primaryColor, alpha * 0.24));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(nx, ny, nr, 0, Math.PI * 2);
      ctx.fill();
    }

    if (enable3d) {
      const px = W * (rand() > 0.5 ? 0.78 + rand() * 0.1 : 0.14 + rand() * 0.12);
      const py = H * (0.16 + rand() * 0.18);
      const pr = Math.min(W, H) * (0.068 + rand() * 0.036);
      const tilt = (rand() - 0.5) * 0.9;
      const pAlpha = Math.min(0.65, alpha * 2.1);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tilt);
      ctx.strokeStyle = isDarkBg ? `rgba(255,255,255,${pAlpha * 0.55})` : hexToRgba(accentSafe, pAlpha * 0.72);
      ctx.lineWidth = Math.max(4, pr * 0.12);
      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 2.05, pr * 0.5, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawShadedSphere(ctx, px, py, pr, primaryColor, accentSafe, pAlpha, isDarkBg);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tilt);
      ctx.strokeStyle = isDarkBg ? `rgba(255,255,255,${pAlpha * 0.78})` : hexToRgba(accentSafe, pAlpha * 0.88);
      ctx.lineWidth = Math.max(4, pr * 0.12);
      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 2.05, pr * 0.5, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      drawShadedSphere(ctx, W - px, H * (0.68 + rand() * 0.18), pr * 0.44, accentSafe, '#FFFFFF', pAlpha * 0.84, isDarkBg);
    }

    const nodes: { x: number; y: number }[] = [];
    for (let i = 0; i < 16; i++) {
      nodes.push({ x: 60 + rand() * (W - 120), y: 60 + rand() * (H - 120) });
    }
    ctx.strokeStyle = strokeSoft;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < 250) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < 95; i++) {
      const sx = rand() * W;
      const sy = rand() * H;
      const sr = rand() > 0.88 ? 3.8 : rand() * 2.1 + 0.9;
      ctx.fillStyle = i % 8 === 0 ? strokeAccent : strokeMain;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'ocean_waves') {
    const bandCount = 6 + Math.floor(rand() * 4);
    const phaseBase = rand() * Math.PI * 2;
    for (let i = 0; i < bandCount; i++) {
      const baseY = (H / (bandCount + 1)) * (i + 1.2);
      const amp = 18 + rand() * 20;
      const freq = 0.005 + rand() * 0.0035;
      const phase = phaseBase + i * 1.15;

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 22) {
        const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5 - phase) * 9;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();

      if (enable3d) {
        const wg = ctx.createLinearGradient(0, baseY - amp, 0, Math.min(H, baseY + 190));
        if (isDarkBg) {
          wg.addColorStop(0, `rgba(255,255,255,${alpha * (0.14 + (i / bandCount) * 0.14)})`);
          wg.addColorStop(0.25, hexToRgba(accentSafe, alpha * 0.22));
          wg.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          wg.addColorStop(0, mixHex(accentSafe, '#FFFFFF', 0.42));
          wg.addColorStop(0.22, hexToRgba(primaryColor, alpha * (0.18 + (i / bandCount) * 0.18)));
          wg.addColorStop(1, hexToRgba(primaryColor, 0.02));
        }
        ctx.save();
        ctx.globalAlpha = isDarkBg ? 0.9 : Math.min(0.62, alpha * 2.2);
        ctx.fillStyle = wg;
        ctx.fill();
        ctx.restore();
      }

      ctx.beginPath();
      for (let x = 0; x <= W; x += 22) {
        const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5 - phase) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 3 === 0 ? (isDarkBg ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.72)') : strokeMain;
      ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.7;
      ctx.stroke();
    }

    if (enable3d) {
      const bubbleCount = 4 + Math.floor(rand() * 4);
      for (let i = 0; i < bubbleCount; i++) {
        drawShadedSphere(
          ctx,
          W * (0.08 + rand() * 0.84),
          H * (0.1 + rand() * 0.8),
          10 + rand() * 24,
          accentSafe,
          '#FFFFFF',
          Math.min(0.55, alpha * 1.9),
          isDarkBg
        );
      }
    }
  } else if (pattern === 'botanical_leaves') {
    const drawLeaf3D = (cx: number, cy: number, length: number, width: number, angle: number, baseHex: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      if (enable3d) {
        ctx.save();
        ctx.translate(8, 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
        ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
        ctx.closePath();
        ctx.fillStyle = isDarkBg ? `rgba(0,0,0,${alpha * 0.4})` : `rgba(15,23,42,${alpha * 0.16})`;
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = enable3d ? hexToRgba(mixHex(baseHex, '#FFFFFF', 0.34), Math.min(0.55, alpha * 1.85)) : hexToRgba(baseHex, alpha * 0.28);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(length * 0.45, width, length, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = enable3d ? hexToRgba(mixHex(baseHex, '#0F172A', 0.25), Math.min(0.55, alpha * 1.85)) : hexToRgba(baseHex, alpha * 0.2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(length * 0.9, 0);
      ctx.strokeStyle = isDarkBg ? `rgba(255,255,255,${alpha * 0.72})` : `rgba(255,255,255,${Math.min(0.85, alpha * 2.5)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    };

    const swapCorners = rand() > 0.5;
    if (swapCorners) {
      drawLeaf3D(-10, 50 + rand() * 50, 220 + rand() * 65, 56 + rand() * 20, 0.25 + rand() * 0.4, primaryColor);
      drawLeaf3D(10, -10, 210 + rand() * 55, 52 + rand() * 18, 0.8 + rand() * 0.4, accentSafe);
      drawLeaf3D(W + 12, H - 55 - rand() * 45, 230 + rand() * 60, 58 + rand() * 20, Math.PI + 0.35 + rand() * 0.4, primaryColor);
      drawLeaf3D(W - 12, H + 8, 200 + rand() * 50, 48 + rand() * 16, Math.PI + 0.9 + rand() * 0.4, accentSafe);
    } else {
      drawLeaf3D(W + 12, 55 + rand() * 45, 235 + rand() * 65, 60 + rand() * 20, 2.3 + rand() * 0.4, primaryColor);
      drawLeaf3D(W - 10, -8, 210 + rand() * 55, 50 + rand() * 18, 1.9 + rand() * 0.4, accentSafe);
      drawLeaf3D(-14, H - 55 - rand() * 40, 230 + rand() * 60, 58 + rand() * 20, -0.75 + rand() * 0.4, primaryColor);
      drawLeaf3D(18, H + 12, 200 + rand() * 50, 48 + rand() * 16, -1.2 + rand() * 0.4, accentSafe);
    }
  } else if (pattern === 'geo_bauhaus') {
    const pAlpha = Math.min(0.62, alpha * 1.95);
    if (enable3d) {
      const rightCorner = rand() > 0.5;
      const qx = rightCorner ? W : 0;
      const qGrad = ctx.createRadialGradient(qx + (rightCorner ? -70 : 70), 40, 12, qx, 0, 280 + rand() * 60);
      qGrad.addColorStop(0, hexToRgba(mixHex(primaryColor, '#FFFFFF', 0.35), pAlpha));
      qGrad.addColorStop(1, hexToRgba(primaryColor, pAlpha * 0.45));
      ctx.fillStyle = qGrad;
      ctx.beginPath();
      ctx.moveTo(qx, 0);
      ctx.arc(qx, 0, 250 + rand() * 70, rightCorner ? Math.PI / 2 : 0, rightCorner ? Math.PI : Math.PI / 2);
      ctx.closePath();
      ctx.fill();

      drawIsoPrism(
        ctx,
        rightCorner ? 110 + rand() * 80 : W - 110 - rand() * 80,
        H - 78 - rand() * 70,
        56 + rand() * 34,
        50 + rand() * 30,
        58 + rand() * 46,
        primaryColor,
        accentSafe,
        pAlpha,
        isDarkBg
      );
      drawShadedSphere(ctx, W * (0.18 + rand() * 0.64), 100 + rand() * 130, 38 + rand() * 28, accentSafe, '#FFFFFF', pAlpha, isDarkBg);
      drawShadedSphere(ctx, rightCorner ? W - 26 : 26, H * (0.42 + rand() * 0.28), 64 + rand() * 34, primaryColor, accentSafe, pAlpha * 0.85, isDarkBg);
    }
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(W * (0.2 + rand() * 0.6), H * (0.25 + rand() * 0.5), 55 + rand() * 35, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pattern === 'dot_matrix') {
    const spacing = 40 + Math.floor(rand() * 16);
    const fx = 0.25 + rand() * 0.5;
    const fy = 0.25 + rand() * 0.5;
    for (let y = spacing / 2; y < H; y += spacing) {
      for (let x = spacing / 2; x < W; x += spacing) {
        const edgeBoost = Math.abs(x / W - fx) * 0.85 + Math.abs(y / H - fy) * 0.85;
        const r = Math.max(2.8, 2.8 + edgeBoost * 5.2);
        const isAccent = (Math.floor(x / spacing) + Math.floor(y / spacing)) % 7 === 0;
        const dotColor = isAccent ? accentSafe : primaryColor;
        if (enable3d) {
          ctx.fillStyle = isDarkBg ? `rgba(0,0,0,${alpha * 0.5})` : `rgba(15,23,42,${alpha * 0.24})`;
          ctx.beginPath();
          ctx.arc(x + r * 0.28, y + r * 0.34, r, 0, Math.PI * 2);
          ctx.fill();

          const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.1, x, y, r);
          g.addColorStop(0, isDarkBg ? `rgba(255,255,255,${Math.min(0.85, alpha * 2.4)})` : '#FFFFFF');
          g.addColorStop(0.55, hexToRgba(dotColor, Math.min(0.65, alpha * 1.9)));
          g.addColorStop(1, hexToRgba(mixHex(dotColor, '#0F172A', 0.45), Math.min(0.65, alpha * 1.9)));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isAccent ? strokeAccent : strokeMain;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (pattern === 'sunburst') {
    const ox = W * (0.2 + rand() * 0.6);
    const oy = H * (0.12 + rand() * 0.34);
    const rays = 18 + Math.floor(rand() * 14);
    const maxR = Math.hypot(W, H);
    const rot = rand() * Math.PI;
    for (let i = 0; i < rays; i++) {
      const a0 = rot + (i / rays) * Math.PI * 2;
      const a1 = rot + ((i + 0.46) / rays) * Math.PI * 2;
      if (enable3d) {
        const rg = ctx.createRadialGradient(ox, oy, 24, ox, oy, maxR * 0.78);
        rg.addColorStop(0, i % 2 === 0 ? (isDarkBg ? `rgba(255,255,255,${alpha * 0.38})` : hexToRgba(accentSafe, alpha * 0.34)) : hexToRgba(primaryColor, alpha * 0.08));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.arc(ox, oy, maxR, a0, a1);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(ox + Math.cos(a0) * 44, oy + Math.sin(a0) * 44);
        ctx.lineTo(ox + Math.cos(a0) * maxR, oy + Math.sin(a0) * maxR);
        ctx.strokeStyle = i % 4 === 0 ? strokeAccent : strokeSoft;
        ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.4;
        ctx.stroke();
      }
    }
    if (enable3d) {
      const halo = ctx.createRadialGradient(ox, oy, 10, ox, oy, 210);
      halo.addColorStop(0, isDarkBg ? `rgba(255,255,255,${alpha * 0.5})` : hexToRgba(accentSafe, alpha * 0.42));
      halo.addColorStop(0.55, hexToRgba(accentSafe, alpha * 0.12));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ox, oy, 210, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'diagonal_stripes') {
    const gap = 48 + Math.floor(rand() * 28);
    const slantDir = rand() > 0.5 ? 1 : -1;
    const slant = (0.45 + rand() * 0.35) * slantDir;
    for (let i = -H * 1.4; i < W + H * 1.4; i += gap) {
      const ribbonW = 18 + Math.floor(rand() * 14);
      const isAccent = Math.abs(Math.round(i / gap)) % 3 === 0;
      const c = isAccent ? accentSafe : primaryColor;
      const g = ctx.createLinearGradient(i, 0, i + ribbonW, 0);
      g.addColorStop(0, isDarkBg ? `rgba(255,255,255,${alpha * 0.34})` : `rgba(255,255,255,${Math.min(0.6, alpha * 2)})`);
      g.addColorStop(0.35, hexToRgba(c, alpha * (isAccent ? 0.32 : 0.2)));
      g.addColorStop(1, hexToRgba(mixHex(c, '#0F172A', 0.45), alpha * 0.26));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + ribbonW, 0);
      ctx.lineTo(i + ribbonW - H * slant, H);
      ctx.lineTo(i - H * slant, H);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pattern === 'paper_grain') {
    for (let i = 0; i < 620; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const sz = rand() * 2.2 + 0.8;
      if (enable3d && i % 2 === 0) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(0.55, alpha * 1.8)})`;
        ctx.fillRect(px - 0.8, py - 0.8, sz, sz);
      }
      ctx.fillStyle = i % 5 === 0 ? strokeMain : strokeSoft;
      ctx.fillRect(px, py, sz, sz);
    }
    if (enable3d) {
      const flip = rand() > 0.5;
      const fold = ctx.createLinearGradient(flip ? W : 0, 0, flip ? W * 0.28 : W * 0.72, H * 0.72);
      fold.addColorStop(0, isDarkBg ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.52)');
      fold.addColorStop(0.5, 'rgba(255,255,255,0)');
      fold.addColorStop(1, isDarkBg ? 'rgba(0,0,0,0.22)' : hexToRgba(primaryColor, alpha * 0.25));
      ctx.fillStyle = fold;
      ctx.fillRect(0, 0, W, H);
    }
    const m = 28;
    const len = 28;
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = 2.2;
    [
      [m, m, 1, 1],
      [W - m, m, -1, 1],
      [m, H - m, 1, -1],
      [W - m, H - m, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx * len, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * len);
      ctx.stroke();
    });
  }

  ctx.restore();
}
