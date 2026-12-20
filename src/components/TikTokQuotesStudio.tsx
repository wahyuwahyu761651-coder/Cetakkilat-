import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  EyeOff,
  Film,
  History,
  ImagePlus,
  Link2,
  Loader2,
  ScanText,
  Trash2,
  Video,
} from 'lucide-react';
import { TikTokQuoteHistoryItem, VideoTemplateHandoff } from '../types';
import { compressImageFile } from '../utils/imageCompress';

const TIKTOK_KEYWORDS = [
  'Motivasi',
  'Galau',
  'Semangat Kerja',
  'Kata Bijak',
  'Islami',
  'Cinta',
  'Lucu',
  'Pantun',
  'Quotes Dubai',
  'Semangat Usaha',
];

const FONT_OPTIONS = [
  { id: 'sans', label: 'Modern', css: '"Plus Jakarta Sans", sans-serif' },
  { id: 'serif', label: 'Elegan', css: '"Playfair Display", Georgia, serif' },
  { id: 'mono', label: 'Mesin Tik', css: 'ui-monospace, monospace' },
];

const HISTORY_KEY = 'cetakkilat_tiktok_quotes_history_v1';

function loadHistory(): TikTokQuoteHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items: TikTokQuoteHistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // ignore
  }
}

function validateTikTokUrl(raw: string): { valid: boolean; normalized: string; videoId: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, normalized: '', videoId: null };
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const isTikTok =
      host === 'tiktok.com' ||
      host.endsWith('.tiktok.com');
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, normalized: '', videoId: null };
    }
    if (!isTikTok) return { valid: false, normalized: '', videoId: null };
    const idMatch = parsed.pathname.match(/\/video\/(\d{6,25})/);
    return {
      valid: true,
      normalized: parsed.toString(),
      videoId: idMatch ? idMatch[1] : null,
    };
  } catch {
    return { valid: false, normalized: '', videoId: null };
  }
}

interface TikTokQuotesStudioProps {
  onSendToVideoTemplate: (handoff: VideoTemplateHandoff) => void;
  onNotify: (msg: string) => void;
}

