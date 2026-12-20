import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Play,
  Plus,
  RotateCcw,
  Send,
  Square,
  Star,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { ProfileModuleDef } from '../data/profileModules30';
import { LimitFeatureKey, TierState, getRemainingLimit } from '../utils/tierSystem';
import { formatRupiah } from '../utils/imageCompress';
import { calculatePrayerTimes } from '../utils/prayerTimes';
import { PrayerRegion } from '../types';

interface ModuleWorkspaceModalProps {
  mod: ProfileModuleDef | null;
  tierState: TierState;
  prayerRegion: PrayerRegion;
  animationsOff: boolean;
  onClose: () => void;
  onConsumeLimit: (key: LimitFeatureKey) => boolean;
  onOpenToko: () => void;
  onOpenSettings: () => void;
  onOpenPremium: (reason?: LimitFeatureKey) => void;
  onNotify: (msg: string) => void;
}

interface LedgerEntry {
  id: string;
  wallet: 'Usaha' | 'Pribadi';
  kind: 'Masuk' | 'Keluar';
  title: string;
  amount: number;
  date: string;
}

interface RecycleEntry {
  id: string;
  material: string;
  kg: number;
  total: number;
}

interface CommunityPost {
  id: string;
  author: string;
  text: string;
  likes: number;
}

const LEDGER_KEY = 'cetakkilat_ledger_v1';
const RECYCLE_KEY = 'cetakkilat_recycle_v1';
const COMMUNITY_KEY = 'cetakkilat_community_v1';

const BAD_WORDS = ['kasar', 'penipu', 'spam', 'judi', 'slot'];

const CHORD_LIBRARY: Record<string, string> = {
  C: 'C – E – G (Ceria, Pop)',
  G: 'G – B – D (Hangat, Akustik)',
  Am: 'A – C – E (Melankolis, Galau)',
  F: 'F – A – C (Emosional, Bridge)',
  Em: 'E – G – B (Dalam, Malam)',
  Dm: 'D – F – A (Dramatis)',
};

const RESISTOR_COLORS: { name: string; val: number; mult: number; hex: string }[] = [
  { name: 'Hitam', val: 0, mult: 1, hex: '#1e293b' },
  { name: 'Cokelat', val: 1, mult: 10, hex: '#78350f' },
  { name: 'Merah', val: 2, mult: 100, hex: '#dc2626' },
  { name: 'Oranye', val: 3, mult: 1000, hex: '#f97316' },
  { name: 'Kuning', val: 4, mult: 10000, hex: '#facc15' },
  { name: 'Hijau', val: 5, mult: 100000, hex: '#16a34a' },
  { name: 'Biru', val: 6, mult: 1000000, hex: '#2563eb' },
];

const DAILY_DOA = [
  { title: 'Doa Sebelum Belajar', text: 'Rodhiitu billaahi robbaa, wa bil islaami diinaa, wa bi Muhammadin nabiyyaa wa rosuulaa.' },
  { title: 'Doa Rezeki Berkah', text: 'Allaahumma innii as-aluka ‘ilman naafi’an, wa rizqon thoyyiban, wa ‘amalan mutaqobbalan.' },
  { title: 'Doa Keluar Rumah', text: 'Bismillaahi tawakkaltu ‘alallaahi, laa haula wa laa quwwata illaa billaah.' },
];

const WORLD_VOCAB: Record<string, [string, string, string][]> = {
  Inggris: [
    ['Price', 'Harga', 'How much is the price?'],
    ['Print', 'Cetak', 'Ready to print HD'],
    ['Thank you', 'Terima kasih', 'Thank you for your order'],
  ],
  Arab: [
    ['Syukran', 'Terima kasih', 'شُكْرًا'],
    ['Bismillah', 'Dengan nama Allah', 'بِسْمِ اللّٰهِ'],
    ['Assalamualaikum', 'Semoga damai', 'السَّلَامُ عَلَيْكُمْ'],
  ],
  Jepang: [
    ['Arigatou', 'Terima kasih', 'ありがとう'],
    ['Ohayou', 'Selamat pagi', 'おはよう'],
    ['Ganbatte', 'Semangat!', '頑張って'],
  ],
  Korea: [
    ['Kamsahamnida', 'Terima kasih', '감사합니다'],
    ['Annyeonghaseyo', 'Halo', '안녕하세요'],
    ['Hwaiting', 'Semangat!', '화이팅'],
  ],
};

function speakText(text: string) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      window.speechSynthesis.speak(u);
    }
  } catch {
    // ignore on unsupported browsers
  }
}

