import { useEffect, useState } from 'react';
import {
  Cpu,
  Download,
  Play,
  Plus,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface PlacedPart {
  id: string;
  name: string;
  x: number;
  y: number;
  wire: 'merah' | 'hitam' | 'kuning';
}

const LAB_KEY = 'cetakkilat_mekatronika_lab_v1';

const PARTS_CATALOG = [
  'Baterai 12V',
  'Tombol',
  'Sensor Jarak',
  'PLC / Arduino',
  'Relay',
  'Motor DC',
  'Servo',
  'Conveyor',
  'Lengan Robot',
  'LED',
  'Buzzer',
  'LCD',
];

const PRESETS: Record<string, string[]> = {
  'Conveyor Sortir': ['Baterai 12V', 'Sensor Jarak', 'PLC / Arduino', 'Conveyor', 'LED'],
  'Pintu Otomatis': ['Baterai 12V', 'Sensor Jarak', 'PLC / Arduino', 'Servo'],
  'Lengan Robot': ['Baterai 12V', 'Tombol', 'PLC / Arduino', 'Lengan Robot', 'Buzzer'],
  'Palang Parkir': ['Baterai 12V', 'Sensor Jarak', 'Servo', 'LED', 'Buzzer'],
};

const WIRE_HEX = { merah: '#EF4444', hitam: '#64748B', kuning: '#FACC15' };

export function MekatronikaLabModal({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [parts, setParts] = useState<PlacedPart[]>(() => {
    try {
      const r = localStorage.getItem(LAB_KEY);
      return r
        ? JSON.parse(r)
        : [
            { id: 'p1', name: 'Baterai 12V', x: 60, y: 120, wire: 'merah' },
            { id: 'p2', name: 'Sensor Jarak', x: 200, y: 120, wire: 'kuning' },
            { id: 'p3', name: 'Conveyor', x: 350, y: 120, wire: 'hitam' },
          ];
    } catch {
      return [];
    }
  });
  const [wireColor, setWireColor] = useState<'merah' | 'hitam' | 'kuning'>('merah');
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [speed, setSpeed] = useState(65);
  const [sensorDist, setSensorDist] = useState(15);

  useEffect(() => {
    try {
      localStorage.setItem(LAB_KEY, JSON.stringify(parts));
    } catch {
      // ignore
    }
  }, [parts]);

  useEffect(() => {
    if (!running || !soundOn) return;
    const id = window.setInterval(() => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = 180 + speed * 2;
        g.gain.setValueAtTime(0.03, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.09);
      } catch {
        // ignore
      }
    }, 650);
    return () => window.clearInterval(id);
  }, [running, soundOn, speed]);

  if (!open) return null;

  const hasPower = parts.some((p) => p.name.includes('Baterai'));

  const addPart = (name: string) => {
    const idx = parts.length;
    setParts((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}-${idx}`,
        name,
        x: 40 + ((idx * 95) % 340),
        y: 60 + Math.floor(idx / 4) * 70,
        wire: wireColor,
      },
    ]);
  };

  const loadPreset = (label: string) => {
    const list = PRESETS[label] || [];
    setParts(
      list.map((name, i) => ({
        id: `pr-${i}-${Date.now()}`,
        name,
        x: 36 + i * 84,
        y: 110,
        wire: i % 2 === 0 ? 'merah' : 'kuning',
      }))
    );
    onNotify(`Mesin contoh "${label}" dimuat!`);
  };

  const handleExportPoster = () => {
    const c = document.createElement('canvas');
    c.width = 720; c.height = 480;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#080D18'; ctx.fillRect(0, 0, 720, 480);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 28px sans-serif';
    ctx.fillText('⚡ CetakKilat — Lab Mekatronika', 32, 52);
    ctx.fillStyle = '#22D3EE'; ctx.font = '16px sans-serif';
    ctx.fillText(`Kecepatan: ${speed}% · Sensor: ${sensorDist} cm · Komponen: ${parts.length}`, 32, 82);
    parts.forEach((p, i) => {
      const px = 40 + (i % 4) * 165;
      const py = 130 + Math.floor(i / 4) * 90;
      ctx.fillStyle = '#131B2E'; ctx.strokeStyle = WIRE_HEX[p.wire]; ctx.lineWidth = 3;
      ctx.fillRect(px, py, 145, 58); ctx.strokeRect(px, py, 145, 58);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 14px sans-serif';
      ctx.fillText(p.name, px + 10, py + 34);
    });
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'rakitan-mekatronika-cetakkilat.png';
    a.click();
    onNotify('Poster rakitan Mekatronika berhasil diunduh!');
  };

  return (
    <div className="fixed inset-0 z-[94] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-cyan-500/40 bg-[#0D1526] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23304D] px-4 py-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-cyan-300 flex items-center gap-2">
              <Cpu className="h-4 w-4" /> Simulator Engineer Mekatronika
            </h2>
            <p className="text-[11px] text-slate-400">Rakit mesin, sambung kabel warna, jalankan &amp; download poster!</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-[#23304D] bg-[#131B2E] p-1.5 text-slate-300 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {/* Presets */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {Object.keys(PRESETS).map((k) => (
              <button key={k} type="button" onClick={() => loadPreset(k)} className="shrink-0 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-bold text-cyan-200 cursor-pointer">
                {k}
              </button>
            ))}
          </div>

          {/* Workbench */}
          <div className="relative min-h-[190px] rounded-2xl border border-[#23304D] bg-[#080D18] p-3 overflow-hidden">
            {!hasPower && (
              <p className="mb-2 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-300">
                ⚠️ Peringatan: Belum ada Baterai 12V di meja kerja!
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {parts.map((p, i) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 bg-[#131B2E] ${running && hasPower ? 'shadow-[0_0_16px_rgba(34,211,238,0.4)]' : ''}`}
                  style={{ borderColor: WIRE_HEX[p.wire] }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: running && hasPower ? '#22C55E' : WIRE_HEX[p.wire] }} />
                  <span className="font-bold text-white">{i + 1}. {p.name}</span>
                  <button type="button" onClick={() => setParts(parts.filter((x) => x.id !== p.id))} className="text-slate-400 hover:text-rose-400 cursor-pointer">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            {running && hasPower && (
              <p className="mt-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-3 py-1.5 text-[11px] font-extrabold text-emerald-300">
                ✅ Simulasi Jalan: Conveyor {speed}% · Sensor deteksi {sensorDist} cm · Status: {sensorDist < 20 ? 'BARANG TERDETEKSI' : 'STANDBY'}
              </p>
            )}
          </div>

          {/* Wire color + Catalog */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold">Warna Kabel:</span>
            {(['merah', 'hitam', 'kuning'] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWireColor(w)}
                className={`rounded-full px-3 py-1 text-[10px] font-extrabold capitalize border cursor-pointer ${wireColor === w ? 'border-white' : 'border-transparent'}`}
                style={{ background: WIRE_HEX[w], color: w === 'kuning' ? '#080D18' : '#FFFFFF' }}
              >
                {w}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PARTS_CATALOG.map((name) => (
              <button key={name} type="button" onClick={() => addPart(name)} className="inline-flex items-center gap-1 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-cyan-400 cursor-pointer">
                <Plus className="h-3 w-3 text-cyan-300" /> {name}
              </button>
            ))}
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#23304D] bg-[#0B1120] p-3">
            <label className="space-y-1">
              <span className="text-[10px] text-slate-300 font-bold">Kecepatan Motor: {speed}%</span>
              <input type="range" min={10} max={100} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-300 font-bold">Jarak Sensor: {sensorDist} cm</span>
              <input type="range" min={5} max={60} value={sensorDist} onChange={(e) => setSensorDist(Number(e.target.value))} className="w-full accent-[#FACC15]" />
            </label>
          </div>

          {/* Controls */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!hasPower) onNotify('Tambahkan Baterai 12V terlebih dahulu!');
                setRunning((v) => !v);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-extrabold cursor-pointer ${running ? 'bg-rose-500 text-white' : 'bg-[#22C55E] text-[#04140A]'}`}
            >
              {running ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Stop Simulasi' : 'Jalankan Simulasi'}
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 text-slate-200 cursor-pointer"
              title="Suara Mesin"
            >
              {soundOn ? <Volume2 className="h-4 w-4 text-[#FACC15]" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button type="button" onClick={handleExportPoster} className="ck-yellow-cta inline-flex items-center gap-1.5 rounded-xl px-4 font-extrabold cursor-pointer">
              <Download className="h-4 w-4" /> Poster
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MekatronikaLabModal;
