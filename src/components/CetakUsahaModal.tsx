import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Calendar,
  Copy,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah } from '../utils/imageCompress';

const STOCK_KEY = 'cetakkilat_stock_v1';
const INVOICE_KEY = 'cetakkilat_invoices_v1';
const SCHEDULE_KEY = 'cetakkilat_tiktok_sched_v1';
const POINTS_KEY = 'cetakkilat_loyalty_points_v1';

const OWNER_WA = '6285177919427';

interface StockItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  minQty: number;
}

interface InvoiceRecord {
  code: string;
  customer: string;
  wa: string;
  item: string;
  total: number;
  dp: number;
  status: 'LUNAS' | 'BELUM LUNAS';
  orderStatus: 'Antrian' | 'Proses' | 'Selesai' | 'Siap Ambil';
  date: string;
}

const DEFAULT_STOCK: StockItem[] = [
  { id: 's1', name: 'Bahan Banner Flexy', qty: 18, unit: 'm²', minQty: 10 },
  { id: 's2', name: 'Stiker Vinyl / Chromo', qty: 7, unit: 'lbr', minQty: 10 },
  { id: 's3', name: 'Kertas Art Paper A3+', qty: 45, unit: 'lbr', minQty: 20 },
  { id: 's4', name: 'Tinta Cyan/Magenta/Yellow', qty: 4, unit: 'botol', minQty: 4 },
  { id: 's5', name: 'Laminasi Doff/Glossy', qty: 12, unit: 'lbr', minQty: 8 },
  { id: 's6', name: 'Mata Ayam Banner', qty: 120, unit: 'pcs', minQty: 50 },
  { id: 's7', name: 'Kaos Polos Cotton', qty: 9, unit: 'pcs', minQty: 5 },
];

const DEFAULT_INVOICES: InvoiceRecord[] = [
  {
    code: 'CK-0001',
    customer: 'Warung Bakso Berkah',
    wa: '6285177919427',
    item: 'Banner 200x100 + Finishing Mata Ayam',
    total: 65000,
    dp: 65000,
    status: 'LUNAS',
    orderStatus: 'Siap Ambil',
    date: 'Hari ini',
  },
  {
    code: 'CK-0002',
    customer: 'Nabila Putri',
    wa: '6285177919427',
    item: 'Undangan Ulang Tahun A4 (20 lbr)',
    total: 80000,
    dp: 40000,
    status: 'BELUM LUNAS',
    orderStatus: 'Proses',
    date: 'Hari ini',
  },
];

const PRODUCT_PRICES: Record<string, { label: string; base: number; unit: string }> = {
  banner: { label: 'Banner', base: 25000, unit: 'm²' },
  stiker: { label: 'Stiker', base: 12000, unit: 'lbr A3' },
  brosur: { label: 'Brosur', base: 1500, unit: 'lbr' },
  undangan: { label: 'Undangan', base: 3000, unit: 'pcs' },
  kartu_nama: { label: 'Kartu Nama', base: 35000, unit: 'box' },
  poster: { label: 'Poster A3+', base: 15000, unit: 'lbr' },
  foto: { label: 'Pas Foto', base: 10000, unit: 'paket' },
  id: { label: 'ID Card', base: 18000, unit: 'pcs' },
  sertifikat: { label: 'Sertifikat', base: 8000, unit: 'lbr' },
  kaos: { label: 'Kaos Sablon', base: 85000, unit: 'pcs' },
};