export function ModuleWorkspaceModal({
  mod,
  tierState,
  prayerRegion,
  animationsOff,
  onClose,
  onConsumeLimit,
  onOpenToko,
  onOpenSettings,
  onOpenPremium,
  onNotify,
}: ModuleWorkspaceModalProps) {
  // #20 Asisten Pintar state
  const [aiInput, setAiInput] = useState('');
  const [aiHistory, setAiHistory] = useState<{ q: string; a: string }[]>([
    {
      q: 'Halo!',
      a: 'Saya Asisten Pintar CetakKilat (100% offline, gratis tanpa API key). Ketik misal: "quotes sukses", "caption promo", "script WA", "lirik semangat", "surat izin", atau hitungan seperti "25000*4".',
    },
  ]);

  // #6 Keuangan Aset state
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    try {
      const r = localStorage.getItem(LEDGER_KEY);
      return r
        ? JSON.parse(r)
        : [
            { id: 'l1', wallet: 'Usaha', kind: 'Masuk', title: 'Poster Promo Toko', amount: 35000, date: 'Hari ini' },
            { id: 'l2', wallet: 'Usaha', kind: 'Keluar', title: 'Mitra Cetak A4', amount: 15000, date: 'Hari ini' },
          ];
    } catch {
      return [];
    }
  });
  const [lTitle, setLTitle] = useState('');
  const [lAmount, setLAmount] = useState('');
  const [lKind, setLKind] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [lWallet, setLWallet] = useState<'Usaha' | 'Pribadi'>('Usaha');

  // #3 Mekatronika state
  const [ohmV, setOhmV] = useState('12');
  const [ohmR, setOhmR] = useState('220');
  const [band1, setBand1] = useState(1);
  const [band2, setBand2] = useState(0);
  const [bandMult, setBandMult] = useState(2);

  // #7 Kesehatan state
  const [waterCount, setWaterCount] = useState(4);
  const [eyeSec, setEyeSec] = useState(20);
  const [eyeRunning, setEyeRunning] = useState(false);

  // #8 Agama Ibadah state
  const [tasbih, setTasbih] = useState(0);
  const [zakatWealth, setZakatWealth] = useState('10000000');

  // #10 / #18 Studio Lagu Metronom state
  const [bpm, setBpm] = useState(96);
  const [metroOn, setMetroOn] = useState(false);
  const [lyricDraft, setLyricDraft] = useState('Verse:\nMelangkah pasti mengejar mimpi\nReff:\nCetak kilat berkarya setiap hari');
  const metroRef = useRef<number | null>(null);

  // #19 3D / AR lightweight preview (OFF by default!)
  const [enable3D, setEnable3D] = useState(false);
  const [product3D, setProduct3D] = useState<'Poster' | 'Kaos' | 'Mug' | 'Banner'>('Poster');
  const [rotY, setRotY] = useState(-18);

  // #29 Sampah Jadi Uang state
  const [recycleLog, setRecycleLog] = useState<RecycleEntry[]>(() => {
    try {
      const r = localStorage.getItem(RECYCLE_KEY);
      return r ? JSON.parse(r) : [{ id: 'r1', material: 'Kardus', kg: 5, total: 10000 }];
    } catch {
      return [];
    }
  });
  const [recMat, setRecMat] = useState('Kardus');
  const [recKg, setRecKg] = useState('3');
  const [recPrice, setRecPrice] = useState('2000');

  // #30 Pas Foto & ID Massal state
  const [bulkNames, setBulkNames] = useState('Budi Santoso\nSiti Aisyah\nAndi Wijaya\nDewi Lestari');
  const [rsvpEvent, setRsvpEvent] = useState('Wisuda & Tasyakuran');
  const [rsvpDate, setRsvpDate] = useState('2027-06-15');

  // Generic calculators (#2, #16, #17, #23, #24, #13, #15, #28)
  const [calcA, setCalcA] = useState('10');
  const [calcB, setCalcB] = useState('3500');
  const [calcC, setCalcC] = useState('15000');

  // #4 / #27 Bahasa state
  const [vocabLang, setVocabLang] = useState<keyof typeof WORLD_VOCAB>('Inggris');

  // #14 Komunitas state
  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    try {
      const r = localStorage.getItem(COMMUNITY_KEY);
      return r
        ? JSON.parse(r)
        : [
            { id: 'c1', author: 'Raka Desain', text: 'Baru jual 3 poster promo pakai CetakKilat tanpa punya printer!', likes: 12 },
            { id: 'c2', author: 'Nadia UMKM', text: 'Template menu kopi & fitur HPP ngebantu banget hitung untung.', likes: 8 },
          ];
    } catch {
      return [];
    }
  });
  const [postText, setPostText] = useState('');

  // Metronome Web Audio ticker
  useEffect(() => {
    if (!metroOn) {
      if (metroRef.current) window.clearInterval(metroRef.current);
      return;
    }
    const ms = Math.max(250, Math.round(60000 / Math.max(40, Math.min(200, bpm))));
    const click = () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } catch {
        // ignore audio errors
      }
    };
    click();
    metroRef.current = window.setInterval(click, ms);
    return () => {
      if (metroRef.current) window.clearInterval(metroRef.current);
    };
  }, [metroOn, bpm]);

  // Eye break timer
  useEffect(() => {
    if (!eyeRunning) return;
    const id = window.setInterval(() => {
      setEyeSec((s) => {
        if (s <= 1) {
          setEyeRunning(false);
          onNotify('Istirahat mata selesai! Segar kembali.');
          return 20;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [eyeRunning, onNotify]);

  // Stop metronome on unmount or module close
  useEffect(() => {
    return () => setMetroOn(false);
  }, [mod?.id]);

  const prayerTimes = useMemo(() => calculatePrayerTimes(prayerRegion, new Date()), [prayerRegion]);

  if (!mod) return null;

  const isGratis = tierState.tier === 'gratis';
  const asistenLimit = getRemainingLimit(tierState, 'asisten');
  const studioLimit = getRemainingLimit(tierState, 'studio_lagu');
  const idLimit = getRemainingLimit(tierState, 'id_massal');

  const handleAskAsisten = () => {
    const q = aiInput.trim();
    if (!q) return;
    if (!onConsumeLimit('asisten')) return;

    const lower = q.toLowerCase();
    let answer = '';
    const safeMath = q.replace(/[^0-9+\-*/().\s]/g, '');
    if (/^[0-9+\-*/().\s]+$/.test(safeMath) && /[+\-*/]/.test(safeMath)) {
      try {
        // simple safe arithmetic parser via Function on sanitized digits/operators only
        const res = Function(`"use strict"; return (${safeMath});`)();
        answer = `Hasil hitung ${safeMath} = ${Number(res).toLocaleString('id-ID')}`;
      } catch {
        answer = 'Maaf, format hitungannya belum terbaca.';
      }
    } else if (lower.includes('quote') || lower.includes('motivasi')) {
      answer = '“Tidak perlu menunggu sempurna untuk mulai. Mulai dari HP kecil, hasilkan karya besar setiap hari!” — CetakKilat';
    } else if (lower.includes('caption') || lower.includes('promo')) {
      answer = 'PROMO HARI INI! Desain rapi, tajam HD, siap cetak di percetakan terdekat. Chat WA sekarang sebelum slot penuh!';
    } else if (lower.includes('wa') || lower.includes('script')) {
      answer = 'Halo Kak! Terima kasih sudah menghubungi CetakKilat. Boleh kirim ukuran & tulisan yang diinginkan? Proses cepat, 2x revisi gratis!';
    } else if (lower.includes('lirik') || lower.includes('lagu')) {
      answer = 'Bait: Pagi cerah buka ide baru / Reff: Melaju cepat bersama CetakKilat, karya jadi nyata hari ini!';
    } else if (lower.includes('surat') || lower.includes('izin')) {
      answer = 'Dengan hormat, melalui surat ini saya memberitahukan izin tidak dapat hadir sementara karena keperluan penting. Terima kasih atas pengertiannya.';
    } else {
      answer = `Ide cepat untuk "${q}": 1) Buat judul singkat & jelas, 2) Pakai warna kontras kuning/biru tua, 3) Tambahkan tombol WA yang gampang diklik. (Offline helper)`;
    }
    setAiHistory((prev) => [...prev, { q, a: answer }]);
    setAiInput('');
  };

  const handleAddLedger = () => {
    if (isGratis) {
      onNotify('Akun Gratis hanya lihat laporan keuangan. Upgrade Premium untuk mencatat.');
      onOpenPremium();
      return;
    }
    const amt = Math.max(0, Number(lAmount) || 0);
    if (!lTitle.trim() || amt <= 0) return;
    const next: LedgerEntry[] = [
      { id: `l-${Date.now()}`, wallet: lWallet, kind: lKind, title: lTitle.trim(), amount: amt, date: 'Hari ini' },
      ...ledger,
    ];
    setLedger(next);
    localStorage.setItem(LEDGER_KEY, JSON.stringify(next));
    setLTitle('');
    setLAmount('');
    onNotify('Catatan keuangan tersimpan.');
  };

  const totalIn = ledger.filter((e) => e.kind === 'Masuk').reduce((a, b) => a + b.amount, 0);
  const totalOut = ledger.filter((e) => e.kind === 'Keluar').reduce((a, b) => a + b.amount, 0);

  const handleAddRecycle = () => {
    const kg = Math.max(0, Number(recKg) || 0);
    const price = Math.max(0, Number(recPrice) || 0);
    if (kg <= 0 || price <= 0) return;
    const next: RecycleEntry[] = [
      { id: `r-${Date.now()}`, material: recMat, kg, total: Math.round(kg * price) },
      ...recycleLog,
    ];
    setRecycleLog(next);
    localStorage.setItem(RECYCLE_KEY, JSON.stringify(next));
    onNotify(`Penjualan ${recMat} (${formatRupiah(kg * price)}) dicatat.`);
  };

  const handleAddPost = () => {
    const txt = postText.trim();
    if (!txt) return;
    if (BAD_WORDS.some((w) => txt.toLowerCase().includes(w))) {
      onNotify('Pesan ditahan filter anti-spam. Gunakan bahasa sopan.');
      return;
    }
    const next = [{ id: `c-${Date.now()}`, author: 'Pengguna CetakKilat', text: txt, likes: 0 }, ...posts];
    setPosts(next);
    localStorage.setItem(COMMUNITY_KEY, JSON.stringify(next));
    setPostText('');
    onNotify('Kiriman tampil di komunitas lokal!');
  };

  const nameList = bulkNames
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const shownNames = isGratis ? nameList.slice(0, Math.min(5, tierState.limits.id_massal)) : nameList;
  const rsvpDays = Math.max(0, Math.ceil((new Date(rsvpDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  const resistorOhm = (RESISTOR_COLORS[band1].val * 10 + RESISTOR_COLORS[band2].val) * RESISTOR_COLORS[bandMult].mult;

  return (
    <div className="fixed inset-0 z-[92] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#23304D] bg-[#0D1526] text-white shadow-2xl">
        {/* Header with distinctive module color */}
        <div className={`flex items-center justify-between border-b border-[#23304D] px-4 py-3 ${mod.bgClass}`}>
          <div>
            <p className={`text-[10px] font-extrabold uppercase tracking-wider ${mod.colorClass}`}>
              #{mod.num} · {mod.group}
            </p>
            <h2 className="font-display text-base font-extrabold text-white">{mod.title}</h2>
            <p className="text-[11px] text-slate-200/80">{mod.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {/* #1 Mesin Usaha */}
          {mod.id === 'm1' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-[#FACC15]">Pusat Mesin Usaha (Tanpa Printer)</p>
                <p className="text-slate-300">
                  Jual desain/file siap cetak ke pelanggan, terus kirim ke Mitra Percetakan via WA atau biarkan pelanggan mencetak sendiri.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenToko();
                    }}
                    className="ck-yellow-cta rounded-xl py-2.5 font-extrabold cursor-pointer"
                  >
                    Buka Toko &amp; Pesanan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPremium();
                    }}
                    className="rounded-xl border border-[#2A395B] bg-[#0B1120] py-2.5 font-extrabold text-[#22D3EE] cursor-pointer"
                  >
                    Atur Harga &amp; QRIS
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mod.features.map((f) => (
                  <span key={f} className="rounded-lg bg-[#131B2E] border border-[#23304D] px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* #20 Asisten Pintar */}
          {mod.id === 'm20' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 px-3 py-2">
                <span className="font-bold text-[#FACC15]">100% Offline · Tanpa API Key</span>
                <span className="text-[11px] text-white">
                  {asistenLimit.unlimited ? 'Unlimited' : `Sisa ${asistenLimit.remaining} dari ${asistenLimit.max}`}
                </span>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto thin-scroll">
                {aiHistory.map((h, i) => (
                  <div key={i} className="space-y-1">
                    <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-[#22D3EE] px-3 py-1.5 font-bold text-[#042433]">
                      {h.q}
                    </p>
                    <div className="flex items-start gap-2 rounded-2xl border border-[#23304D] bg-[#131B2E] px-3 py-2 text-slate-100">
                      <p className="flex-1 leading-relaxed">{h.a}</p>
                      <button
                        type="button"
                        onClick={() => speakText(h.a)}
                        aria-label="Bacakan"
                        className="text-[#FACC15] shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Quotes sukses', 'Caption promo', 'Script WA', 'Lirik semangat', '25000*4'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAiInput(p)}
                    className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1 text-[10px] font-bold text-slate-300 cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskAsisten()}
                  placeholder="Tanya ide, caption, surat, atau hitung cepat..."
                  className="flex-1 rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white"
                />
                <button
                  type="button"
                  onClick={handleAskAsisten}
                  className="ck-yellow-cta flex items-center gap-1 rounded-xl px-4 font-extrabold cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  Kirim
                </button>
              </div>
            </div>
          )}

          {/* #6 Keuangan Aset */}
          {mod.id === 'm6' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="ck-card rounded-xl p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Masuk</p>
                  <p className="font-extrabold text-emerald-400">{formatRupiah(totalIn)}</p>
                </div>
                <div className="ck-card rounded-xl p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Keluar</p>
                  <p className="font-extrabold text-rose-400">{formatRupiah(totalOut)}</p>
                </div>
                <div className="ck-card rounded-xl p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Saldo</p>
                  <p className="font-extrabold text-[#FACC15]">{formatRupiah(totalIn - totalOut)}</p>
                </div>
              </div>
              {/* Simple visual bar */}
              <div className="ck-card rounded-xl p-2.5 space-y-1">
                <p className="text-[10px] text-slate-400">Rasio Masuk vs Keluar</p>
                <div className="flex h-3 overflow-hidden rounded-full bg-[#0B1120]">
                  <div
                    className="bg-emerald-400"
                    style={{ width: `${totalIn + totalOut > 0 ? Math.round((totalIn / (totalIn + totalOut)) * 100) : 50}%` }}
                  />
                  <div className="flex-1 bg-rose-400" />
                </div>
              </div>
              {isGratis && (
                <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                  Mode Gratis: lihat laporan saja. Upgrade Premium untuk mencatat transaksi baru.
                </p>
              )}
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={lWallet}
                    onChange={(e) => setLWallet(e.target.value as 'Usaha' | 'Pribadi')}
                    className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white"
                  >
                    <option>Usaha</option>
                    <option>Pribadi</option>
                  </select>
                  <select
                    value={lKind}
                    onChange={(e) => setLKind(e.target.value as 'Masuk' | 'Keluar')}
                    className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white"
                  >
                    <option>Masuk</option>
                    <option>Keluar</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    value={lTitle}
                    onChange={(e) => setLTitle(e.target.value)}
                    placeholder="Keterangan..."
                    className="flex-1 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white"
                  />
                  <input
                    type="number"
                    value={lAmount}
                    onChange={(e) => setLAmount(e.target.value)}
                    placeholder="Rp"
                    className="w-24 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddLedger}
                    className="ck-yellow-cta rounded-lg px-3 font-extrabold cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                {ledger.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2">
                    <div>
                      <p className="font-bold text-white">{e.title}</p>
                      <p className="text-[10px] text-slate-400">{e.wallet} · {e.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={e.kind === 'Masuk' ? 'font-extrabold text-emerald-400' : 'font-extrabold text-rose-400'}>
                        {e.kind === 'Masuk' ? '+' : '-'}{formatRupiah(e.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = ledger.filter((x) => x.id !== e.id);
                          setLedger(next);
                          localStorage.setItem(LEDGER_KEY, JSON.stringify(next));
                        }}
                        className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* #3 Mekatronika */}
          {mod.id === 'm3' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-cyan-300">Kalkulator Hukum Ohm (I = V / R)</p>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Tegangan (Volt)</span>
                    <input type="number" value={ohmV} onChange={(e) => setOhmV(e.target.value)} className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Hambatan (Ohm)</span>
                    <input type="number" value={ohmR} onChange={(e) => setOhmR(e.target.value)} className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white" />
                  </label>
                </div>
                <p className="rounded-xl bg-[#0B1120] p-2.5 text-center font-mono font-extrabold text-[#FACC15]">
                  Arus I = {(Number(ohmR) > 0 ? Number(ohmV) / Number(ohmR) : 0).toFixed(3)} A · Daya P = {(Number(ohmR) > 0 ? (Number(ohmV) * Number(ohmV)) / Number(ohmR) : 0).toFixed(2)} W
                </p>
              </div>
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-cyan-300">Kode Warna Resistor</p>
                <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-100/90 py-3">
                  <span className="h-7 w-4 rounded-sm" style={{ background: RESISTOR_COLORS[band1].hex }} />
                  <span className="h-7 w-4 rounded-sm" style={{ background: RESISTOR_COLORS[band2].hex }} />
                  <span className="h-7 w-4 rounded-sm" style={{ background: RESISTOR_COLORS[bandMult].hex }} />
                  <span className="h-7 w-3 rounded-sm bg-yellow-500" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <select value={band1} onChange={(e) => setBand1(Number(e.target.value))} className="rounded-lg border border-[#23304D] bg-[#0B1120] p-1.5 text-[11px] text-white">
                    {RESISTOR_COLORS.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}
                  </select>
                  <select value={band2} onChange={(e) => setBand2(Number(e.target.value))} className="rounded-lg border border-[#23304D] bg-[#0B1120] p-1.5 text-[11px] text-white">
                    {RESISTOR_COLORS.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}
                  </select>
                  <select value={bandMult} onChange={(e) => setBandMult(Number(e.target.value))} className="rounded-lg border border-[#23304D] bg-[#0B1120] p-1.5 text-[11px] text-white">
                    {RESISTOR_COLORS.map((c, i) => <option key={c.name} value={i}>×{c.mult}</option>)}
                  </select>
                </div>
                <p className="text-center font-mono font-extrabold text-white">
                  {resistorOhm >= 1000 ? `${(resistorOhm / 1000).toFixed(1)} kΩ` : `${resistorOhm} Ω`} ±5%
                </p>
              </div>
            </div>
          )}

          {/* #7 Kesehatan Disiplin */}
          {mod.id === 'm7' && (
            <div className="space-y-3">
              <p className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-2 text-[11px] text-teal-200">
                Catatan: Fitur kesehatan ini hanya pengingat kebiasaan harian, bukan pengganti dokter.
              </p>
              <div className="ck-card rounded-2xl p-3 space-y-2 text-center">
                <p className="font-extrabold text-teal-300">Air Minum Hari Ini: {waterCount} / 8 Gelas</p>
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={() => setWaterCount((w) => Math.max(0, w - 1))} className="rounded-xl border border-[#23304D] bg-[#0B1120] px-4 py-2 font-extrabold cursor-pointer">-</button>
                  <button type="button" onClick={() => setWaterCount((w) => Math.min(12, w + 1))} className="rounded-xl bg-teal-400 px-4 py-2 font-extrabold text-[#042f2e] cursor-pointer">+1 Gelas</button>
                </div>
              </div>
              <div className="ck-card rounded-2xl p-3 text-center space-y-2">
                <p className="font-extrabold text-white">Timer Istirahat Mata (20 detik)</p>
                <p className="font-mono text-3xl font-extrabold text-[#FACC15]">{eyeSec}s</p>
                <button
                  type="button"
                  onClick={() => {
                    setEyeSec(20);
                    setEyeRunning((r) => !r);
                  }}
                  className="ck-yellow-cta rounded-xl px-5 py-2 font-extrabold cursor-pointer"
                >
                  {eyeRunning ? 'Hentikan' : 'Mulai Istirahat Mata'}
                </button>
              </div>
            </div>
          )}

          {/* #8 Agama Ibadah */}
          {mod.id === 'm8' && (
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                {[
                  ['Subuh', prayerTimes.subuh],
                  ['Dzuhur', prayerTimes.dzuhur],
                  ['Ashar', prayerTimes.ashar],
                  ['Maghrib', prayerTimes.maghrib],
                  ['Isya', prayerTimes.isya],
                ].map(([l, t]) => (
                  <div key={l} className="ck-card rounded-xl py-2">
                    <p className="text-slate-400">{l}</p>
                    <p className="font-extrabold text-emerald-300">{t}</p>
                  </div>
                ))}
              </div>
              <div className="ck-card flex items-center justify-between rounded-2xl p-3">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="font-extrabold text-white">Arah Kiblat (Indonesia)</p>
                    <p className="text-[11px] text-slate-400">±295° Barat Laut (arah matahari terbenam + sedikit utara)</p>
                  </div>
                </div>
              </div>
              <div className="ck-card rounded-2xl p-3 text-center space-y-2">
                <p className="font-extrabold text-emerald-300">Tasbih Dzikir Digital ({tasbih % 33} / 33)</p>
                <button
                  type="button"
                  onClick={() => setTasbih((t) => t + 1)}
                  className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-2xl font-extrabold text-[#052E16] shadow-lg active:scale-95 cursor-pointer"
                >
                  {tasbih}
                </button>
                <button type="button" onClick={() => setTasbih(0)} className="inline-flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer">
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="ck-card rounded-2xl p-3 space-y-1.5">
                <p className="font-extrabold text-white">Kalkulator Zakat Mal (2,5%)</p>
                <input
                  type="number"
                  value={zakatWealth}
                  onChange={(e) => setZakatWealth(e.target.value)}
                  className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white"
                />
                <p className="font-bold text-emerald-300">Zakat 2,5% = {formatRupiah(Math.round((Number(zakatWealth) || 0) * 0.025))}</p>
              </div>
              <div className="space-y-1.5">
                {DAILY_DOA.map((d) => (
                  <div key={d.title} className="ck-card rounded-xl p-2.5">
                    <p className="font-bold text-[#FACC15]">{d.title}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{d.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* #10 Lagu Karya & #18 Studio Lagu */}
          {(mod.id === 'm10' || mod.id === 'm18') && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-fuchsia-300">Metronom Beat Bebas Hak Cipta</p>
                  <span className="font-mono font-extrabold text-white">{bpm} BPM</span>
                </div>
                <input type="range" min={50} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full accent-[#FACC15]" />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMetroOn((v) => !v)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 font-extrabold cursor-pointer ${
                      metroOn ? 'bg-rose-500 text-white' : 'ck-yellow-cta'
                    }`}
                  >
                    {metroOn ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {metroOn ? 'Stop Beat' : 'Putar Beat'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!onConsumeLimit('studio_lagu')) return;
                      onNotify(`Draft lirik & beat ${bpm} BPM disimpan!`);
                    }}
                    className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20 px-3 py-2 font-extrabold text-fuchsia-200 cursor-pointer"
                  >
                    Simpan ({studioLimit.unlimited ? '∞' : `${studioLimit.remaining}/${studioLimit.max}`})
                  </button>
                </div>
              </div>
              <div className="ck-card rounded-2xl p-3 space-y-1.5">
                <p className="font-extrabold text-white">Kamus Chord Dasar</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(CHORD_LIBRARY).map(([c, info]) => (
                    <div key={c} className="rounded-lg bg-[#0B1120] p-2">
                      <p className="font-extrabold text-[#FACC15]">{c}</p>
                      <p className="text-[10px] text-slate-300">{info}</p>
                    </div>
                  ))}
                </div>
              </div>
              <textarea
                rows={4}
                value={lyricDraft}
                onChange={(e) => setLyricDraft(e.target.value)}
                className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-3 text-xs text-white"
              />
            </div>
          )}

          {/* #19 Lihat 3D AR (default OFF for HP kentang!) */}
          {mod.id === 'm19' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-3">
                <div>
                  <p className="font-extrabold text-cyan-200">Mode 3D Ringan (Mati Bawaan)</p>
                  <p className="text-[10px] text-slate-300">
                    {animationsOff ? 'Mode hemat HP kentang aktif' : 'Nyalakan untuk memutar mockup'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnable3D((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 font-extrabold cursor-pointer ${
                    enable3D ? 'bg-cyan-400 text-[#042433]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  {enable3D ? 'Aktif' : 'Mati Ringan'}
                </button>
              </div>
              <div className="flex gap-1.5">
                {(['Poster', 'Kaos', 'Mug', 'Banner'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setProduct3D(p)}
                    className={`flex-1 rounded-xl py-2 font-extrabold cursor-pointer ${
                      product3D === p ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex h-44 items-center justify-center rounded-2xl border border-[#23304D] bg-[#080D18]" style={{ perspective: '700px' }}>
                <div
                  className="flex h-32 w-28 flex-col items-center justify-center rounded-2xl border-2 border-[#FACC15] bg-gradient-to-br from-cyan-600/40 via-[#131B2E] to-fuchsia-600/40 p-2 text-center shadow-2xl transition-transform"
                  style={enable3D ? { transform: `rotateY(${rotY}deg) rotateX(8deg)` } : undefined}
                >
                  <p className="text-[10px] font-extrabold text-[#FACC15]">CetakKilat</p>
                  <p className="font-display text-sm font-extrabold text-white mt-1">{product3D}</p>
                  <p className="text-[9px] text-cyan-200 mt-1">Mockup 3D</p>
                </div>
              </div>
              {enable3D && (
                <input type="range" min={-55} max={55} value={rotY} onChange={(e) => setRotY(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
              )}
            </div>
          )}

          {/* #29 Sampah Jadi Uang */}
          {mod.id === 'm29' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-lime-300">Kalkulator Timbangan Daur Ulang</p>
                <div className="grid grid-cols-3 gap-2">
                  <select value={recMat} onChange={(e) => setRecMat(e.target.value)} className="rounded-lg border border-[#23304D] bg-[#0B1120] p-1.5 text-white">
                    <option>Kardus</option>
                    <option>Plastik PET</option>
                    <option>Besi</option>
                    <option>Aluminium</option>
                  </select>
                  <input type="number" value={recKg} onChange={(e) => setRecKg(e.target.value)} placeholder="Kg" className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                  <input type="number" value={recPrice} onChange={(e) => setRecPrice(e.target.value)} placeholder="Rp/kg" className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                </div>
                <button type="button" onClick={handleAddRecycle} className="ck-yellow-cta w-full rounded-xl py-2 font-extrabold cursor-pointer">
                  Catat {formatRupiah((Number(recKg) || 0) * (Number(recPrice) || 0))}
                </button>
              </div>
              {recycleLog.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2">
                  <span className="text-white font-bold">{r.material} ({r.kg} kg)</span>
                  <span className="text-lime-300 font-extrabold">{formatRupiah(r.total)}</span>
                </div>
              ))}
            </div>
          )}

          {/* #30 Pas Foto & ID Massal */}
          {mod.id === 'm30' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-yellow-500/10 border border-yellow-500/30 px-3 py-2">
                <span className="font-bold text-yellow-300">ID Massal &amp; Undangan RSVP</span>
                <span className="text-[11px]">{idLimit.unlimited ? 'Unlimited' : `Maks ${tierState.limits.id_massal} nama (Gratis)`}</span>
              </div>
              <textarea
                rows={4}
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
                placeholder="1 nama per baris..."
                className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5 text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                {shownNames.map((n, i) => (
                  <div key={`${n}-${i}`} className="rounded-xl border border-yellow-400/40 bg-gradient-to-br from-[#131B2E] to-[#0B1120] p-2.5 text-center">
                    <p className="text-[9px] font-extrabold text-[#FACC15]">ID CARD · #{String(i + 1).padStart(2, '0')}</p>
                    <p className="font-extrabold text-white mt-0.5 truncate">{n}</p>
                  </div>
                ))}
              </div>
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-[#22D3EE]">Hitung Mundur Undangan Digital</p>
                <div className="grid grid-cols-2 gap-2">
                  <input value={rsvpEvent} onChange={(e) => setRsvpEvent(e.target.value)} className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                  <input type="date" value={rsvpDate} onChange={(e) => setRsvpDate(e.target.value)} className="rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                </div>
                <p className="text-center font-extrabold text-white">{rsvpEvent} · {rsvpDays} hari lagi!</p>
              </div>
            </div>
          )}

          {/* #4 / #27 Bahasa Inggris & Dunia */}
          {(mod.id === 'm4' || mod.id === 'm27') && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(WORLD_VOCAB) as (keyof typeof WORLD_VOCAB)[]).map((lg) => (
                  <button
                    key={lg}
                    type="button"
                    onClick={() => setVocabLang(lg)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold cursor-pointer ${
                      vocabLang === lg ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    {lg}
                  </button>
                ))}
              </div>
              {WORLD_VOCAB[vocabLang].map(([word, meaning, ex]) => (
                <div key={word} className="ck-card flex items-center justify-between rounded-xl p-3">
                  <div>
                    <p className="font-extrabold text-white">{word}</p>
                    <p className="text-[11px] text-[#22D3EE]">{meaning}</p>
                    <p className="text-[10px] text-slate-400">{ex}</p>
                  </div>
                  <button type="button" onClick={() => speakText(word)} className="rounded-lg bg-[#0B1120] p-2 text-[#FACC15] cursor-pointer">
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* #11 Keamanan Cadangan */}
          {mod.id === 'm11' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-sky-300">Keamanan &amp; Backup Data Offline</p>
                <p className="text-slate-300">Atur PIN aplikasi, Export/Import cadangan JSON, atau hapus data lokal dengan aman.</p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="ck-yellow-cta w-full rounded-xl py-2.5 font-extrabold cursor-pointer"
                >
                  Buka PIN &amp; Backup JSON
                </button>
              </div>
            </div>
          )}

          {/* #14 Komunitas Mentor */}
          {mod.id === 'm14' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Bagikan karya atau tanya tips..."
                  className="flex-1 rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white"
                />
                <button type="button" onClick={handleAddPost} className="ck-yellow-cta rounded-xl px-4 font-extrabold cursor-pointer">
                  Kirim
                </button>
              </div>
              {posts.map((p) => (
                <div key={p.id} className="ck-card rounded-xl p-3 space-y-1.5">
                  <p className="font-extrabold text-[#FACC15]">{p.author}</p>
                  <p className="text-slate-200">{p.text}</p>
                  <button
                    type="button"
                    onClick={() => {
                      const next = posts.map((x) => (x.id === p.id ? { ...x, likes: x.likes + 1 } : x));
                      setPosts(next);
                      localStorage.setItem(COMMUNITY_KEY, JSON.stringify(next));
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-[#FACC15] cursor-pointer"
                  >
                    <Star className="h-3.5 w-3.5" /> {p.likes} Suka
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Calculators & Checklists for remaining modules */}
          {!['m1', 'm3', 'm4', 'm6', 'm7', 'm8', 'm10', 'm11', 'm14', 'm18', 'm19', 'm20', 'm27', 'm29', 'm30'].includes(mod.id) && (
            <div className="space-y-3">
              {mod.id === 'm26' && (
                <p className="rounded-xl border border-slate-400/30 bg-slate-500/10 p-2 text-[11px] text-slate-200">
                  Disclaimer: Draf surat hukum ini hanya referensi contoh, bukan pengganti pengacara resmi.
                </p>
              )}

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-[#FACC15]">
                  {mod.id === 'm2' || mod.id === 'm16' || mod.id === 'm23'
                    ? 'Kalkulator HPP & Harga Jual'
                    : mod.id === 'm24'
                      ? 'Kalkulator Ongkir per KM'
                      : mod.id === 'm17'
                        ? 'Kalkulator Kebutuhan Bahan / Cat'
                        : 'Kalkulator Cepat'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Qty / KM</span>
                    <input type="number" value={calcA} onChange={(e) => setCalcA(e.target.value)} className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Modal/Tarif</span>
                    <input type="number" value={calcB} onChange={(e) => setCalcB(e.target.value)} className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Biaya Tetap</span>
                    <input type="number" value={calcC} onChange={(e) => setCalcC(e.target.value)} className="w-full rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white" />
                  </label>
                </div>
                <p className="rounded-xl bg-[#0B1120] p-2 text-center font-extrabold text-emerald-300">
                  Total Estimasi: {formatRupiah((Number(calcA) || 0) * (Number(calcB) || 0) + (Number(calcC) || 0))}
                </p>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white">Fitur Siap Pakai ({mod.features.length})</p>
                <div className="space-y-1.5">
                  {mod.features.map((f) => (
                    <div key={f} className="flex items-center justify-between rounded-xl bg-[#0B1120] px-3 py-2">
                      <span className="flex items-center gap-2 text-slate-100">
                        <CheckCircle2 className={`h-4 w-4 shrink-0 ${mod.colorClass}`} />
                        {f}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNotify(`"${f}" di ${mod.title} siap digunakan!`)}
                        className="rounded-lg border border-[#23304D] px-2 py-1 text-[10px] font-bold text-[#FACC15] cursor-pointer"
                      >
                        Buka
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModuleWorkspaceModal;
