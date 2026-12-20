import { ChangeEvent, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Lock,
  MessageCircle,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { AppPrefs } from '../utils/tierSystem';

const APP_VERSION = 'v3.0.0 Super-App';

const CHANGELOG = [
  { ver: 'v3.0.0', date: 'Des 2026', note: '30 Fitur Profil terpisah, sistem Gratis/Premium/Owner, Toko Tanpa Printer, Asisten Pintar offline & Onboarding ramah umur.' },
  { ver: 'v2.6.0', date: 'Des 2026', note: 'Video Template HTML + MP4 export, TikTok Quotes Studio OCR, 10 tema foto quotes unik.' },
  { ver: 'v2.0.0', date: 'Nov 2026', note: '6 tampilan referensi Beranda, Musik, Editor, Proyek, Profil & mode offline PWA.' },
];

const FAQS = [
  {
    q: 'Apakah CetakKilat bisa dipakai offline tanpa kuota?',
    a: 'Ya! Semua editor poster, proyek, 6 lagu bawaan, quotes, kalkulator, jadwal sholat, dan Asisten Pintar berjalan 100% offline di HP.',
  },
  {
    q: 'Apakah perlu punya printer sendiri untuk jualan?',
    a: 'Tidak perlu. Owner menjual desain/file siap cetak, lalu file dikirim ke Mitra Percetakan atau pelanggan mencetak sendiri.',
  },
  {
    q: 'Apa yang terjadi kalau limit harian Gratis habis?',
    a: 'Tenang, bukan error! Akan muncul pilihan ramah: tunggu reset jam 00.00 atau upgrade ke Premium. Semua proyek tetap aman.',
  },
  {
    q: 'Apakah musik dan beat bawaan bebas hak cipta?',
    a: 'Ya, seluruh lagu sintetis & metronom beat bawaan CetakKilat dibuat langsung di perangkat sehingga aman dipakai untuk konten & usaha.',
  },
  {
    q: 'Bagaimana kalau kamera ditolak atau file rusak?',
    a: 'Aplikasi tidak akan crash/blank. Pesan ramah akan muncul dan kamu tetap bisa memilih file lain dari galeri atau memakai template bawaan.',
  },
];

interface OnboardingModalProps {
  open: boolean;
  prefs: AppPrefs;
  onChangePrefs: (next: AppPrefs) => void;
  onClose: () => void;
}

export function OnboardingModal({ open, prefs, onChangePrefs, onClose }: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  if (!open) return null;

  const isEn = prefs.lang === 'en';
  const steps = isEn
    ? [
        {
          title: 'Welcome to CetakKilat',
          desc: 'One lightweight app for design, print-ready files, music, study, and business—smooth even on entry-level phones, offline & zero API key.',
          tips: ['Big clear buttons for every age', 'Offline-first & battery friendly', 'Works without owning a printer'],
        },
        {
          title: 'Pick Your Comfort Settings',
          desc: 'Choose theme, text size, and language anytime. Heavy 3D/AR & animations stay OFF by default to prevent lag.',
          tips: ['Dark / Light theme switch', 'Small / Medium / Large text', 'Switch Indonesian / English'],
        },
        {
          title: 'Ready to Create & Sell!',
          desc: 'Use Beranda for templates, Musik while editing, Editor for HD posters, Proyek to resume, and Profil for all 30 Super-App modules.',
          tips: ['Gratis tier stays unlocked with polite daily limits', 'Auto-save + JSON backup', 'Optional local PIN lock'],
        },
      ]
    : [
        {
          title: 'Selamat Datang di CetakKilat',
          desc: 'Satu aplikasi ringan untuk desain, file siap cetak, musik, belajar, dan usaha—lancar di HP kentang, bisa offline tanpa API key.',
          tips: ['Tombol besar & bahasa gampang', 'Hemat kuota & hemat baterai', 'Bisa jualan tanpa punya printer'],
        },
        {
          title: 'Atur Kenyamanan Kamu',
          desc: 'Pilih tema, ukuran huruf, dan bahasa kapan saja. Animasi & 3D/AR berat mati bawaan supaya tidak lag.',
          tips: ['Mode Gelap / Terang', 'Huruf Kecil / Sedang / Besar', 'Bahasa Indonesia / Inggris'],
        },
        {
          title: 'Siap Berkarya & Jualan!',
          desc: 'Beranda untuk template, Musik sambil edit, Editor untuk poster HD, Proyek untuk lanjutin desain, dan Profil untuk 30 fitur lengkap.',
          tips: ['Gratis tidak dikunci (limit ramah harian)', 'Simpan otomatis + cadangan JSON', 'Kunci PIN lokal opsional'],
        },
      ];

  const cur = steps[step];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-[#FACC15]/40 bg-[#0D1526] p-5 text-white shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE047] to-[#F59E0B] text-[#080D18] shadow">
              <Zap className="h-5 w-5 fill-[#080D18]" />
            </span>
            <div>
              <p className="font-display text-base font-extrabold leading-none">
                Cetak<span className="text-[#FACC15]">Kilat</span>
              </p>
              <p className="text-[11px] text-slate-400">
                {isEn ? `Step ${step + 1} of 3` : `Langkah ${step + 1} dari 3`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangePrefs({ ...prefs, lang: isEn ? 'id' : 'en' })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1 text-[11px] font-bold text-[#22D3EE] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              {isEn ? 'ID' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => {
                onChangePrefs({ ...prefs, onboardingDone: true });
                onClose();
              }}
              className="text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
            >
              {isEn ? 'Skip' : 'Lewati Tutorial'}
            </button>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#FACC15]' : 'bg-[#23304D]'}`}
            />
          ))}
        </div>

        <div className="rounded-2xl border border-[#23304D] bg-[#131B2E] p-4 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-[#FACC15]">{cur.title}</h2>
          <p className="text-sm text-slate-200 leading-relaxed">{cur.desc}</p>
          <ul className="space-y-1.5">
            {cur.tips.map((t) => (
              <li key={t} className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                {t}
              </li>
            ))}
          </ul>

          {step === 1 && (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => onChangePrefs({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] py-2 text-xs font-bold text-white cursor-pointer"
              >
                {prefs.theme === 'dark' ? <Moon className="h-4 w-4 text-[#22D3EE]" /> : <Sun className="h-4 w-4 text-[#FACC15]" />}
                {prefs.theme === 'dark' ? (isEn ? 'Dark' : 'Gelap') : isEn ? 'Light' : 'Terang'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const order: AppPrefs['fontScale'][] = ['small', 'medium', 'large'];
                  const next = order[(order.indexOf(prefs.fontScale) + 1) % order.length];
                  onChangePrefs({ ...prefs, fontScale: next });
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Type className="h-4 w-4 text-[#FACC15]" />
                {prefs.fontScale === 'small' ? 'Kecil' : prefs.fontScale === 'large' ? 'Besar' : 'Sedang'}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-xl border border-[#23304D] bg-[#131B2E] px-4 py-3 text-sm font-bold text-slate-200 cursor-pointer"
            >
              {isEn ? 'Back' : 'Kembali'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (step < steps.length - 1) {
                setStep((s) => s + 1);
              } else {
                onChangePrefs({ ...prefs, onboardingDone: true });
                onClose();
              }
            }}
            className="ck-yellow-cta flex-1 rounded-xl py-3 text-sm font-extrabold cursor-pointer"
          >
            {step < steps.length - 1
              ? isEn
                ? 'Next'
                : 'Lanjut'
              : isEn
                ? 'Start CetakKilat'
                : 'Mulai Pakai CetakKilat'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface SettingsHelpModalProps {
  open: boolean;
  prefs: AppPrefs;
  onChangePrefs: (next: AppPrefs) => void;
  onReplayOnboarding: () => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsHelpModal({
  open,
  prefs,
  onChangePrefs,
  onReplayOnboarding,
  onClose,
  onNotify,
}: SettingsHelpModalProps) {
  const [tab, setTab] = useState<'tampilan' | 'notif' | 'backup' | 'bantuan'>('tampilan');
  const [pinDraft, setPinDraft] = useState(prefs.pinCode || '');
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const importRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleExportBackup = () => {
    try {
      const payload: Record<string, string | null> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('cetakkilat')) {
          payload[k] = localStorage.getItem(k);
        }
      }
      const blob = new Blob([JSON.stringify({ app: 'CetakKilat', version: APP_VERSION, exportedAt: new Date().toISOString(), data: payload }, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cetakkilat-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onNotify('Backup JSON berhasil diunduh!');
    } catch {
      onNotify('Gagal membuat backup JSON.');
    }
  };

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const data = parsed?.data;
        if (!data || typeof data !== 'object') {
          onNotify('File backup tidak valid atau rusak.');
          return;
        }
        let count = 0;
        for (const [k, v] of Object.entries(data)) {
          if (k.startsWith('cetakkilat') && typeof v === 'string') {
            localStorage.setItem(k, v);
            count++;
          }
        }
        onNotify(`Backup dipulihkan (${count} data). Muat ulang halaman bila perlu.`);
      } catch {
        onNotify('File backup rusak / gagal dibaca. Data lama tetap aman.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAll = () => {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('cetakkilat')) keys.push(k);
      }
      keys.forEach((k) => localStorage.removeItem(k));
      setConfirmClear(false);
      onNotify('Semua data lokal dihapus. Silakan muat ulang halaman.');
    } catch {
      onNotify('Gagal menghapus data.');
    }
  };

  const notifItems: { key: keyof AppPrefs['notif']; label: string; desc: string }[] = [
    { key: 'sholat', label: 'Jadwal Sholat', desc: 'Pengingat lembut waktu sholat' },
    { key: 'belajar', label: 'Jadwal Belajar', desc: 'Pengingat latihan harian & kuis' },
    { key: 'pesanan', label: 'Pesanan Masuk', desc: 'Notifikasi antrian desain pelanggan' },
    { key: 'tagihan', label: 'Tagihan & DP', desc: 'Pengingat pelunasan sebelum kirim file bersih' },
    { key: 'backup', label: 'Pengingat Backup', desc: 'Ingatkan cadangan JSON berkala' },
  ];

  const waHref = `https://wa.me/6285177919427?text=${encodeURIComponent(
    feedbackText.trim()
      ? `Halo Owner CetakKilat, masukan/laporan: ${feedbackText.trim()}`
      : 'Halo Owner CetakKilat, saya mau bertanya tentang aplikasi.'
  )}`;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#23304D] bg-[#0D1526] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23304D] px-4 py-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-white">Pengaturan &amp; Bantuan</h2>
            <p className="text-[11px] text-slate-400">{APP_VERSION} · Ramah Umur &amp; HP Kentang</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#23304D] bg-[#131B2E] text-slate-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 border-b border-[#23304D] bg-[#080D18] p-2">
          {[
            { id: 'tampilan', label: 'Tampilan' },
            { id: 'notif', label: 'Notifikasi' },
            { id: 'backup', label: 'PIN & Data' },
            { id: 'bantuan', label: 'Bantuan' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl py-2 text-[11px] font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-[#FACC15] text-[#080D18]' : 'text-slate-300 hover:bg-[#131B2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {tab === 'tampilan' && (
            <>
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  {prefs.theme === 'dark' ? <Moon className="h-4 w-4 text-[#22D3EE]" /> : <Sun className="h-4 w-4 text-[#FACC15]" />}
                  Tema Layar
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onChangePrefs({ ...prefs, theme: 'dark' });
                      onNotify('Tema Gelap aktif.');
                    }}
                    className={`rounded-xl py-2.5 font-extrabold cursor-pointer ${
                      prefs.theme === 'dark' ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    Gelap (CetakKilat)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangePrefs({ ...prefs, theme: 'light' });
                      onNotify('Tema Terang ramah mata aktif.');
                    }}
                    className={`rounded-xl py-2.5 font-extrabold cursor-pointer ${
                      prefs.theme === 'light' ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    Terang
                  </button>
                </div>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <Type className="h-4 w-4 text-[#FACC15]" />
                  Ukuran Huruf
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    ['small', 'Kecil'],
                    ['medium', 'Sedang'],
                    ['large', 'Besar'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        onChangePrefs({ ...prefs, fontScale: val });
                        onNotify(`Ukuran huruf diset ke ${label}.`);
                      }}
                      className={`rounded-xl py-2.5 font-extrabold cursor-pointer ${
                        prefs.fontScale === val ? 'bg-[#22D3EE] text-[#042433]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  Bahasa
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChangePrefs({ ...prefs, lang: 'id' })}
                    className={`rounded-xl py-2 font-extrabold cursor-pointer ${
                      prefs.lang === 'id' ? 'bg-emerald-400 text-[#052E16]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    Indonesia
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePrefs({ ...prefs, lang: 'en' })}
                    className={`rounded-xl py-2 font-extrabold cursor-pointer ${
                      prefs.lang === 'en' ? 'bg-emerald-400 text-[#052E16]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2.5">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <BatteryCharging className="h-4 w-4 text-amber-300" />
                  Anti Lag / Hemat Baterai (HP Kentang)
                </p>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-slate-300">Hemat Data &amp; Baterai</span>
                  <input
                    type="checkbox"
                    checked={prefs.batterySaver}
                    onChange={(e) => onChangePrefs({ ...prefs, batterySaver: e.target.checked })}
                    className="h-5 w-5 accent-[#FACC15]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-slate-300">Matikan Animasi Berat &amp; 3D/AR Otomatis</span>
                  <input
                    type="checkbox"
                    checked={prefs.animationsOff}
                    onChange={(e) => onChangePrefs({ ...prefs, animationsOff: e.target.checked })}
                    className="h-5 w-5 accent-[#FACC15]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-slate-300">Efek Liquid Glass (Menu Bawah &amp; Mini Player)</span>
                  <input
                    type="checkbox"
                    checked={prefs.liquidGlass}
                    onChange={(e) => onChangePrefs({ ...prefs, liquidGlass: e.target.checked })}
                    className="h-5 w-5 accent-[#22D3EE]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReplayOnboarding();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2A395B] bg-[#131B2E] py-3 font-extrabold text-[#FACC15] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Putar Ulang Tutorial Sambutan (3 Langkah)
              </button>
            </>
          )}

          {tab === 'notif' && (
            <div className="space-y-2">
              <p className="text-slate-400 text-[11px] flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-[#22D3EE]" />
                Atur notifikasi satu-satu supaya tidak spam.
              </p>
              {notifItems.map((it) => (
                <label
                  key={it.key}
                  className="ck-card flex items-center justify-between gap-3 rounded-2xl p-3 cursor-pointer"
                >
                  <div>
                    <p className="font-extrabold text-white">{it.label}</p>
                    <p className="text-[11px] text-slate-400">{it.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.notif[it.key]}
                    onChange={(e) =>
                      onChangePrefs({
                        ...prefs,
                        notif: { ...prefs.notif, [it.key]: e.target.checked },
                      })
                    }
                    className="h-5 w-5 accent-[#FACC15]"
                  />
                </label>
              ))}
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-[#FACC15]" />
                  PIN Kunci Lokal (4–6 Digit)
                </p>
                <p className="text-[11px] text-slate-400">
                  Digunakan untuk melindungi menu Keuangan &amp; Backup di perangkat ini.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                    placeholder="Kosongkan untuk nonaktif"
                    className="flex-1 rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextPin = pinDraft.length >= 4 ? pinDraft : null;
                      onChangePrefs({ ...prefs, pinCode: nextPin });
                      onNotify(nextPin ? 'PIN lokal aktif.' : 'PIN lokal dinonaktifkan.');
                    }}
                    className="ck-yellow-cta rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white">Cadangan Otomatis &amp; Pulihkan (JSON)</p>
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] py-2.5 text-xs font-extrabold text-[#042433] cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => importRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#0B1120] py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Upload className="h-4 w-4 text-[#FACC15]" />
                    Import JSON
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 space-y-2">
                <p className="font-extrabold text-rose-300 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  Hapus Semua Data / Akun Lokal
                </p>
                <p className="text-[11px] text-rose-100/80">
                  Data CetakKilat hanya tersimpan di perangkat ini. Sebaiknya Export Backup dulu sebelum menghapus.
                </p>
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-extrabold text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Data Lokal
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
                    >
                      Ya, Hapus Permanen
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs font-bold text-slate-300 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'bantuan' && (
            <div className="space-y-3">
              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-[#22D3EE]" />
                  FAQ (Pertanyaan Umum)
                </p>
                <div className="space-y-2">
                  {FAQS.map((f) => (
                    <div key={f.q} className="rounded-xl bg-[#0B1120] p-2.5">
                      <p className="font-bold text-[#FACC15]">{f.q}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Hubungi Owner / Lapor Error / Masukan
                </p>
                <textarea
                  rows={2}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tulis laporan error atau saran fitur baru..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-[#052E16]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Kirim ke WhatsApp Owner
                </a>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-1.5">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-slate-300" />
                  Syarat, Privasi &amp; Hak Cipta
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Seluruh proyek, catatan, keuangan, dan PIN disimpan lokal di perangkat kamu. Template desain, musik sintetis, dan beat bawaan CetakKilat bebas hak cipta untuk keperluan belajar maupun komersial cetak. Fitur kesehatan bukan pengganti dokter, dan draf surat hukum bukan pengganti pengacara.
                </p>
              </div>

              <div className="ck-card rounded-2xl p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#FACC15]" />
                  Catatan Perubahan ({APP_VERSION})
                </p>
                {CHANGELOG.map((c) => (
                  <div key={c.ver} className="rounded-xl bg-[#0B1120] p-2">
                    <p className="font-bold text-white flex items-center justify-between">
                      <span>{c.ver}</span>
                      <span className="text-[10px] text-slate-400">{c.date}</span>
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{c.note}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#0B1120] p-2.5 text-[11px] text-slate-400">
                <BookOpen className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                <span>CetakKilat · Studio Desain, Cetak, Musik, Belajar &amp; Usaha Masa Depan</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