const DAYS_7 = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export function CetakUsahaModal({
  open,
  initialTab = 'kalkulator',
  onClose,
  onNotify,
}: {
  open: boolean;
  initialTab?: 'kalkulator' | 'invoice' | 'stok' | 'lacak' | 'konten';
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [product, setProduct] = useState('banner');
  const [qty, setQty] = useState('2');
  const [materialAdd, setMaterialAdd] = useState('0');
  const [finishAdd, setFinishAdd] = useState('5000');
  const [kilat, setKilat] = useState(false);
  const [dpPercent, setDpPercent] = useState('50');
  const [custName, setCustName] = useState('');
  const [custWa, setCustWa] = useState('');
  const [priceOverride, setPriceOverride] = useState('');

  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => {
    try {
      const r = localStorage.getItem(INVOICE_KEY);
      return r ? JSON.parse(r) : DEFAULT_INVOICES;
    } catch {
      return DEFAULT_INVOICES;
    }
  });
  const [stock, setStock] = useState<StockItem[]>(() => {
    try {
      const r = localStorage.getItem(STOCK_KEY);
      return r ? JSON.parse(r) : DEFAULT_STOCK;
    } catch {
      return DEFAULT_STOCK;
    }
  });
  const [points, setPoints] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(POINTS_KEY) || '120');
    } catch {
      return 120;
    }
  });
  const [trackCode, setTrackCode] = useState('CK-0001');
  const [captionTopic, setCaptionTopic] = useState('Banner Promo Bakso');
  const [schedule, setSchedule] = useState<Record<string, string>>(() => {
    try {
      const r = localStorage.getItem(SCHEDULE_KEY);
      return r ? JSON.parse(r) : { Senin: '19:30 Promo Banner', Rabu: '12:00 Tips Desain', Jumat: '20:00 Poster Quotes' };
    } catch {
      return {};
    }
  });

  const calc = useMemo(() => {
    const unitBase = priceOverride ? Math.max(0, Number(priceOverride)) : PRODUCT_PRICES[product].base;
    const n = Math.max(1, Number(qty) || 1);
    const mat = Math.max(0, Number(materialAdd) || 0);
    const fin = Math.max(0, Number(finishAdd) || 0);
    const subtotal = n * (unitBase + mat) + fin;
    const kilatFee = kilat ? Math.round(subtotal * 0.25) : 0;
    const total = subtotal + kilatFee;
    const dp = Math.round((total * (Number(dpPercent) || 50)) / 100);
    return { total, dp, sisa: Math.max(0, total - dp), kilatFee };
  }, [product, qty, materialAdd, finishAdd, kilat, dpPercent, priceOverride]);

  if (!open) return null;

  const saveInvoices = (next: InvoiceRecord[]) => {
    setInvoices(next);
    try {
      localStorage.setItem(INVOICE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveStock = (next: StockItem[]) => {
    setStock(next);
    try {
      localStorage.setItem(STOCK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCreateInvoice = () => {
    const nextNum = String(invoices.length + 1).padStart(4, '0');
    const code = `CK-${nextNum}`;
    const rec: InvoiceRecord = {
      code,
      customer: custName.trim() || 'Pelanggan CetakKilat',
      wa: (custWa || OWNER_WA).replace(/[^0-9]/g, ''),
      item: `${PRODUCT_PRICES[product].label} × ${qty}${kilat ? ' (Kilat)' : ''}`,
      total: calc.total,
      dp: calc.dp,
      status: calc.sisa === 0 ? 'LUNAS' : 'BELUM LUNAS',
      orderStatus: 'Antrian',
      date: new Date().toLocaleDateString('id-ID'),
    };
    saveInvoices([rec, ...invoices]);
    const nextPts = points + 10;
    setPoints(nextPts);
    localStorage.setItem(POINTS_KEY, String(nextPts));
    setTab('invoice');
    onNotify(`Invoice ${code} dibuat (+10 poin loyalitas)!`);
  };

  const handleDownloadInvoicePng = (inv: InvoiceRecord) => {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 900;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#080D18';
    ctx.fillRect(0, 0, c.width, 130);
    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('⚡ CetakKilat', 42, 74);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '20px sans-serif';
    ctx.fillText('Invoice Resmi · WA 085177919427 · cetakkilat.netlify.app', 42, 108);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`INVOICE ${inv.code}`, 42, 195);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(`Tanggal : ${inv.date}`, 42, 240);
    ctx.fillText(`Pelanggan: ${inv.customer}`, 42, 280);
    ctx.fillText(`Pesanan  : ${inv.item}`, 42, 330);
    ctx.fillText(`Status   : ${inv.orderStatus}`, 42, 375);

    ctx.strokeStyle = '#CBD5E1';
    ctx.strokeRect(42, 420, 636, 170);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Total  : ${formatRupiah(inv.total)}`, 68, 470);
    ctx.fillText(`DP     : ${formatRupiah(inv.dp)}`, 68, 515);
    ctx.fillText(`Sisa   : ${formatRupiah(Math.max(0, inv.total - inv.dp))}`, 68, 560);

    // Stamp LUNAS / BELUM LUNAS
    ctx.save();
    ctx.translate(490, 690);
    ctx.rotate(-0.18);
    ctx.strokeStyle = inv.status === 'LUNAS' ? '#16A34A' : '#DC2626';
    ctx.lineWidth = 6;
    ctx.strokeRect(-140, -45, 280, 90);
    ctx.fillStyle = inv.status === 'LUNAS' ? '#16A34A' : '#DC2626';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(inv.status, 0, 14);
    ctx.restore();

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `invoice-${inv.code}.png`;
    a.click();
    onNotify(`Invoice ${inv.code} diunduh (PNG).`);
  };

  const handleExportStockCsv = () => {
    const csv = ['Nama,Jumlah,Satuan,Minimum', ...stock.map((s) => `${s.name},${s.qty},${s.unit},${s.minQty}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stok-cetakkilat.csv';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Data stok diexport ke CSV.');
  };

  const foundOrder = invoices.find((x) => x.code.toLowerCase() === trackCode.trim().toLowerCase());
  const generatedCaption = `🔥 ${captionTopic}!\nHasil tajam HD siap cetak di CetakKilat ⚡\nPesan cepat via WA: 085177919427\n\n#cetakkilat #desainposter #cetakbanner #umkmindonesia #fyp #posterquotes`;

  return (
    <div className="fixed inset-0 z-[94] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#23304D] bg-[#0D1526] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23304D] px-4 py-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-white flex items-center gap-2">
              <Calculator className="h-4 w-4 text-[#FACC15]" />
              Usaha Cetak, Invoice &amp; Stok
            </h2>
            <p className="text-[11px] text-slate-400">
              WA Owner: <strong className="text-emerald-400">085177919427</strong> · Poin Loyalitas: <strong className="text-[#FACC15]">{points}</strong>
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-[#23304D] bg-[#131B2E] p-1.5 text-slate-300 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 border-b border-[#23304D] bg-[#080D18] p-2 text-[11px]">
          {[
            { id: 'kalkulator', label: 'Kalkulator' },
            { id: 'invoice', label: 'Invoice CK' },
            { id: 'stok', label: 'Stok' },
            { id: 'lacak', label: 'Lacak' },
            { id: 'konten', label: 'AI TikTok' },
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
          {tab === 'kalkulator' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Produk</span>
                  <select value={product} onChange={(e) => setProduct(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white">
                    {Object.entries(PRODUCT_PRICES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label} ({formatRupiah(v.base)})</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Jumlah ({PRODUCT_PRICES[product].unit})</span>
                  <input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Harga Owner (Opsional)</span>
                  <input type="number" value={priceOverride} onChange={(e) => setPriceOverride(e.target.value)} placeholder={`${PRODUCT_PRICES[product].base}`} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Tambah Bahan (Rp)</span>
                  <input type="number" value={materialAdd} onChange={(e) => setMaterialAdd(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Finishing (Rp)</span>
                  <input type="number" value={finishAdd} onChange={(e) => setFinishAdd(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">DP (%)</span>
                  <input type="number" min={0} max={100} value={dpPercent} onChange={(e) => setDpPercent(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                </label>
              </div>

              <label className="flex items-center gap-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5 cursor-pointer">
                <input type="checkbox" checked={kilat} onChange={(e) => setKilat(e.target.checked)} className="h-4 w-4 accent-[#FACC15]" />
                <span className="font-bold text-white">Layanan Kilat (+25% selesai prioritas)</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Nama pelanggan..." className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
                <input value={custWa} onChange={(e) => setCustWa(e.target.value)} placeholder="No. WA pelanggan..." className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2 text-white" />
              </div>

              <div className="rounded-2xl border border-[#FACC15]/40 bg-[#0B1120] p-3.5 grid grid-cols-3 gap-2 text-center tabular-nums">
                <div>
                  <p className="text-[10px] text-slate-400">Total</p>
                  <p className="font-display text-base font-extrabold text-[#FACC15]">{formatRupiah(calc.total)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">DP ({dpPercent}%)</p>
                  <p className="font-display text-base font-extrabold text-[#22D3EE]">{formatRupiah(calc.dp)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Sisa</p>
                  <p className="font-display text-base font-extrabold text-white">{formatRupiah(calc.sisa)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={handleCreateInvoice} className="ck-yellow-cta rounded-xl py-2.5 font-extrabold cursor-pointer">
                  Buat Invoice CK
                </button>
                <a
                  href={`https://wa.me/${OWNER_WA}?text=${encodeURIComponent(`Halo Owner CetakKilat, saya mau pesan ${PRODUCT_PRICES[product].label} x${qty}${kilat ? ' (Kilat)' : ''}. Total estimasi ${formatRupiah(calc.total)}, DP ${formatRupiah(calc.dp)}. Nama: ${custName || '-'}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 font-extrabold text-[#052E16]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Pesan via WA Owner
                </a>
              </div>
            </div>
          )}

          {tab === 'invoice' && (
            <div className="space-y-2.5">
              {invoices.map((inv) => {
                const sisa = Math.max(0, inv.total - inv.dp);
                return (
                  <div key={inv.code} className="rounded-2xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono font-extrabold text-[#FACC15]">{inv.code} · {inv.customer}</p>
                        <p className="text-[11px] text-slate-300">{inv.item}</p>
                      </div>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${inv.status === 'LUNAS' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                        {inv.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] tabular-nums text-slate-200">
                      <span>Total: <strong>{formatRupiah(inv.total)}</strong></span>
                      <span>DP: <strong>{formatRupiah(inv.dp)}</strong></span>
                      <span>Sisa: <strong>{formatRupiah(sisa)}</strong></span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <select
                        value={inv.orderStatus}
                        onChange={(e) => {
                          const nextStatus = e.target.value as InvoiceRecord['orderStatus'];
                          saveInvoices(invoices.map((x) => (x.code === inv.code ? { ...x, orderStatus: nextStatus } : x)));
                          if (nextStatus === 'Proses') {
                            saveStock(stock.map((s, idx) => (idx === 0 ? { ...s, qty: Math.max(0, s.qty - 1) } : s)));
                            onNotify('Status Proses: stok bahan berkurang otomatis (-1).');
                          }
                        }}
                        className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] font-bold text-white"
                      >
                        {(['Antrian', 'Proses', 'Selesai', 'Siap Ambil'] as const).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          saveInvoices(
                            invoices.map((x) =>
                              x.code === inv.code
                                ? { ...x, status: x.status === 'LUNAS' ? 'BELUM LUNAS' : 'LUNAS', dp: x.status === 'LUNAS' ? Math.round(x.total / 2) : x.total }
                                : x
                            )
                          )
                        }
                        className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] font-bold text-[#FACC15] cursor-pointer"
                      >
                        Toggle Lunas
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoicePng(inv)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#22D3EE] px-2.5 py-1 text-[10px] font-extrabold text-[#042433] cursor-pointer"
                      >
                        <Download className="h-3 w-3" /> PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#23304D] px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
                      >
                        <Printer className="h-3 w-3" /> PDF
                      </button>
                      <a
                        href={`https://wa.me/${OWNER_WA}?text=${encodeURIComponent(`Invoice ${inv.code} (${inv.customer}): ${inv.item}. Total ${formatRupiah(inv.total)}, Status ${inv.status}, Progres ${inv.orderStatus}.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-[#052E16]"
                      >
                        <MessageCircle className="h-3 w-3" /> WA
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'stok' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-[#22D3EE]" /> Stok Bahan Percetakan
                </p>
                <button type="button" onClick={handleExportStockCsv} className="inline-flex items-center gap-1 rounded-lg bg-[#22D3EE] px-2.5 py-1 text-[10px] font-extrabold text-[#042433] cursor-pointer">
                  <FileSpreadsheet className="h-3 w-3" /> Export CSV
                </button>
              </div>
              {stock.map((s) => {
                const low = s.qty <= s.minQty;
                return (
                  <div key={s.id} className={`flex items-center justify-between rounded-xl border p-2.5 ${low ? 'border-rose-500/50 bg-rose-500/10' : 'border-[#23304D] bg-[#0B1120]'}`}>
                    <div>
                      <p className="font-bold text-white flex items-center gap-1.5">
                        {s.name}
                        {low && <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />}
                      </p>
                      <p className="text-[10px] text-slate-400">Minimum: {s.minQty} {s.unit} {low ? '· Stok menipis!' : ''}</p>
                    </div>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <button type="button" onClick={() => saveStock(stock.map((x) => (x.id === s.id ? { ...x, qty: Math.max(0, x.qty - 1) } : x)))} className="rounded bg-[#131B2E] px-2 py-1 font-bold cursor-pointer">-</button>
                      <span className="w-14 text-center font-extrabold text-[#FACC15]">{s.qty} {s.unit}</span>
                      <button type="button" onClick={() => saveStock(stock.map((x) => (x.id === s.id ? { ...x, qty: x.qty + 1 } : x)))} className="rounded bg-[#131B2E] px-2 py-1 font-bold cursor-pointer">+</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'lacak' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input value={trackCode} onChange={(e) => setTrackCode(e.target.value)} placeholder="Masukkan kode (mis. CK-0001)" className="flex-1 rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white font-mono" />
                <button type="button" className="ck-yellow-cta inline-flex items-center gap-1 rounded-xl px-4 font-extrabold cursor-pointer">
                  <Search className="h-4 w-4" /> Cek
                </button>
              </div>
              {foundOrder ? (
                <div className="rounded-2xl border border-[#22D3EE]/40 bg-[#0B1120] p-4 space-y-3">
                  <p className="font-mono text-sm font-extrabold text-[#FACC15]">{foundOrder.code} · {foundOrder.customer}</p>
                  <p className="text-slate-300">{foundOrder.item}</p>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                    {(['Antrian', 'Proses', 'Selesai', 'Siap Ambil'] as const).map((step, idx) => {
                      const curIdx = ['Antrian', 'Proses', 'Selesai', 'Siap Ambil'].indexOf(foundOrder.orderStatus);
                      const done = idx <= curIdx;
                      return (
                        <div key={step} className={`rounded-lg py-2 font-extrabold ${done ? 'bg-emerald-500 text-[#052E16]' : 'bg-[#131B2E] text-slate-400'}`}>
                          {step}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-center text-slate-400 py-4">Kode tidak ditemukan. Coba CK-0001 atau CK-0002.</p>
              )}
              <div className="rounded-2xl border border-[#FACC15]/30 bg-[#FACC15]/10 p-3 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-[#FACC15]">Poin Loyalitas Kamu: {points}</p>
                  <p className="text-[10px] text-slate-200">Tukar 100 poin = diskon cetak Rp10.000!</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (points < 100) {
                      onNotify('Poin belum cukup (minimal 100 poin).');
                      return;
                    }
                    const next = points - 100;
                    setPoints(next);
                    localStorage.setItem(POINTS_KEY, String(next));
                    onNotify('Berhasil tukar 100 poin jadi diskon Rp10.000!');
                  }}
                  className="ck-yellow-cta rounded-xl px-3 py-2 text-[11px] font-extrabold cursor-pointer"
                >
                  Tukar Poin
                </button>
              </div>
            </div>
          )}

          {tab === 'konten' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
                <p className="font-extrabold text-[#FACC15] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" /> Generator Caption &amp; Hashtag TikTok
                </p>
                <input value={captionTopic} onChange={(e) => setCaptionTopic(e.target.value)} className="w-full rounded-xl border border-[#23304D] bg-[#131B2E] px-3 py-2 text-white" />
                <pre className="whitespace-pre-wrap rounded-xl bg-[#131B2E] p-2.5 text-[11px] text-slate-200 font-sans">{generatedCaption}</pre>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(generatedCaption);
                    onNotify('Caption & hashtag disalin!');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#22D3EE] px-3 py-2 font-extrabold text-[#042433] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" /> Salin Caption
                </button>
              </div>

              <div className="rounded-2xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
                <p className="font-extrabold text-white flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#22D3EE]" /> Jadwal Posting 7 Hari (Jam Rame 12:00 / 19:30)
                </p>
                {DAYS_7.map((d) => (
                  <div key={d} className="flex items-center gap-2">
                    <span className="w-16 font-bold text-[#FACC15]">{d}</span>
                    <input
                      value={schedule[d] || ''}
                      onChange={(e) => {
                        const next = { ...schedule, [d]: e.target.value };
                        setSchedule(next);
                        localStorage.setItem(SCHEDULE_KEY, JSON.stringify(next));
                      }}
                      placeholder="Rencana konten..."
                      className="flex-1 rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-[11px] text-white"
                    />
                    {schedule[d] && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...schedule };
                          delete next[d];
                          setSchedule(next);
                          localStorage.setItem(SCHEDULE_KEY, JSON.stringify(next));
                        }}
                        className="text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNotify('Tersimpan otomatis di perangkat!')}
                className="inline-flex items-center gap-1 text-[11px] text-emerald-400 cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Semua jadwal otomatis tersimpan offline.
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CetakUsahaModal;
