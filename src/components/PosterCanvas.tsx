import { PointerEvent, useEffect, useRef, useState } from 'react';
import {
  AspectRatioPreset,
  BrandKit,
  ColorPalette,
  PosterContent,
  TemplateLayoutId,
} from '../types';
import { renderPosterToCanvas } from '../utils/posterRenderer';

interface PosterCanvasProps {
  templateId: TemplateLayoutId;
  ratio: AspectRatioPreset;
  palette: ColorPalette;
  brand: BrandKit;
  content: PosterContent;
  selectedLayerId?: string | null;
  interactiveLayers?: boolean;
  renderScale?: number;
  onSelectLayer?: (id: string | null) => void;
  onMoveLayer?: (id: string, x: number, y: number) => void;
  className?: string;
}

export function PosterCanvas({
  templateId,
  ratio,
  palette,
  brand,
  content,
  selectedLayerId = null,
  interactiveLayers = false,
  renderScale = 2,
  onSelectLayer,
  onMoveLayer,
  className = '',
}: PosterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const enable3d = content.depth3d !== false;

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const timer = window.setTimeout(() => {
      if (!active) return;
      void renderPosterToCanvas(canvas, {
        templateId,
        ratio,
        palette,
        brand,
        content,
        selectedLayerId,
        renderScale,
      });
    }, 20);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [templateId, ratio, palette, brand, content, selectedLayerId, renderScale]);

  const getNormalizedPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { nx: 0.5, ny: 0.5 };
    const rect = canvas.getBoundingClientRect();
    const nx = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / rect.height));
    return { nx, ny };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (draggingIdRef.current) return;
    if (!interactiveLayers || !content.layers || content.layers.length === 0) return;
    const { nx, ny } = getNormalizedPoint(e);

    let hitId: string | null = null;
    for (let i = content.layers.length - 1; i >= 0; i--) {
      const layer = content.layers[i];
      const dx = nx - layer.x;
      const dy = ny - layer.y;
      const hitRadius = layer.kind === 'shape_line' ? 0.14 : 0.11;
      if (Math.hypot(dx, dy) <= hitRadius) {
        hitId = layer.id;
        break;
      }
    }

    onSelectLayer?.(hitId);
    if (hitId) {
      draggingIdRef.current = hitId;
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (draggingIdRef.current && onMoveLayer) {
      const { nx, ny } = getNormalizedPoint(e);
      onMoveLayer(draggingIdRef.current, nx, ny);
      return;
    }

    if (!enable3d || interactiveLayers) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const maxAngle = 7.5;
    setTilt({
      rx: (0.5 - py) * maxAngle * 2,
      ry: (px - 0.5) * maxAngle * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerUp = () => {
    draggingIdRef.current = null;
  };

  const handlePointerLeave = () => {
    if (draggingIdRef.current) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  // Apply 3D GPU transform ONLY while actively tilting on gallery hover so resting text stays razor-sharp 1:1 native pixels.
  const applyTilt = enable3d && !interactiveLayers && tilt.active;

  return (
    <div
      style={applyTilt ? { perspective: '1100px' } : undefined}
      className="relative w-full"
    >
      <div
        style={{
          transform: applyTilt
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : undefined,
          transition: applyTilt ? 'transform 80ms ease-out' : 'box-shadow 260ms ease',
          boxShadow: applyTilt
            ? `${(-tilt.ry * 2.2).toFixed(1)}px ${(14 + tilt.rx * 1.8).toFixed(1)}px 34px -10px rgba(15, 23, 42, 0.34)`
            : enable3d
              ? '0 10px 26px -12px rgba(15, 23, 42, 0.24)'
              : undefined,
        }}
        className="relative w-full overflow-hidden rounded-[inherit]"
      >
        <canvas
          ref={canvasRef}
          style={{ aspectRatio: `${ratio.width} / ${ratio.height}` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={`block h-auto w-full bg-white ${
            interactiveLayers && content.layers && content.layers.length > 0
              ? 'cursor-grab active:cursor-grabbing touch-none'
              : ''
          } ${className}`}
          aria-label={`Pratinjau poster ${content.title}`}
        />

        {applyTilt && (
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.03) 42%, rgba(0,0,0,0) 70%)`,
            }}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>
    </div>
  );
}
