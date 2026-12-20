import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  BellRing,
  BookOpenText,
  Download,
  MapPin,
  MoonStar,
  PiggyBank,
  Plus,
  Quote,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ActiveAlarmAlert,
  DigitalAlarm,
  NoteItem,
  PrayerRegion,
  QuoteThemeId,
  SavingsGoal,
  ToolModalId,
  VideoTemplateHandoff,
} from '../types';
import { TikTokQuotesStudio } from './TikTokQuotesStudio';
import {
  PRESET_QUOTES,
  QUOTE_THEMES,
  drawQuotePosterToCanvas,
} from '../data/quoteThemes';
import { formatRupiah } from '../utils/imageCompress';
import {
  INDONESIA_PRAYER_REGIONS,
  calculatePrayerTimes,
  searchPrayerRegionsOnline,
} from '../utils/prayerTimes';

interface ToolsModalsProps {
  activeTool: ToolModalId;
  initialQuoteTheme: QuoteThemeId;
  manualOffline: boolean;
  isOnline: boolean;
  savingsGoals: SavingsGoal[];
  notes: NoteItem[];
  prayerRegion: PrayerRegion;
  prayerAlarmEnabled: boolean;
  digitalAlarmEnabled: boolean;
  digitalAlarms: DigitalAlarm[];
  onClose: () => void;
  onChangeSavings: (items: SavingsGoal[]) => void;
  onChangeNotes: (items: NoteItem[]) => void;
  onSelectPrayerRegion: (region: PrayerRegion) => void;
  onTogglePrayerAlarm: (enabled: boolean) => void;
  onToggleDigitalAlarm: (enabled: boolean) => void;
  onChangeDigitalAlarms: (items: DigitalAlarm[]) => void;
  onSendToVideoTemplate: (handoff: VideoTemplateHandoff) => void;
  onNotify: (msg: string) => void;
}