export function TikTokQuotesStudio({ onSendToVideoTemplate, onNotify }: TikTokQuotesStudioProps) {
  const [linkInput, setLinkInput] = useState('');
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [tiktokMeta, setTiktokMeta] = useState<{ title: string; author: string; url: string } | null>(
    null
  );
  const [linkLoading, setLinkLoading] = useState(false);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoObjUrl, setVideoObjUrl] = useState<string | null>(null);

  // OCR state
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);

  // New non-destructive text layer
  const [layerText, setLayerText] = useState('Jangan menyerah, hasil terbaik butuh proses.');
  const [layerAuthor, setLayerAuthor] = useState('');
  const [layerFont, setLayerFont] = useState('sans');
  const [layerSize, setLayerSize] = useState(22);
  const [layerColor, setLayerColor] = useState('#FDE047');
  const [layerX, setLayerX] = useState(50);
  const [layerY, setLayerY] = useState(52);

  // Tutup Teks Lama (Blur / Kotak Warna)
  const [coverEnabled, setCoverEnabled] = useState(false);
  const [coverMode, setCoverMode] = useState<'blur' | 'solid'>('blur');
  const [coverColor, setCoverColor] = useState('#080D18');
  const [coverX, setCoverX] = useState(50);
  const [coverY, setCoverY] = useState(52);
  const [coverW, setCoverW] = useState(82);
  const [coverH, setCoverH] = useState(28);

  const [history, setHistory] = useState<TikTokQuoteHistoryItem[]>(() => loadHistory());

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (videoObjUrl) URL.revokeObjectURL(videoObjUrl);
    };
  }, [videoObjUrl]);

  const activeFontCss = useMemo(
    () => FONT_OPTIONS.find((f) => f.id === layerFont)?.css || FONT_OPTIONS[0].css,
    [layerFont]
  );

  const pushHistory = (patch: Partial<TikTokQuoteHistoryItem>) => {
    const item: TikTokQuoteHistoryItem = {
      id: `ttq-${Date.now()}`,
      text: patch.text ?? layerText,
      author: patch.author ?? layerAuthor,
      tiktokUrl: patch.tiktokUrl ?? tiktokMeta?.url,
      tiktokTitle: patch.tiktokTitle ?? tiktokMeta?.title,
      tiktokAuthor: patch.tiktokAuthor ?? tiktokMeta?.author,
      photoDataUrl: patch.photoDataUrl ?? null,
      keyword: patch.keyword,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 30);
      saveHistory(next);
      return next;
    });
  };

  const handleShowTikTokLink = async () => {
    const check = validateTikTokUrl(linkInput);
    if (!check.valid) {
      onNotify('Masukkan link TikTok yang valid (https://www.tiktok.com/...).');
      return;
    }

    setLinkLoading(true);
    setEmbedUrl(check.videoId ? `https://www.tiktok.com/embed/v2/${check.videoId}` : null);

    let title = 'Video Kata-Kata TikTok';
    let author = '@tiktok';
    try {
      const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(check.normalized)}`);
      if (res.ok) {
        const data = (await res.json()) as { title?: string; author_name?: string };
        if (data.title) title = data.title;
        if (data.author_name) author = data.author_name;
      }
    } catch {
      // Fallback safely when browser CORS blocks oEmbed
    }

    setTiktokMeta({ title, author, url: check.normalized });
    if (title && title !== 'Video Kata-Kata TikTok') {
      setLayerText(title.slice(0, 140));
    }
    if (author && author !== '@tiktok') {
      setLayerAuthor(author);
    }
    pushHistory({
      text: title,
      author,
      tiktokUrl: check.normalized,
      tiktokTitle: title,
      tiktokAuthor: author,
    });
    setLinkLoading(false);
    onNotify(check.videoId ? 'Preview TikTok ditampilkan.' : 'Info link TikTok disimpan.');
  };

  const handleUploadPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 1200, quality: 0.86 });
      setPhotoDataUrl(compressed);
      if (videoObjUrl) {
        URL.revokeObjectURL(videoObjUrl);
        setVideoObjUrl(null);
        setVideoFile(null);
      }
      pushHistory({ photoDataUrl: compressed.length < 300_000 ? compressed : null });
      onNotify('Foto kata-kata dimuat (gambar asli tetap aman).');
    } catch {
      onNotify('Gagal memuat foto.');
    }
    e.target.value = '';
  };

  const handleUploadVideo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024 * 1024) {
      onNotify('Ukuran video MP4 maksimal 200 MB.');
      e.target.value = '';
      return;
    }
    if (videoObjUrl) URL.revokeObjectURL(videoObjUrl);
    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoObjUrl(url);
    setPhotoDataUrl(null);
    onNotify(`Video "${file.name}" siap diedit dengan layer teks.`);
    e.target.value = '';
  };

  const handleRunOCR = async () => {
    if (!photoDataUrl) {
      onNotify('Upload foto/screenshot kata-kata dulu sebelum OCR.');
      return;
    }
    setOcrLoading(true);
    setOcrProgress(0);
    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng', 1, {
        logger: (m: { status: string; progress: number }) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(Math.round((m.progress || 0) * 100));
          }
        },
      });
      const ret = await worker.recognize(photoDataUrl);
      await worker.terminate();
      const extracted = ret.data.text.trim().replace(/\s+/g, ' ');
      if (extracted) {
        setLayerText(extracted);
        pushHistory({ text: extracted, photoDataUrl: null });
        onNotify('Teks berhasil diambil! Edit sesukamu sebagai layer baru.');
      } else {
        onNotify('Tidak ada teks terbaca di foto ini. Silakan ketik manual.');
      }
    } catch {
      onNotify('OCR butuh koneksi internet pertama kali untuk memuat kamus.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleDownloadPhoto = async () => {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, W, H);

    if (photoDataUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const s = Math.max(W / img.width, H / img.height);
          ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = photoDataUrl;
      });
    }

    if (coverEnabled) {
      const cx = (coverX / 100) * W;
      const cy = (coverY / 100) * H;
      const cw = (coverW / 100) * W;
      const ch = (coverH / 100) * H;
      ctx.fillStyle = coverMode === 'blur' ? 'rgba(15, 23, 42, 0.85)' : coverColor;
      ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
    }

    // Draw new text layer (non-destructive)
    const fontPx = Math.round(layerSize * 2.2);
    ctx.fillStyle = layerColor;
    ctx.font = `800 ${fontPx}px ${activeFontCss}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 14;

    const maxW = W * 0.84;
    const words = layerText.split(/\s+/);
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);

    const tx = (layerX / 100) * W;
    const ty = (layerY / 100) * H - ((lines.length - 1) * fontPx * 1.25) / 2;
    lines.forEach((ln, idx) => ctx.fillText(ln, tx, ty + idx * fontPx * 1.25));

    if (layerAuthor.trim()) {
      ctx.font = `700 ${Math.round(fontPx * 0.6)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`— ${layerAuthor.trim()}`, tx, ty + lines.length * fontPx * 1.25 + 16);
    }

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png', 1);
    a.download = `cetakkilat-quote-tiktok-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Foto hasil edit berhasil diunduh (file asli tetap utuh).');
  };

  const handleSendToVideo = () => {
    onSendToVideoTemplate({
      id: `ho-${Date.now()}`,
      videoFile,
      photoDataUrl,
      overlayText: layerText,
      overlayAuthor: layerAuthor,
      coverBox: coverEnabled
        ? {
            enabled: true,
            mode: coverMode,
            color: coverColor,
            x: coverX,
            y: coverY,
            w: coverW,
            h: coverH,
          }
        : undefined,
    });
  };

  return (
    <div className="space-y-4">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleUploadPhoto(e)}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/*"
        onChange={handleUploadVideo}
        className="hidden"
      />

      {/* 1. 10 Quick Keyword Buttons */}
      <section className="space-y-2">
        <p className="text-xs font-extrabold text-[#FACC15]">
          Cari Kata-Kata di TikTok (10 Kata Kunci)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {TIKTOK_KEYWORDS.map((kw) => (
            <a
              key={kw}
              href={`https://www.tiktok.com/search?q=${encodeURIComponent(`${kw} quotes kata kata`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => pushHistory({ text: kw, keyword: kw })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-[11px] font-bold text-[#67E8F9] hover:border-[#FACC15] hover:text-[#FACC15]"
            >
              {kw}
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>
          ))}
        </div>
      </section>

      {/* 2. Link Input + Tampilkan */}
      <section className="space-y-2">
        <p className="text-xs font-bold text-slate-200">Tempel Link TikTok</p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder="Tempel Link TikTok https://..."
              className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#FACC15]"
            />
          </div>
          <button
            type="button"
            disabled={linkLoading}
            onClick={() => void handleShowTikTokLink()}
            className="ck-yellow-cta shrink-0 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60"
          >
            {linkLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Tampilkan'}
          </button>
        </div>

        {(embedUrl || tiktokMeta) && (
          <div className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
            {tiktokMeta && (
              <div className="flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-white truncate">{tiktokMeta.title}</p>
                  <p className="text-[11px] text-[#22D3EE]">{tiktokMeta.author}</p>
                </div>
                <a
                  href={tiktokMeta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-[10px] font-bold text-[#FACC15] hover:underline"
                >
                  Buka TikTok
                </a>
              </div>
            )}
            {embedUrl && (
              <iframe
                title="Preview TikTok"
                src={embedUrl}
                sandbox="allow-scripts allow-same-origin allow-presentation"
                className="h-72 w-full rounded-lg border-0 bg-black"
                allowFullScreen
              />
            )}
          </div>
        )}
      </section>

      {/* 3 & 4. Upload Photo / Upload MP4 / OCR Buttons */}
      <section className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="ck-card flex flex-col items-center gap-1 rounded-xl p-2.5 text-center hover:border-[#FACC15] cursor-pointer"
        >
          <ImagePlus className="h-5 w-5 text-[#FACC15]" />
          <span className="text-[10px] font-extrabold text-white leading-tight">
            Tambah Foto Kata-Kata
          </span>
        </button>

        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className="ck-card flex flex-col items-center gap-1 rounded-xl p-2.5 text-center hover:border-[#22D3EE] cursor-pointer"
        >
          <Video className="h-5 w-5 text-[#22D3EE]" />
          <span className="text-[10px] font-extrabold text-white leading-tight">
            Input Video MP4
          </span>
        </button>

        <button
          type="button"
          disabled={ocrLoading || !photoDataUrl}
          onClick={() => void handleRunOCR()}
          className="ck-card flex flex-col items-center gap-1 rounded-xl p-2.5 text-center hover:border-emerald-400 disabled:opacity-50 cursor-pointer"
        >
          {ocrLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
          ) : (
            <ScanText className="h-5 w-5 text-emerald-400" />
          )}
          <span className="text-[10px] font-extrabold text-white leading-tight">
            {ocrLoading ? `OCR ${ocrProgress}%` : 'Ambil Teks (OCR)'}
          </span>
        </button>
      </section>

      {/* Live Edit Area (Photo or MP4 + Cover Box + Non-Destructive Text Layer) */}
      <section className="relative mx-auto aspect-[4/5] w-full max-w-[290px] overflow-hidden rounded-2xl border border-[#23304D] bg-[#0B1120] shadow-xl">
        {videoObjUrl ? (
          <video
            src={videoObjUrl}
            controls
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : photoDataUrl ? (
          <img
            src={photoDataUrl}
            alt="Foto kata-kata"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center text-slate-400 bg-[radial-gradient(circle_at_50%_20%,#1E293B_0%,#0B1120_75%)]">
            <ImagePlus className="h-8 w-8 text-[#FACC15]/70 mb-2" />
            <p className="text-xs font-bold text-slate-200">Area Edit Foto / Video MP4</p>
            <p className="text-[10px] text-slate-400 mt-1">
              Upload foto screenshot atau MP4 dari folder. File asli tidak akan rusak.
            </p>
          </div>
        )}

        {/* Cover Box (Tutup Teks Lama) */}
        {coverEnabled && (
          <div
            style={{
              left: `${coverX}%`,
              top: `${coverY}%`,
              width: `${coverW}%`,
              height: `${coverH}%`,
              transform: 'translate(-50%, -50%)',
              backgroundColor: coverMode === 'blur' ? 'rgba(15, 23, 42, 0.72)' : coverColor,
              backdropFilter: coverMode === 'blur' ? 'blur(12px)' : undefined,
            }}
            className="pointer-events-none absolute rounded-lg"
          />
        )}

        {/* New Non-Destructive Editable Text Layer */}
        <div
          style={{
            left: `${layerX}%`,
            top: `${layerY}%`,
            transform: 'translate(-50%, -50%)',
            fontFamily: activeFontCss,
            fontSize: `${layerSize}px`,
            color: layerColor,
            textShadow: '0 2px 10px rgba(0,0,0,0.9)',
          }}
          className="pointer-events-none absolute w-[86%] text-center font-extrabold leading-tight break-words"
        >
          <p>{layerText}</p>
          {layerAuthor.trim() && (
            <p className="mt-1 text-[0.58em] font-bold text-white">— {layerAuthor.trim()}</p>
          )}
        </div>
      </section>

      {/* Edit Layer Teks Controls */}
      <section className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2.5 text-xs">
        <p className="font-extrabold text-[#FACC15]">Edit Layer Teks Baru</p>
        <textarea
          rows={2}
          value={layerText}
          onChange={(e) => setLayerText(e.target.value)}
          placeholder="Isi kata-kata..."
          className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-xs text-white"
        />
        <input
          type="text"
          value={layerAuthor}
          onChange={(e) => setLayerAuthor(e.target.value)}
          placeholder="Nama penulis (opsional)..."
          className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-xs text-white"
        />
        <div className="flex flex-wrap items-center gap-2">
          {FONT_OPTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLayerFont(f.id)}
              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                layerFont === f.id
                  ? 'bg-[#FACC15] text-[#080D18]'
                  : 'border border-[#23304D] bg-[#131B2E] text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1.5">
            {['#FDE047', '#FFFFFF', '#22D3EE', '#FB7185', '#080D18'].map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setLayerColor(hex)}
                style={{ backgroundColor: hex }}
                className={`h-5 w-5 rounded-full border-2 cursor-pointer ${
                  layerColor === hex ? 'border-[#FACC15] scale-110' : 'border-slate-600'
                }`}
              />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400">
          <label>
            Ukuran ({layerSize})
            <input
              type="range"
              min={12}
              max={40}
              value={layerSize}
              onChange={(e) => setLayerSize(Number(e.target.value))}
              className="w-full accent-[#FACC15]"
            />
          </label>
          <label>
            Posisi X ({layerX}%)
            <input
              type="range"
              min={10}
              max={90}
              value={layerX}
              onChange={(e) => setLayerX(Number(e.target.value))}
              className="w-full accent-[#22D3EE]"
            />
          </label>
          <label>
            Posisi Y ({layerY}%)
            <input
              type="range"
              min={10}
              max={90}
              value={layerY}
              onChange={(e) => setLayerY(Number(e.target.value))}
              className="w-full accent-[#22D3EE]"
            />
          </label>
        </div>
      </section>

      {/* 6. Tutup Teks Lama (Blur / Kotak Warna) */}
      <section className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-white">
            <EyeOff className="h-4 w-4 text-[#22D3EE]" />
            Tutup Teks Lama
          </span>
          <button
            type="button"
            onClick={() => setCoverEnabled((v) => !v)}
            className={`rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer ${
              coverEnabled ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {coverEnabled ? 'Aktif' : 'Mati'}
          </button>
        </div>

        {coverEnabled && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCoverMode('blur')}
                className={`rounded-lg px-3 py-1 text-[10px] font-bold cursor-pointer ${
                  coverMode === 'blur' ? 'bg-[#22D3EE] text-[#042433]' : 'bg-[#131B2E] text-slate-300'
                }`}
              >
                Blur Halus
              </button>
              <button
                type="button"
                onClick={() => setCoverMode('solid')}
                className={`rounded-lg px-3 py-1 text-[10px] font-bold cursor-pointer ${
                  coverMode === 'solid' ? 'bg-[#22D3EE] text-[#042433]' : 'bg-[#131B2E] text-slate-300'
                }`}
              >
                Kotak Warna
              </button>
              {coverMode === 'solid' && (
                <input
                  type="color"
                  value={coverColor}
                  onChange={(e) => setCoverColor(e.target.value)}
                  className="ml-auto h-6 w-8 rounded border border-slate-600 bg-transparent cursor-pointer"
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
              <label>
                Posisi X ({coverX}%)
                <input type="range" min={10} max={90} value={coverX} onChange={(e) => setCoverX(Number(e.target.value))} className="w-full accent-[#FACC15]" />
              </label>
              <label>
                Posisi Y ({coverY}%)
                <input type="range" min={10} max={90} value={coverY} onChange={(e) => setCoverY(Number(e.target.value))} className="w-full accent-[#FACC15]" />
              </label>
              <label>
                Lebar ({coverW}%)
                <input type="range" min={20} max={100} value={coverW} onChange={(e) => setCoverW(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
              </label>
              <label>
                Tinggi ({coverH}%)
                <input type="range" min={10} max={80} value={coverH} onChange={(e) => setCoverH(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
              </label>
            </div>
          </div>
        )}
      </section>

      {/* 8. Download Foto & Kirim ke Video Template */}
      <section className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => void handleDownloadPhoto()}
          className="ck-cyan-cta inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Download Foto
        </button>
        <button
          type="button"
          onClick={handleSendToVideo}
          className="ck-yellow-cta inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
        >
          <Film className="h-4 w-4" />
          Kirim ke Video Template
        </button>
      </section>

      {/* 9. Riwayat Kata-Kata */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
            <History className="h-3.5 w-3.5 text-[#FACC15]" />
            Riwayat Kata-Kata ({history.length})
          </span>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setHistory([]);
                saveHistory([]);
              }}
              className="text-[10px] font-bold text-rose-400 cursor-pointer"
            >
              Bersihkan
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-[11px] text-slate-400">
            Kata-kata, foto, dan link TikTok yang pernah diambil akan tersimpan otomatis di sini.
          </p>
        ) : (
          <div className="max-h-36 overflow-y-auto thin-scroll space-y-1.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (item.text) setLayerText(item.text);
                    if (item.author) setLayerAuthor(item.author);
                    if (item.photoDataUrl) setPhotoDataUrl(item.photoDataUrl);
                    if (item.tiktokUrl) setLinkInput(item.tiktokUrl);
                    onNotify('Riwayat dimuat ke area edit.');
                  }}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <p className="truncate text-[11px] font-bold text-white">{item.text}</p>
                  <p className="truncate text-[10px] text-slate-400">
                    {item.tiktokAuthor || item.author || item.keyword || 'Tersimpan'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = history.filter((x) => x.id !== item.id);
                    setHistory(next);
                    saveHistory(next);
                  }}
                  aria-label="Hapus riwayat"
                  className="rounded p-1 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
