import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Eye,
  Film,
  FolderOpen,
  History,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { VideoExportHistoryItem, VideoTemplateHandoff } from '../types';
import { AppHeaderBar } from './AppHeaderBar';

const DEFAULT_HTML = `<div class="promo">
  <h1>PROMO 11.11</h1>
  <p>DISKON 50% + Gratis Ongkir</p>
  <button>Beli Sekarang</button>
</div>`;

const VIDEO_HISTORY_KEY = 'cetakkilat_video_history_v1';

function loadVideoHistory(): VideoExportHistoryItem[] {
  try {
    const raw = localStorage.getItem(VIDEO_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveVideoHistory(items: VideoExportHistoryItem[]) {
  try {
    localStorage.setItem(VIDEO_HISTORY_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // ignore
  }
}

function fmtMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function sanitizeHtmlForIframe(rawHtml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');
  // Strip any script / event handlers / dangerous tags strictly
  doc.querySelectorAll('script, iframe, object, embed, link, meta, form').forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        el.removeAttribute(attr.name);
      }
      if (
        (attr.name.toLowerCase() === 'href' || attr.name.toLowerCase() === 'src') &&
        attr.value.trim().toLowerCase().startsWith('javascript:')
      ) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
}

function extractOverlayText(rawHtml: string): { heading: string; sub: string; badge: string } {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const h = doc.querySelector('h1, h2, h3')?.textContent?.trim() || 'PROMO 11.11';
    const p = doc.querySelector('p')?.textContent?.trim() || 'DISKON 50% + Gratis Ongkir';
    const b = doc.querySelector('button, .badge, span')?.textContent?.trim() || 'Tetap Semangat!';
    return { heading: h, sub: p, badge: b };
  } catch {
    return { heading: 'PROMO 11.11', sub: 'DISKON 50% + Gratis Ongkir', badge: 'Tetap Semangat!' };
  }
}

interface VideoTemplateViewProps {
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  handoff: VideoTemplateHandoff | null;
  initialShowHistory?: boolean;
  onConsumeHandoff: () => void;
  onBack: () => void;
  onOpenProfile: () => void;
  onOpenAlarm: () => void;
  onNotify: (msg: string) => void;
}

type DurOption = 5 | 10 | 15 | 30;
type FormatOption = '9:16' | '1:1' | '16:9';
type FpsOption = 24 | 30 | 60;
type QualityOption = '720p' | '1080p';

function getOutputDimensions(format: FormatOption, quality: QualityOption): [number, number] {
  const base = quality === '1080p' ? 1080 : 720;
  if (format === '9:16') return [base, Math.round((base * 16) / 9)];
  if (format === '16:9') return [Math.round((base * 16) / 9), base];
  return [base, base];
}

export function VideoTemplateView({
  avatarDataUrl,
  manualOffline,
  isOnline,
  handoff,
  initialShowHistory = false,
  onConsumeHandoff,
  onBack,
  onOpenProfile,
  onOpenAlarm,
  onNotify,
}: VideoTemplateViewProps) {
  const [htmlInput, setHtmlInput] = useState(DEFAULT_HTML);
  const [appliedHtml, setAppliedHtml] = useState(DEFAULT_HTML);
  const [useHtmlIframe, setUseHtmlIframe] = useState(false);
  const [copied, setCopied] = useState(false);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoObjUrl, setVideoObjUrl] = useState<string | null>(null);
  const [photoBgUrl, setPhotoBgUrl] = useState<string | null>(null);
  const [coverBox, setCoverBox] = useState<VideoTemplateHandoff['coverBox'] | null>(null);

  const [durationSec, setDurationSec] = useState<DurOption>(10);
  const [format, setFormat] = useState<FormatOption>('9:16');
  const [fps, setFps] = useState<FpsOption>(30);
  const [quality, setQuality] = useState<QualityOption>('1080p');

  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);

  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderedUrl, setRenderedUrl] = useState<string | null>(null);
  const [renderedExt, setRenderedExt] = useState<'webm' | 'mp4'>('webm');

  const [historyOpen, setHistoryOpen] = useState(initialShowHistory);
  const [history, setHistory] = useState<VideoExportHistoryItem[]>(() => loadVideoHistory());

  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHistoryOpen(initialShowHistory);
  }, [initialShowHistory]);

  // Accept handoff from Poster Quotes ("Kirim ke Video Template")
  useEffect(() => {
    if (!handoff) return;
    if (handoff.html) {
      setHtmlInput(handoff.html);
      setAppliedHtml(handoff.html);
      setUseHtmlIframe(true);
    } else if (handoff.overlayText) {
      const safeText = handoff.overlayText.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeAuthor = (handoff.overlayAuthor || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const nextHtml = `<div class="promo">\n  <h1>${safeText}</h1>\n  ${safeAuthor ? `<p>— ${safeAuthor}</p>` : ''}\n  <button>CetakKilat</button>\n</div>`;
      setHtmlInput(nextHtml);
      setAppliedHtml(nextHtml);
      setUseHtmlIframe(true);
    }
    if (handoff.videoFile) {
      setVideoFile(handoff.videoFile);
      const url = URL.createObjectURL(handoff.videoFile);
      setVideoObjUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } else if (handoff.videoUrl) {
      setVideoObjUrl(handoff.videoUrl);
    }
    if (handoff.photoDataUrl) {
      setPhotoBgUrl(handoff.photoDataUrl);
    }
    if (handoff.coverBox) {
      setCoverBox(handoff.coverBox);
    }
    onConsumeHandoff();
    onNotify('Materi dari Poster Quotes dimuat ke Video Template.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handoff]);

  useEffect(() => {
    return () => {
      if (renderedUrl) URL.revokeObjectURL(renderedUrl);
    };
  }, [renderedUrl]);

  // Preview playback timer when no user video or running promo preview
  useEffect(() => {
    if (!isPlayingPreview) {
      previewVideoRef.current?.pause();
      return;
    }
    if (previewVideoRef.current && videoObjUrl) {
      void previewVideoRef.current.play().catch(() => undefined);
    }
    const timer = window.setInterval(() => {
      setPreviewTime((prev) => {
        if (prev + 0.25 >= durationSec) {
          setIsPlayingPreview(false);
          return 0;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlayingPreview, durationSec, videoObjUrl]);

  const parsedOverlay = useMemo(() => extractOverlayText(appliedHtml), [appliedHtml]);

  const sandboxSrcDoc = useMemo(() => {
    const clean = sanitizeHtmlForIframe(appliedHtml);
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body {
    margin: 0; padding: 12px; width: 100%; height: 100%;
    box-sizing: border-box;
    display: flex; align-items: center; justify-content: center;
    background: transparent;
    color: #fff;
    font-family: system-ui, -apple-system, sans-serif;
    text-align: center;
  }
  .promo {
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    padding: 18px 20px; border-radius: 18px;
    background: rgba(8, 13, 24, 0.45);
    border: 1.5px solid rgba(250, 204, 21, 0.6);
    backdrop-filter: blur(4px);
    max-width: 92%;
  }
  h1, h2, h3 {
    margin: 0;
    font-size: clamp(22px, 6vw, 42px);
    font-weight: 900;
    color: #FDE047;
    text-shadow: 0 4px 18px rgba(0,0,0,0.65);
    line-height: 1.08;
  }
  p {
    margin: 0;
    font-size: clamp(12px, 3vw, 18px);
    font-weight: 700;
    color: #FFFFFF;
    text-shadow: 0 2px 10px rgba(0,0,0,0.65);
  }
  button {
    margin-top: 4px;
    border: none;
    border-radius: 10px;
    padding: 8px 18px;
    font-size: 13px;
    font-weight: 800;
    background: linear-gradient(90deg, #FACC15, #F59E0B);
    color: #080D18;
    box-shadow: 0 6px 20px rgba(250, 204, 21, 0.45);
  }
</style>
</head>
<body>${clean}</body>
</html>`;
  }, [appliedHtml]);

  const handlePickVideo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024 * 1024) {
      onNotify('Ukuran video maksimal 200 MB.');
      e.target.value = '';
      return;
    }
    if (videoObjUrl) URL.revokeObjectURL(videoObjUrl);
    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoObjUrl(url);
    setPhotoBgUrl(null);
    setPreviewTime(0);
    onNotify(`Video "${file.name}" siap digabung dengan template HTML.`);
    e.target.value = '';
  };

  const handleRemoveVideo = () => {
    if (videoObjUrl && videoFile) URL.revokeObjectURL(videoObjUrl);
    setVideoFile(null);
    setVideoObjUrl(null);
    setIsPlayingPreview(false);
    setPreviewTime(0);
    onNotify('Video latar dihapus.');
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(htmlInput);
      setCopied(true);
      onNotify('Kode HTML disalin.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Gagal menyalin HTML.');
    }
  };

  const handleFullscreen = () => {
    const el = previewWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void el.requestFullscreen?.().catch(() => undefined);
    }
  };

  const handleBuildVideo = async () => {
    if (isRendering) return;
    if (typeof MediaRecorder === 'undefined') {
      onNotify('Browser ini belum mendukung perekaman MediaRecorder.');
      return;
    }

    setIsRendering(true);
    setRenderProgress(0);
    if (renderedUrl) {
      URL.revokeObjectURL(renderedUrl);
      setRenderedUrl(null);
    }

    const [W, H] = getOutputDimensions(format, quality);
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsRendering(false);
      return;
    }

    // Prepare optional photo background image
    let loadedPhoto: HTMLImageElement | null = null;
    if (photoBgUrl && !videoObjUrl) {
      loadedPhoto = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = photoBgUrl;
      });
    }

    // Prepare hidden video decoder if user selected video
    let bgVid: HTMLVideoElement | null = null;
    if (videoObjUrl) {
      bgVid = document.createElement('video');
      bgVid.src = videoObjUrl;
      bgVid.muted = true;
      bgVid.loop = true;
      bgVid.playsInline = true;
      await new Promise<void>((resolve) => {
        if (!bgVid) return resolve();
        const done = () => resolve();
        bgVid.onloadeddata = done;
        bgVid.onerror = done;
        window.setTimeout(done, 2500);
      });
      await bgVid.play().catch(() => undefined);
    }

    const mimeCandidates = [
      'video/mp4;codecs=h264',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const stream = canvas.captureStream(fps);
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const drawFrame = (elapsedSec: number) => {
      const progress = Math.min(1, elapsedSec / durationSec);
      ctx.clearRect(0, 0, W, H);

      if (bgVid && bgVid.readyState >= 2) {
        const s = Math.max(W / bgVid.videoWidth, H / bgVid.videoHeight);
        const dw = bgVid.videoWidth * s;
        const dh = bgVid.videoHeight * s;
        ctx.drawImage(bgVid, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else if (loadedPhoto) {
        const s = Math.max(W / loadedPhoto.width, H / loadedPhoto.height);
        const dw = loadedPhoto.width * s;
        const dh = loadedPhoto.height * s;
        ctx.drawImage(loadedPhoto, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else {
        // Animated vibrant reference promo background (purple/pink/gold)
        const angle = elapsedSec * 0.6;
        const g = ctx.createRadialGradient(
          W * (0.35 + Math.sin(angle) * 0.12),
          H * (0.3 + Math.cos(angle) * 0.1),
          W * 0.05,
          W * 0.5,
          H * 0.5,
          Math.max(W, H) * 0.85
        );
        g.addColorStop(0, '#EC4899');
        g.addColorStop(0.45, '#7C3AED');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Decorative glowing sparkles
        for (let i = 0; i < 16; i++) {
          const sx = ((Math.sin(i * 12.7 + elapsedSec * 0.8) + 1) / 2) * W;
          const sy = ((Math.cos(i * 7.3 + elapsedSec * 0.6) + 1) / 2) * H;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(250,204,21,0.45)' : 'rgba(56,189,248,0.4)';
          ctx.beginPath();
          ctx.arc(sx, sy, (W * 0.012) * (1 + Math.sin(elapsedSec * 3 + i) * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Optional cover box from Poster Quotes handoff
      if (coverBox?.enabled) {
        const bx = (coverBox.x / 100) * W;
        const by = (coverBox.y / 100) * H;
        const bw = (coverBox.w / 100) * W;
        const bh = (coverBox.h / 100) * H;
        ctx.save();
        ctx.fillStyle = coverBox.mode === 'blur' ? 'rgba(15, 23, 42, 0.84)' : coverBox.color;
        ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
        ctx.restore();
      }

      // Dark subtle scrim for readable HTML text overlay
      const scrim = ctx.createLinearGradient(0, 0, 0, H);
      scrim.addColorStop(0, 'rgba(8,13,24,0.22)');
      scrim.addColorStop(0.5, 'rgba(8,13,24,0.4)');
      scrim.addColorStop(1, 'rgba(8,13,24,0.72)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);

      // Animated Card Frame
      const pop = 0.94 + Math.min(1, elapsedSec * 2.5) * 0.06;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(pop, pop);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Heading
      ctx.fillStyle = '#FDE047';
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 24;
      const headSize = Math.round(W * 0.1);
      ctx.font = `900 ${headSize}px "Plus Jakarta Sans", sans-serif`;
      const words = parsedOverlay.heading.split(/\s+/);
      const lines: string[] = [];
      let cur = '';
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(test).width > W * 0.82 && cur) {
          lines.push(cur);
          cur = word;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      lines.slice(0, 4).forEach((ln, idx) => {
        ctx.fillText(ln, 0, -H * 0.08 + idx * headSize * 1.12);
      });

      // Subtext
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#FFFFFF';
      const subSize = Math.round(W * 0.046);
      ctx.font = `700 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(parsedOverlay.sub.slice(0, 56), 0, H * 0.1 + (lines.length > 2 ? subSize * 1.5 : 0));

      // Yellow Badge / Button
      const badgeY = H * 0.22 + (lines.length > 2 ? subSize * 1.2 : 0);
      const bw = Math.min(W * 0.72, Math.max(W * 0.42, parsedOverlay.badge.length * W * 0.032));
      const bh = Math.round(W * 0.095);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.roundRect(-bw / 2, badgeY - bh / 2, bw, bh, bh / 3);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#080D18';
      ctx.font = `800 ${Math.round(W * 0.04)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(parsedOverlay.badge.slice(0, 24), 0, badgeY);

      ctx.restore();

      // Bottom yellow progress bar inside video
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, H - Math.round(H * 0.012), W, Math.round(H * 0.012));
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, H - Math.round(H * 0.012), W * progress, Math.round(H * 0.012));
    };

    const startedAt = performance.now();
    recorder.start(120);

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      const step = () => {
        const elapsed = (performance.now() - startedAt) / 1000;
        drawFrame(elapsed);
        const pct = Math.min(100, Math.round((elapsed / durationSec) * 100));
        setRenderProgress(pct);
        if (elapsed >= durationSec) {
          recorder.stop();
          bgVid?.pause();
        } else {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    });

    const isMp4 = mimeType.includes('mp4');
    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    const outUrl = URL.createObjectURL(blob);
    setRenderedUrl(outUrl);
    setRenderedExt(isMp4 ? 'mp4' : 'webm');
    setIsRendering(false);
    setRenderProgress(100);

    const newItem: VideoExportHistoryItem = {
      id: `vid-${Date.now()}`,
      title: parsedOverlay.heading,
      durationSec,
      format,
      fps,
      quality,
      createdAt: new Date().toISOString(),
    };
    const nextHist = [newItem, ...history];
    setHistory(nextHist);
    saveVideoHistory(nextHist);
    onNotify('Video berhasil dibuat! Ketuk Download / Simpan ke Folder.');
  };

  const previewAspectClass =
    format === '9:16'
      ? 'aspect-[9/16] max-h-[340px]'
      : format === '1:1'
        ? 'aspect-square max-h-[310px]'
        : 'aspect-video w-full';

  return (
    <div className="min-h-screen pb-36">
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle="Buat video dari template dengan mudah"
        onGoHome={onBack}
        onOpenProfile={onOpenProfile}
        onOpenAlarm={onOpenAlarm}
        leftSlot={
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        }
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/*"
        onChange={handlePickVideo}
        className="hidden"
      />

      <main className="mx-auto max-w-4xl space-y-4 px-4 pt-3 sm:px-6">
        {/* Title Row */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg font-extrabold text-white leading-tight">
              Video Template
            </h1>
            <p className="text-xs text-slate-400">Buat video dari template dengan mudah</p>
          </div>
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#23304D] bg-[#131B2E] px-3 py-1.5 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
          >
            <History className="h-3.5 w-3.5" />
            Riwayat ({history.length})
          </button>
        </div>

        {/* History Drawer */}
        {historyOpen && (
          <section className="ck-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white">Riwayat Video Template</h2>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada riwayat video yang dibuat.</p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto thin-scroll">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">{item.title}</p>
                      <p className="text-[10px] text-slate-400">
                        {item.durationSec}s · {item.format} · {item.fps}fps · {item.quality}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormat(item.format);
                        setFps(item.fps);
                        setQuality(item.quality);
                        setDurationSec(item.durationSec as DurOption);
                        setHistoryOpen(false);
                        onNotify('Pengaturan riwayat diterapkan.');
                      }}
                      className="rounded-lg bg-[#FACC15]/15 px-2.5 py-1 text-[10px] font-bold text-[#FACC15] cursor-pointer"
                    >
                      Pakai
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* BIG VIDEO PREVIEW AREA matching Reference 6 */}
        <section
          ref={previewWrapRef}
          className="relative overflow-hidden rounded-2xl border border-[#23304D] bg-[#0A0E1A] shadow-2xl"
        >
          <div className="flex items-center justify-center bg-[#060913] p-2">
            <div
              className={`relative mx-auto overflow-hidden rounded-xl ${previewAspectClass} w-full bg-[radial-gradient(circle_at_30%_25%,#EC4899_0%,#7C3AED_50%,#1E1B4B_100%)]`}
            >
              {/* Background Video or Photo */}
              {videoObjUrl ? (
                <video
                  ref={previewVideoRef}
                  src={videoObjUrl}
                  muted={previewMuted}
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : photoBgUrl ? (
                <img
                  src={photoBgUrl}
                  alt="Latar template video"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute -top-8 -left-8 h-32 w-32 rounded-full bg-[#FACC15]/30 blur-2xl" />
                  <div className="absolute bottom-6 -right-8 h-32 w-32 rounded-full bg-[#22D3EE]/30 blur-2xl" />
                </div>
              )}

              {/* Optional Cover Box (from Poster Quotes handoff) */}
              {coverBox?.enabled && (
                <div
                  style={{
                    left: `${coverBox.x}%`,
                    top: `${coverBox.y}%`,
                    width: `${coverBox.w}%`,
                    height: `${coverBox.h}%`,
                    transform: 'translate(-50%, -50%)',
                    backgroundColor:
                      coverBox.mode === 'blur' ? 'rgba(15, 23, 42, 0.72)' : coverBox.color,
                    backdropFilter: coverBox.mode === 'blur' ? 'blur(12px)' : undefined,
                  }}
                  className="pointer-events-none absolute rounded-lg"
                />
              )}

              {/* Safe Sandboxed HTML Iframe Overlay OR Crisp Ref 6 Promo Visual */}
              {useHtmlIframe ? (
                <iframe
                  title="Preview HTML Video Template"
                  sandbox=""
                  srcDoc={sandboxSrcDoc}
                  className="pointer-events-none absolute inset-0 h-full w-full border-0 bg-transparent"
                />
              ) : (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold leading-none tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                    PROMO
                  </p>
                  <p className="font-display text-4xl sm:text-5xl font-extrabold leading-none text-[#FDE047] drop-shadow-[0_4px_18px_rgba(250,204,21,0.45)]">
                    11.11
                  </p>
                  <span className="mt-3 rounded-lg bg-[#FACC15] px-3 py-1 text-xs font-extrabold text-[#080D18] shadow-lg">
                    Tetap Semangat!
                  </span>
                </div>
              )}

              {/* Centered Play Button Overlay */}
              <button
                type="button"
                onClick={() => setIsPlayingPreview((p) => !p)}
                aria-label={isPlayingPreview ? 'Jeda preview' : 'Putar preview'}
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/80 bg-black/55 text-white shadow-xl backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer"
              >
                {isPlayingPreview ? (
                  <Pause className="h-6 w-6 fill-white" />
                ) : (
                  <Play className="h-6 w-6 fill-white ml-0.5" />
                )}
              </button>
            </div>
          </div>

          {/* Preview Player Bottom Controls Bar matching Ref 6 */}
          <div className="flex items-center gap-2.5 border-t border-[#23304D] bg-[#0B1120] px-3.5 py-2.5">
            <span className="font-mono text-[11px] font-bold text-slate-300 tabular-nums shrink-0">
              {fmtMMSS(previewTime)} / {fmtMMSS(durationSec)}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-[#FACC15] transition-[width] duration-200"
                style={{ width: `${Math.min(100, (previewTime / Math.max(1, durationSec)) * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setPreviewMuted((m) => !m)}
              aria-label="Toggle suara"
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              {previewMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Fullscreen"
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Tempel Teks HTML Kamu matching Ref 6 */}
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#22D3EE]" />
            <h2 className="font-display text-sm font-extrabold text-white">
              Tempel Teks HTML Kamu
            </h2>
          </div>

          <div className="relative rounded-2xl border border-[#23304D] bg-[#090F1D] p-3">
            <button
              type="button"
              onClick={() => void handleCopyHtml()}
              aria-label="Salin HTML"
              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Tersalin' : 'Salin'}
            </button>
            <textarea
              rows={5}
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              spellCheck={false}
              className="w-full resize-y bg-transparent pr-16 font-mono text-xs leading-relaxed text-[#67E8F9] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setAppliedHtml(htmlInput);
              setUseHtmlIframe(true);
              onNotify('Preview HTML diperbarui secara aman.');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] py-2.5 text-sm font-extrabold text-white shadow-lg hover:brightness-110 cursor-pointer"
          >
            <Eye className="h-4.5 w-4.5" />
            Tampilkan Preview
          </button>
        </section>

        {/* Input Video dari Folder matching Ref 6 */}
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-[#FACC15]" />
            <h2 className="font-display text-sm font-extrabold text-white">
              Input Video dari Folder
            </h2>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-[#2A395B] bg-[#0B1222] p-5 text-center space-y-2">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
              <FolderOpen className="h-7 w-7" />
            </span>

            {videoObjUrl ? (
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-white truncate">
                  {videoFile ? videoFile.name : 'Video dari Poster Quotes'}
                </p>
                {videoFile && (
                  <p className="text-[11px] text-slate-400">
                    {(videoFile.size / (1024 * 1024)).toFixed(1)} MB · Siap digabung teks HTML
                  </p>
                )}
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#131B2E] px-3.5 py-2 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Ganti Video
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Video
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm font-extrabold text-white">Pilih Video MP4 dari Perangkat</p>
                <p className="text-[11px] text-slate-400">MP4, MOV · Maks. 200 MB</p>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#131B2E] px-4 py-2 text-xs font-bold text-white hover:border-[#FACC15] cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-[#FACC15]" />
                  Pilih dari Folder
                </button>
              </>
            )}
          </div>
        </section>

        {/* Settings matching exact Reference 6 (Active = yellow) */}
        <section className="ck-card rounded-2xl p-4 space-y-3 text-xs">
          {/* Durasi */}
          <div className="flex items-center justify-between gap-2">
            <span className="w-16 font-bold text-slate-300">Durasi</span>
            <div className="flex flex-1 flex-wrap gap-1.5 justify-end">
              {([5, 10, 15, 30] as DurOption[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDurationSec(d);
                    setPreviewTime(0);
                  }}
                  className={`rounded-lg px-3 py-1.5 font-extrabold transition-colors cursor-pointer ${
                    durationSec === d
                      ? 'bg-[#FACC15] text-[#080D18]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  {d === 30 ? '30 detik' : d}
                </button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div className="flex items-center justify-between gap-2">
            <span className="w-16 font-bold text-slate-300">Format</span>
            <div className="flex flex-1 flex-wrap gap-1.5 justify-end">
              {(['9:16', '1:1', '16:9'] as FormatOption[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`rounded-lg px-3.5 py-1.5 font-extrabold transition-colors cursor-pointer ${
                    format === f
                      ? 'bg-[#FACC15] text-[#080D18]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* FPS */}
          <div className="flex items-center justify-between gap-2">
            <span className="w-16 font-bold text-slate-300">FPS</span>
            <div className="flex flex-1 flex-wrap gap-1.5 justify-end">
              {([24, 30, 60] as FpsOption[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFps(v)}
                  className={`rounded-lg px-4 py-1.5 font-extrabold transition-colors cursor-pointer ${
                    fps === v
                      ? 'bg-[#FACC15] text-[#080D18]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Kualitas */}
          <div className="flex items-center justify-between gap-2">
            <span className="w-16 font-bold text-slate-300">Kualitas</span>
            <div className="flex flex-1 flex-wrap gap-1.5 justify-end">
              {(['720p', '1080p'] as QualityOption[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`rounded-lg px-4 py-1.5 font-extrabold transition-colors cursor-pointer ${
                    quality === q
                      ? 'bg-[#FACC15] text-[#080D18]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Render Progress Bar */}
        {isRendering && (
          <div className="ck-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#22D3EE]">Sedang membuat video ({format} · {quality} · {fps}fps)...</span>
              <span className="text-[#FACC15] tabular-nums">{renderProgress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-[#FACC15] transition-[width] duration-150"
                style={{ width: `${renderProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Exported Result + Download / Simpan ke Folder */}
        {renderedUrl && !isRendering && (
          <div className="ck-card rounded-2xl p-4 space-y-3 border-emerald-500/40">
            <p className="text-xs font-extrabold text-emerald-400">
              Video selesai dibuat! Siap disimpan ke perangkat.
            </p>
            <video
              src={renderedUrl}
              controls
              playsInline
              className="mx-auto max-h-64 w-full rounded-xl bg-black"
            />
            <a
              href={renderedUrl}
              download={`cetakkilat-video-${format.replace(':', 'x')}-${quality}-${durationSec}s.${renderedExt}`}
              className="ck-cyan-cta flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold"
            >
              <Download className="h-4.5 w-4.5" />
              Download / Simpan ke Folder
            </a>
          </div>
        )}

        {/* BIG YELLOW CTA matching Ref 6 */}
        <button
          type="button"
          disabled={isRendering}
          onClick={() => void handleBuildVideo()}
          className="ck-yellow-cta flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-sm sm:text-base font-extrabold shadow-xl disabled:opacity-60 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <Film className="h-5 w-5" />
            {isRendering ? `Memproses ${renderProgress}%...` : 'Buat Video Sekarang'}
          </span>
          <ChevronRight className="h-5 w-5" />
        </button>
      </main>
    </div>
  );
}