export function ToolsModals({
  activeTool,
  initialQuoteTheme,
  manualOffline,
  isOnline,
  savingsGoals,
  notes,
  prayerRegion,
  prayerAlarmEnabled,
  digitalAlarmEnabled,
  digitalAlarms,
  onClose,
  onChangeSavings,
  onChangeNotes,
  onSelectPrayerRegion,
  onTogglePrayerAlarm,
  onToggleDigitalAlarm,
  onChangeDigitalAlarms,
  onSendToVideoTemplate,
  onNotify,
}: ToolsModalsProps) {
  // Savings state
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [depositMap, setDepositMap] = useState<Record<string, string>>({});

  // Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Prayer region search state
  const [showRegionSearch, setShowRegionSearch] = useState(false);
  const [regionQuery, setRegionQuery] = useState('');
  const [regionResults, setRegionResults] = useState<PrayerRegion[]>(INDONESIA_PRAYER_REGIONS);
  const [regionErr, setRegionErr] = useState<string | null>(null);

  // Digital clock state
  const [now, setNow] = useState(new Date());
  const [newAlarmLabel, setNewAlarmLabel] = useState('');
  const [newAlarmTime, setNewAlarmTime] = useState('05:30');

  // Quotes state
  const [quoteTab, setQuoteTab] = useState<'template' | 'tiktok'>('template');
  const [quoteTheme, setQuoteTheme] = useState<QuoteThemeId>(initialQuoteTheme);
  const [quoteText, setQuoteText] = useState(PRESET_QUOTES[0].text);
  const [quoteAuthor, setQuoteAuthor] = useState(PRESET_QUOTES[0].author);
  const [quoteFilter, setQuoteFilter] = useState<string>('Semua');
  const quoteCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setQuoteTheme(initialQuoteTheme);
  }, [initialQuoteTheme]);

  useEffect(() => {
    if (activeTool !== 'alarm' && activeTool !== 'sholat') return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [activeTool]);

  useEffect(() => {
    if (activeTool !== 'quotes' || !quoteCanvasRef.current) return;
    void drawQuotePosterToCanvas(quoteCanvasRef.current, quoteText, quoteAuthor, quoteTheme);
  }, [activeTool, quoteText, quoteAuthor, quoteTheme]);

  useEffect(() => {
    if (!showRegionSearch) return;
    const t = window.setTimeout(() => {
      void searchPrayerRegionsOnline(regionQuery, { manualOffline, isOnline }).then((res) => {
        setRegionResults(res.regions);
        setRegionErr(res.error || null);
      });
    }, 300);
    return () => window.clearTimeout(t);
  }, [showRegionSearch, regionQuery, manualOffline, isOnline]);

  const prayerTimes = useMemo(() => calculatePrayerTimes(prayerRegion, now), [prayerRegion, now]);

  if (!activeTool || activeTool === 'apikey' || activeTool === 'fotocopy' || activeTool === 'pasfoto') {
    return null;
  }

  const handleDownloadQuote = async () => {
    const canvas = document.createElement('canvas');
    await drawQuotePosterToCanvas(canvas, quoteText, quoteAuthor, quoteTheme);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png', 1);
    a.download = `cetakkilat-quote-${quoteTheme}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Poster Quotes HD tanpa watermark berhasil diunduh.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
    >
      <div className="ck-card flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#23304D] px-5 py-3.5">
          <div className="flex items-center gap-2">
            {activeTool === 'tabungan' && <PiggyBank className="h-5 w-5 text-pink-400" />}
            {activeTool === 'catatan' && <BookOpenText className="h-5 w-5 text-cyan-400" />}
            {activeTool === 'sholat' && <MoonStar className="h-5 w-5 text-emerald-400" />}
            {activeTool === 'alarm' && <AlarmClock className="h-5 w-5 text-rose-400" />}
            {activeTool === 'quotes' && <Quote className="h-5 w-5 text-[#FACC15]" />}
            <h2 className="font-display text-base font-extrabold text-white">
              {activeTool === 'tabungan' && 'Tabungan Target'}
              {activeTool === 'catatan' && 'Catatan yang Berguna'}
              {activeTool === 'sholat' && 'Jadwal Sholat (WIB)'}
              {activeTool === 'alarm' && 'Alarm Jam Digital'}
              {activeTool === 'quotes' && 'Bikin Poster Kata-Kata (Quotes)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-4">
          {/* 1. TABUNGAN TARGET */}
          {activeTool === 'tabungan' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = Number(newGoalTarget.replace(/[^0-9]/g, ''));
                  if (!newGoalTitle.trim() || target <= 0) return;
                  onChangeSavings([
                    {
                      id: `sav-${Date.now()}`,
                      title: newGoalTitle.trim(),
                      targetAmount: target,
                      savedAmount: 0,
                      updatedAt: new Date().toISOString(),
                    },
                    ...savingsGoals,
                  ]);
                  setNewGoalTitle('');
                  setNewGoalTarget('');
                  onNotify('Target tabungan baru ditambahkan.');
                }}
                className="space-y-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-3"
              >
                <p className="text-xs font-bold text-[#FACC15]">Tambah Target Baru</p>
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="Nama target (misal: Beli Motor, Modal Usaha)"
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1000}
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    placeholder="Nominal target (Rp)"
                    className="flex-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="ck-yellow-cta inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {savingsGoals.map((g) => {
                  const pct = Math.min(100, Math.round((g.savedAmount / Math.max(1, g.targetAmount)) * 100));
                  return (
                    <div key={g.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-extrabold text-white">{g.title}</p>
                          <p className="text-[11px] text-slate-400 tabular-nums">
                            {formatRupiah(g.savedAmount)} / {formatRupiah(g.targetAmount)} ({pct}%)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onChangeSavings(savingsGoals.filter((x) => x.id !== g.id))}
                          className="text-rose-400 hover:bg-rose-500/15 rounded-lg p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full rounded-full bg-[#FACC15]" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={depositMap[g.id] || ''}
                          onChange={(e) => setDepositMap((m) => ({ ...m, [g.id]: e.target.value }))}
                          placeholder="Setor nominal Rp..."
                          className="flex-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const add = Number((depositMap[g.id] || '').replace(/[^0-9]/g, ''));
                            if (add <= 0) return;
                            onChangeSavings(
                              savingsGoals.map((x) =>
                                x.id === g.id
                                  ? {
                                      ...x,
                                      savedAmount: x.savedAmount + add,
                                      updatedAt: new Date().toISOString(),
                                    }
                                  : x
                              )
                            );
                            setDepositMap((m) => ({ ...m, [g.id]: '' }));
                            onNotify(`Tabungan bertambah ${formatRupiah(add)}!`);
                          }}
                          className="rounded-lg bg-[#22D3EE] px-3 py-1.5 text-xs font-extrabold text-[#042433] cursor-pointer"
                        >
                          + Setor
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* 2. CATATAN */}
          {activeTool === 'catatan' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteTitle.trim() && !noteBody.trim()) return;
                  onChangeNotes([
                    {
                      id: `note-${Date.now()}`,
                      title: noteTitle.trim() || 'Catatan Baru',
                      body: noteBody.trim(),
                      updatedAt: new Date().toISOString(),
                    },
                    ...notes,
                  ]);
                  setNoteTitle('');
                  setNoteBody('');
                  onNotify('Catatan disimpan.');
                }}
                className="space-y-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-3"
              >
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Judul catatan..."
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs font-bold text-white"
                />
                <textarea
                  rows={3}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Tulis isi catatan di sini..."
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="ck-yellow-cta w-full rounded-lg py-2 text-xs font-extrabold cursor-pointer"
                >
                  Simpan Catatan
                </button>
              </form>

              <div className="space-y-2">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-white">{n.title}</p>
                      <button
                        type="button"
                        onClick={() => onChangeNotes(notes.filter((x) => x.id !== n.id))}
                        className="text-rose-400 hover:bg-rose-500/15 rounded p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-xs text-slate-300 leading-relaxed">
                      {n.body}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 3. JADWAL SHOLAT */}
          {activeTool === 'sholat' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-3">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {prayerRegion.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">{prayerRegion.province}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRegionSearch((s) => !s)}
                  className="ck-cyan-cta shrink-0 rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
                >
                  Pilih Wilayah
                </button>
              </div>

              {showRegionSearch && (
                <div className="space-y-2 rounded-xl border border-[#22D3EE]/40 bg-[#0B1120] p-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={regionQuery}
                      onChange={(e) => setRegionQuery(e.target.value)}
                      placeholder="Cari kota / kecamatan / kabupaten / daerah..."
                      className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] py-2 pl-9 pr-3 text-xs text-white"
                    />
                  </div>
                  {regionErr && <p className="text-[11px] text-amber-300">{regionErr}</p>}
                  <div className="max-h-44 overflow-y-auto thin-scroll space-y-1">
                    {regionResults.map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          onSelectPrayerRegion(reg);
                          setShowRegionSearch(false);
                          onNotify(`Wilayah sholat diubah ke ${reg.name}.`);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-white hover:bg-[#182238] cursor-pointer"
                      >
                        <span className="font-semibold">{reg.name}</span>
                        <span className="text-[10px] text-slate-400">{reg.province}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                {[
                  ['Subuh', prayerTimes.subuh],
                  ['Dzuhur', prayerTimes.dzuhur],
                  ['Ashar', prayerTimes.ashar],
                  ['Maghrib', prayerTimes.maghrib],
                  ['Isya', prayerTimes.isya],
                ].map(([label, time]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-4 py-3"
                  >
                    <span className="text-sm font-bold text-white">{label}</span>
                    <span className="font-mono text-sm font-extrabold text-[#FACC15] tabular-nums">
                      {time} WIB
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-4 py-3">
                <span className="text-xs font-bold text-slate-200">
                  Aktifkan Alarm Sholat Lockscreen
                </span>
                <button
                  type="button"
                  onClick={() => onTogglePrayerAlarm(!prayerAlarmEnabled)}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold cursor-pointer ${
                    prayerAlarmEnabled ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {prayerAlarmEnabled ? 'Nyala' : 'Mati'}
                </button>
              </div>
            </div>
          )}

          {/* 4. ALARM JAM DIGITAL */}
          {activeTool === 'alarm' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#23304D] bg-[#080D18] p-5 text-center">
                <p className="font-mono text-4xl sm:text-5xl font-extrabold tracking-widest text-[#FACC15] tabular-nums">
                  {now.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                  })}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {now.toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-4 py-3">
                <span className="text-xs font-bold text-slate-200">
                  Aktifkan Alarm Jam Digital Lockscreen
                </span>
                <button
                  type="button"
                  onClick={() => onToggleDigitalAlarm(!digitalAlarmEnabled)}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold cursor-pointer ${
                    digitalAlarmEnabled ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {digitalAlarmEnabled ? 'Nyala' : 'Mati'}
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onChangeDigitalAlarms([
                    ...digitalAlarms,
                    {
                      id: `alm-${Date.now()}`,
                      label: newAlarmLabel.trim() || 'Pengingat Harian',
                      time: newAlarmTime,
                      enabled: true,
                      lockscreen: true,
                      repeatDaily: true,
                    },
                  ]);
                  setNewAlarmLabel('');
                  onNotify(`Alarm disetel pukul ${newAlarmTime}.`);
                }}
                className="flex flex-wrap gap-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-3"
              >
                <input
                  type="time"
                  value={newAlarmTime}
                  onChange={(e) => setNewAlarmTime(e.target.value)}
                  className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-2 text-xs font-bold text-[#FACC15]"
                />
                <input
                  type="text"
                  value={newAlarmLabel}
                  onChange={(e) => setNewAlarmLabel(e.target.value)}
                  placeholder="Label alarm..."
                  className="min-w-[120px] flex-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="ck-yellow-cta rounded-lg px-3 py-2 text-xs font-extrabold cursor-pointer"
                >
                  + Alarm
                </button>
              </form>

              <div className="space-y-2">
                {digitalAlarms.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#23304D] bg-[#0B1120] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-mono text-base font-extrabold text-white tabular-nums">
                        {a.time}
                      </p>
                      <p className="text-[11px] text-slate-400">{a.label}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeDigitalAlarms(
                            digitalAlarms.map((x) =>
                              x.id === a.id ? { ...x, enabled: !x.enabled } : x
                            )
                          )
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                          a.enabled ? 'bg-[#FACC15] text-[#080D18]' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {a.enabled ? 'Aktif' : 'Mati'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeDigitalAlarms(digitalAlarms.filter((x) => x.id !== a.id))
                        }
                        className="text-rose-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. BIKIN POSTER KATA-KATA (QUOTES) — 10 Tema Gambar + Ambil Kata-Kata dari TikTok */}
          {activeTool === 'quotes' && (
            <div className="space-y-3">
              {/* Tab Switcher */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuoteTab('template')}
                  className={`rounded-xl py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    quoteTab === 'template'
                      ? 'bg-[#FACC15] text-[#080D18]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  Template 10 Tema
                </button>
                <button
                  type="button"
                  onClick={() => setQuoteTab('tiktok')}
                  className={`rounded-xl py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    quoteTab === 'tiktok'
                      ? 'bg-[#22D3EE] text-[#042433]'
                      : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                  }`}
                >
                  Ambil Kata-Kata dari TikTok
                </button>
              </div>

              {quoteTab === 'tiktok' ? (
                <TikTokQuotesStudio
                  onSendToVideoTemplate={(handoff) => {
                    onClose();
                    onSendToVideoTemplate(handoff);
                  }}
                  onNotify={onNotify}
                />
              ) : (
                <>
                  <div className="mx-auto max-w-[240px] overflow-hidden rounded-xl border border-[#23304D] shadow-lg">
                    <canvas
                      ref={quoteCanvasRef}
                      className="block h-auto w-full"
                      aria-label="Pratinjau Poster Quotes"
                    />
                  </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#FACC15]">Pilih 10 Tema Gambar</p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {QUOTE_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setQuoteTheme(t.id)}
                      className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold truncate cursor-pointer ${
                        quoteTheme === t.id
                          ? 'border-[#FACC15] bg-[#FACC15] text-[#080D18]'
                          : 'border-[#23304D] bg-[#0B1120] text-slate-200 hover:border-[#FACC15]/50'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-200">Tulis Quotes Sendiri</p>
                <textarea
                  rows={2}
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={quoteAuthor}
                  onChange={(e) => setQuoteAuthor(e.target.value)}
                  placeholder="Nama tokoh / penulis..."
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="space-y-2">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {['Semua', 'Warren Buffett', 'Timothy Ronald', 'Gabriel Rey', 'Ardy Hakim', 'Miliarder'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setQuoteFilter(cat)}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          quoteFilter === cat
                            ? 'bg-[#22D3EE] text-[#042433]'
                            : 'bg-[#0B1120] text-slate-300 border border-[#23304D]'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
                <div className="max-h-36 overflow-y-auto thin-scroll space-y-1.5">
                  {PRESET_QUOTES.filter(
                    (q) => quoteFilter === 'Semua' || q.category === quoteFilter
                  ).map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setQuoteText(q.text);
                        setQuoteAuthor(q.author);
                        setQuoteTheme(q.recommendedTheme);
                      }}
                      className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5 text-left hover:border-[#FACC15] cursor-pointer"
                    >
                      <p className="text-[11px] font-semibold text-white leading-snug">
                        &ldquo;{q.text}&rdquo;
                      </p>
                      <p className="mt-1 text-[10px] text-[#FACC15] font-bold">{q.author}</p>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleDownloadQuote()}
                className="ck-yellow-cta inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download Poster Quotes HD
              </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LockscreenAlarmOverlay({
  alert,
  onDismiss,
}: {
  alert: ActiveAlarmAlert | null;
  onDismiss: () => void;
}) {
  if (!alert) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050814]/95 p-6 backdrop-blur-xl"
    >
      <div className="w-full max-w-sm rounded-3xl border-2 border-[#FACC15] bg-[#10182B] p-6 text-center shadow-2xl space-y-4">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FACC15] text-[#080D18]">
          <BellRing className="h-8 w-8" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#22D3EE]">
            {alert.kind === 'sholat' ? 'Waktu Sholat Tiba' : 'Alarm Lockscreen'}
          </p>
          <p className="mt-1 font-mono text-4xl font-extrabold text-[#FACC15] tabular-nums">
            {alert.time}
          </p>
          <h2 className="mt-2 font-display text-xl font-extrabold text-white">
            {alert.title}
          </h2>
          <p className="mt-1 text-xs text-slate-300">{alert.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="ck-yellow-cta w-full rounded-2xl py-3 text-sm font-extrabold cursor-pointer"
        >
          Matikan Alarm
        </button>
      </div>
    </div>
  );
}
