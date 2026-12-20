import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bluetooth,
  Download,
  Eraser,
  Palette,
  Printer,
  QrCode,
  RotateCcw,
  Shield,
  Smartphone,
  X,
} from 'lucide-react';
import { AppPrefs } from '../utils/tierSystem';

const COLORING_CATS = ['Bunga', 'Mobil', 'Anime', 'Islami', 'Hewan', 'Pesawat'];
const PALETTE = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#06B6D4', '#3B82F6', '#A855F7', '#EC4899', '#F5D0B5', '#1E293B'];

function drawLineArt(ctx: CanvasRenderingContext2D, cat: string, w: number, h: number) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = w / 2;
  const cy = h / 2;
  ctx.beginPath();
  if (cat === 'Mobil') {
    ctx.roundRect(cx - 120, cy - 10, 240, 75, 16);
    ctx.moveTo(cx - 75, cy - 10);
    ctx.lineTo(cx - 45, cy - 65);
    ctx.lineTo(cx + 50, cy - 65);
    ctx.lineTo(cx + 85, cy - 10);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - 70, cy + 68, 28, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 70, cy + 68, 28, 0, Math.PI * 2); ctx.stroke();
  } else if (cat === 'Islami') {
    // Mosque dome & crescent
    ctx.arc(cx, cy, 85, Math.PI, 0);
    ctx.lineTo(cx + 85, cy + 85);
    ctx.lineTo(cx - 85, cy + 85);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.roundRect(cx - 28, cy + 25, 56, 60, [28, 28, 0, 0]); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 105, 18, 0.3, Math.PI * 1.7); ctx.stroke();
  } else if (cat === 'Pesawat') {
    ctx.moveTo(cx - 120, cy);
    ctx.lineTo(cx + 100, cy - 25);
    ctx.lineTo(cx + 125, cy);
    ctx.lineTo(cx + 95, cy + 22);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 20, cy - 5); ctx.lineTo(cx - 55, cy - 85); ctx.lineTo(cx + 15, cy - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 20, cy + 12); ctx.lineTo(cx - 55, cy + 85); ctx.lineTo(cx + 15, cy + 12); ctx.stroke();
  } else {
    // Flower / Mandala / Cute outline
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 42, 26, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function SuperToolsModal({
  open,
  initialTab = 'warnai',
  prefs,
  onChangePrefs,
  onClose,
  onNotify,
}: {
  open: boolean;
  initialTab?: 'warnai' | 'qr' | 'stiker' | 'lockscreen' | 'bluetooth';
  prefs: AppPrefs;
  onChangePrefs: (next: AppPrefs) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);

  // Gambar Warnai state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [artCat, setArtCat] = useState('Bunga');
  const [brushColor, setBrushColor] = useState('#EF4444');
  const [brushSize, setBrushSize] = useState(14);
  const [isErasing, setIsErasing] = useState(false);
  const drawingRef = useRef(false);

  // QR Maker state
  const [qrMode, setQrMode] = useState<'wa' | 'link' | 'wifi'>('wa');
  const [qrValue, setQrValue] = useState('https://wa.me/6285177919427');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Meme / Stiker WA state
  const [memeTop, setMemeTop] = useState('KETIKA DESAIN');
  const [memeBot, setMemeBot] = useState('SELESAI KILAT!');

  // Bluetooth status
  const [btStatus, setBtStatus] = useState(
    prefs.bluetoothPrinterName ? `Tersambung: ${prefs.bluetoothPrinterName}` : 'Belum tersambung'
  );
  const [printPaper, setPrintPaper] = useState<'58mm' | '80mm' | 'A4' | 'A5'>('58mm');

  useEffect(() => {
    if (!open || tab !== 'warnai') return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) drawLineArt(ctx, artCat, c.width, c.height);
  }, [open, tab, artCat]);

  useEffect(() => {
    if (!open || tab !== 'qr') return;
    void QRCode.toDataURL(qrValue || 'https://cetakkilat.netlify.app', { width: 260, margin: 2 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [open, tab, qrValue]);

  if (!open) return null;

  const paintAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c || !drawingRef.current) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = isErasing ? '#FFFFFF' : brushColor;
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleDownloadColoring = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `warnai-${artCat.toLowerCase()}-cetakkilat.png`;
    a.click();
    onNotify('Hasil mewarnai berhasil diunduh (PNG)!');
  };

  const handleScanBluetooth = async () => {
    const nav = navigator as Navigator & {
      bluetooth?: { requestDevice: (opts: unknown) => Promise<{ name?: string }> };
    };
    if (!nav.bluetooth) {
      setBtStatus('Browser web ini belum mendukung Bluetooth Print langsung. Instal APK Capacitor untuk print thermal asli.');
      onNotify('Web Bluetooth tidak tersedia di perangkat ini.');
      return;
    }
    try {
      const dev = await nav.bluetooth.requestDevice({ acceptAllDevices: true });
      const name = dev?.name || 'Printer Bluetooth';
      setBtStatus(`Tersambung: ${name}`);
      onChangePrefs({ ...prefs, bluetoothPrinterName: name });
      onNotify(`Terhubung ke ${name}!`);
    } catch {
      setBtStatus('Pencarian dibatalkan / izin Bluetooth ditolak.');
    }
  };

  const applyLockPreset = (mode: 'jam' | 'jam_lagu' | 'jam_azan' | 'off') => {
    const next = {
      jam: mode !== 'off',
      alarm: mode !== 'off',
      azan: mode === 'jam_azan',
      ngaji: false,
      lagu: mode === 'jam_lagu',
      dimAlwaysOn: prefs.lockscreen.dimAlwaysOn,
    };
    onChangePrefs({ ...prefs, lockscreen: next });
    onNotify('Preset Lockscreen disimpan!');
  };

  return (
    <div className="fixed inset-0 z-[94] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#23304D] bg-[#0D1526] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23304D] px-4 py-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-white">Studio Warnai, QR, Lockscreen &amp; Print</h2>
            <p className="text-[11px] text-slate-400">Semua berjalan offline &amp; tersimpan otomatis</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-[#23304D] bg-[#131B2E] p-1.5 text-slate-300 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 border-b border-[#23304D] bg-[#080D18] p-2 text-[11px]">
          {[
            { id: 'warnai', label: 'Warnai' },
            { id: 'qr', label: 'QR Maker' },
            { id: 'stiker', label: 'Stiker/Meme' },
            { id: 'lockscreen', label: 'Lockscreen' },
            { id: 'bluetooth', label: 'Print BT' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl py-2 font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-[#FACC15] text-[#080D18]' : 'text-slate-300 hover:bg-[#131B2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {tab === 'warnai' && (
            <div className="space-y-3">
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {COLORING_CATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setArtCat(c)}
                    className={`shrink-0 rounded-full px-3 py-1 font-extrabold cursor-pointer ${
                      artCat === c ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <canvas
                ref={canvasRef}
                width={480}
                height={320}
                onPointerDown={(e) => {
                  drawingRef.current = true;
                  paintAt(e);
                }}
                onPointerMove={paintAt}
                onPointerUp={() => (drawingRef.current = false)}
                onPointerLeave={() => (drawingRef.current = false)}
                className="w-full rounded-2xl border-2 border-[#23304D] bg-white touch-none cursor-crosshair"
              />
              <div className="flex flex-wrap items-center gap-2">
                {PALETTE.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      setIsErasing(false);
                      setBrushColor(col);
                    }}
                    className={`h-7 w-7 rounded-full border-2 cursor-pointer ${!isErasing && brushColor === col ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ background: col }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setIsErasing((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold cursor-pointer ${isErasing ? 'bg-[#22D3EE] text-[#042433]' : 'bg-[#131B2E] text-white'}`}
                >
                  <Eraser className="h-3.5 w-3.5" /> Hapus
                </button>
                <input type="range" min={6} max={32} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-24 accent-[#FACC15]" />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const ctx = canvasRef.current?.getContext('2d');
                    if (ctx && canvasRef.current) drawLineArt(ctx, artCat, canvasRef.current.width, canvasRef.current.height);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 font-bold text-white cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> Ulang
                </button>
                <button type="button" onClick={handleDownloadColoring} className="ck-yellow-cta flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 font-extrabold cursor-pointer">
                  <Download className="h-4 w-4" /> Download PNG / Cetak A4
                </button>
              </div>
            </div>
          )}

          {tab === 'qr' && (
            <div className="space-y-3 text-center">
              <div className="flex justify-center gap-2">
                {[
                  { id: 'wa', label: 'QR WA', val: 'https://wa.me/6285177919427' },
                  { id: 'link', label: 'QR Web', val: 'https://cetakkilat.netlify.app' },
                  { id: 'wifi', label: 'QR WiFi', val: 'WIFI:T:WPA;S:CetakKilat;P:12345678;;' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setQrMode(m.id as typeof qrMode);
                      setQrValue(m.val);
                    }}
                    className={`rounded-full px-3 py-1.5 font-extrabold cursor-pointer ${qrMode === m.id ? 'bg-[#FACC15] text-[#080D18]' : 'bg-[#0B1120] text-slate-300 border border-[#23304D]'}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <input value={qrValue} onChange={(e) => setQrValue(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white text-center" />
              {qrDataUrl ? (
                <div className="mx-auto w-fit rounded-2xl bg-white p-3">
                  <img src={qrDataUrl} alt="QR Code" className="h-48 w-48" />
                </div>
              ) : (
                <QrCode className="mx-auto h-16 w-16 text-slate-500" />
              )}
              {qrDataUrl && (
                <a href={qrDataUrl} download="qr-cetakkilat.png" className="ck-yellow-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-extrabold">
                  <Download className="h-4 w-4" /> Download QR PNG
                </a>
              )}
            </div>
          )}

          {tab === 'stiker' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input value={memeTop} onChange={(e) => setMemeTop(e.target.value)} placeholder="Teks atas..." className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
                <input value={memeBot} onChange={(e) => setMemeBot(e.target.value)} placeholder="Teks bawah..." className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              </div>
              <div className="mx-auto flex h-56 w-56 flex-col items-center justify-between rounded-3xl border-4 border-white bg-gradient-to-br from-[#FACC15] via-[#22C55E] to-[#080D18] p-4 text-center shadow-xl">
                <p className="font-display text-lg font-extrabold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{memeTop}</p>
                <Palette className="h-10 w-10 text-white/90" />
                <p className="font-display text-lg font-extrabold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{memeBot}</p>
              </div>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const c = document.createElement('canvas');
                    c.width = 512; c.height = 512;
                    const ctx = c.getContext('2d');
                    if (!ctx) return;
                    const g = ctx.createLinearGradient(0, 0, 512, 512);
                    g.addColorStop(0, '#FACC15'); g.addColorStop(0.5, '#22C55E'); g.addColorStop(1, '#080D18');
                    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
                    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#000000'; ctx.lineWidth = 8;
                    ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
                    ctx.strokeText(memeTop, 256, 80); ctx.fillText(memeTop, 256, 80);
                    ctx.strokeText(memeBot, 256, 450); ctx.fillText(memeBot, 256, 450);
                    const a = document.createElement('a');
                    a.href = c.toDataURL('image/png');
                    a.download = 'stiker-wa-cetakkilat.png';
                    a.click();
                    onNotify('Stiker WA / Meme berhasil diunduh!');
                  }}
                  className="ck-yellow-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-extrabold cursor-pointer"
                >
                  <Download className="h-4 w-4" /> Download Stiker 512px
                </button>
              </div>
            </div>
          )}

          {tab === 'lockscreen' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
                <Smartphone className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Di browser web, ini adalah <strong>Pratinjau Lockscreen</strong>. Agar musik, alarm, azan, dan lockscreen berjalan saat layar mati/pindah aplikasi, instal <strong>APK Android Capacitor CetakKilat</strong>.
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                <button type="button" onClick={() => applyLockPreset('jam')} className="rounded-lg border border-[#23304D] bg-[#0B1120] py-2 font-bold text-white cursor-pointer">Jam Saja</button>
                <button type="button" onClick={() => applyLockPreset('jam_lagu')} className="rounded-lg border border-[#23304D] bg-[#0B1120] py-2 font-bold text-white cursor-pointer">Jam+Lagu</button>
                <button type="button" onClick={() => applyLockPreset('jam_azan')} className="rounded-lg border border-[#23304D] bg-[#0B1120] py-2 font-bold text-white cursor-pointer">Jam+Azan</button>
                <button type="button" onClick={() => applyLockPreset('off')} className="rounded-lg border border-rose-500/40 bg-rose-500/10 py-2 font-bold text-rose-300 cursor-pointer">Mati Total</button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {([
                  ['jam', 'Jam Besar & Cuaca'],
                  ['alarm', 'Alarm Full Screen (P1)'],
                  ['azan', 'Azan Sholat (P2)'],
                  ['ngaji', 'Ngaji Murottal'],
                  ['lagu', 'Lagu & Lirik'],
                  ['dimAlwaysOn', 'Layar Redup Hemat'],
                ] as const).map(([k, label]) => (
                  <label key={k} className="ck-card flex items-center justify-between rounded-xl px-3 py-2 cursor-pointer">
                    <span className="text-[11px] font-bold">{label}</span>
                    <input
                      type="checkbox"
                      checked={prefs.lockscreen[k]}
                      onChange={(e) =>
                        onChangePrefs({
                          ...prefs,
                          lockscreen: { ...prefs.lockscreen, [k]: e.target.checked },
                        })
                      }
                      className="h-4 w-4 accent-[#FACC15]"
                    />
                  </label>
                ))}
              </div>

              {/* Live Lockscreen Preview (anti-tumpuk priority!) */}
              <div className="mx-auto flex h-44 w-full max-w-xs flex-col items-center justify-center rounded-3xl border-2 border-white/15 bg-black p-4 text-center">
                {prefs.lockscreen.jam ? (
                  <>
                    <p className="font-mono text-3xl font-extrabold text-white">
                      {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-[10px] text-slate-400">Anti-Tumpuk Aktif · {prefs.lockscreen.alarm ? 'P1 Alarm' : ''} {prefs.lockscreen.azan ? 'P2 Azan' : ''}</p>
                    {prefs.lockscreen.lagu && (
                      <p className="mt-2 rounded-full bg-[#22C55E]/20 px-3 py-1 text-[10px] font-bold text-[#22C55E]">
                        ♪ Lagu &amp; Lirik Siap
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Shield className="h-4 w-4" /> Semua tampilan Lockscreen OFF
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'bluetooth' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-[#22D3EE] flex items-center gap-1.5">
                  <Bluetooth className="h-4 w-4" /> Status Printer: <span className="text-white">{btStatus}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['58mm', '80mm', 'A5', 'A4'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPrintPaper(sz)}
                      className={`rounded-lg px-3 py-1.5 font-extrabold cursor-pointer ${printPaper === sz ? 'bg-[#FACC15] text-[#080D18]' : 'bg-[#0B1120] text-slate-300 border border-[#23304D]'}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => void handleScanBluetooth()} className="ck-yellow-cta inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-extrabold cursor-pointer">
                    <Bluetooth className="h-4 w-4" /> Cari Printer BT
                  </button>
                  <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] py-2.5 font-extrabold text-[#042433] cursor-pointer">
                    <Printer className="h-4 w-4" /> Test Print ({printPaper})
                  </button>
                </div>
              </div>

              <label className="ck-card flex items-center justify-between rounded-2xl p-3 cursor-pointer">
                <div>
                  <p className="font-extrabold text-white">Simpan Otomatis ke Galeri (CetakKilat)</p>
                  <p className="text-[10px] text-slate-400">Otomatis simpan hasil fotocopy &amp; desain ke folder CetakKilat</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.autoSaveGallery}
                  onChange={(e) => onChangePrefs({ ...prefs, autoSaveGallery: e.target.checked })}
                  className="h-5 w-5 accent-[#FACC15]"
                />
              </label>

              <p className="rounded-xl bg-[#0B1120] p-2.5 text-[11px] text-slate-400">
                Catatan jujur: Print thermal Bluetooth ESC/POS penuh membutuhkan izin Bluetooth &amp; Lokasi di APK Android Capacitor CetakKilat. Di web, kamu bisa memakai Print Browser / Save PDF atau Web Bluetooth (Chrome Android).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SuperToolsModal;
