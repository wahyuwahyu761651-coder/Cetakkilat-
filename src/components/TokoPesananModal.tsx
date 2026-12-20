import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Plus,
  Printer,
  Share2,
  Star,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah } from '../utils/imageCompress';

type OrderStatus = 'Masuk' | 'Dikerjakan' | 'Selesai' | 'Terkirim';
type PaymentStatus = 'Belum Bayar' | 'DP' | 'Lunas';
type StoreStatus = 'Buka' | 'Tutup' | 'Istirahat';

interface PartnerItem {
  id: string;
  name: string;
  whatsapp: string;
  address: string;
  baseCost: number;
}

interface PrintOrderItem {
  id: string;
  queueNo: number;
  customerName: string;
  whatsapp: string;
  type: string;
  size: string;
  note: string;
  totalPrice: number;
  dpPaid: number;
  partnerCost: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  revisionsUsed: number;
  deadline: string;
}

interface TokoStoreState {
  storeName: string;
  whatsapp: string;
  address: string;
  hours: string;
  status: StoreStatus;
  role: 'Owner' | 'Karyawan' | 'Pelanggan';
  partners: PartnerItem[];
  orders: PrintOrderItem[];
}

const TOKO_KEY = 'cetakkilat_toko_state_v1';

const DEFAULT_TOKO: TokoStoreState = {
  storeName: 'CetakKilat Desain Studio',
  whatsapp: '6285177919427',
  address: 'Jualan File Siap Cetak · Kirim ke Mitra / Cetak Sendiri',
  hours: '08:00 – 21:00 WIB',
  status: 'Buka',
  role: 'Owner',
  partners: [
    {
      id: 'p1',
      name: 'Mitra Percetakan Kilat Jaya',
      whatsapp: '628111222333',
      address: 'Jl. Sudirman No. 45',
      baseCost: 12000,
    },
  ],
  orders: [
    {
      id: 'o1',
      queueNo: 101,
      customerName: 'Raka Pratama',
      whatsapp: '6285678901234',
      type: 'Poster Promo Toko',
      size: 'A3',
      note: 'Warna kuning-navy, garis potong aman',
      totalPrice: 35000,
      dpPaid: 35000,
      partnerCost: 15000,
      paymentStatus: 'Lunas',
      orderStatus: 'Selesai',
      revisionsUsed: 1,
      deadline: 'Besok 14:00',
    },
    {
      id: 'o2',
      queueNo: 102,
      customerName: 'Siti Aisyah',
      whatsapp: '6287712345678',
      type: 'Undangan Ulang Tahun',
      size: 'A4',
      note: 'Tema elegan emas biru',
      totalPrice: 50000,
      dpPaid: 25000,
      partnerCost: 18000,
      paymentStatus: 'DP',
      orderStatus: 'Dikerjakan',
      revisionsUsed: 0,
      deadline: '2 Hari lagi',
    },
  ],
};

function loadToko(): TokoStoreState {
  try {
    const raw = localStorage.getItem(TOKO_KEY);
    if (!raw) return DEFAULT_TOKO;
    return { ...DEFAULT_TOKO, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_TOKO;
  }
}

function saveToko(state: TokoStoreState) {
  try {
    localStorage.setItem(TOKO_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const TESTIMONIALS = [
  { name: 'Dina · UMKM Kopi', stars: 5, text: 'Desain menu kopi rapi banget, langsung saya cetak di percetakan terdekat!' },
  { name: 'Budi · Toko Sepatu', stars: 5, text: 'Poster promo cepat jadi, file HD tajam tanpa pecah.' },
  { name: 'Nia · Event Wisuda', stars: 5, text: 'Undangan digital + cetak beres dalam sehari. Mantap!' },
];

export function TokoPesananModal({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [toko, setToko] = useState<TokoStoreState>(() => loadToko());
  const [tab, setTab] = useState<'antrian' | 'mitra' | 'pesan' | 'toko'>('antrian');

  // New Order Form
  const [custName, setCustName] = useState('');
  const [custWa, setCustWa] = useState('');
  const [ordType, setOrdType] = useState('Poster Promo');
  const [ordSize, setOrdSize] = useState('A4');
  const [ordNote, setOrdNote] = useState('');
  const [ordPrice, setOrdPrice] = useState('35000');
  const [ordAgreed, setOrdAgreed] = useState(true);

  // New Partner Form
  const [pName, setPName] = useState('');
  const [pWa, setPWa] = useState('');
  const [pAddr, setPAddr] = useState('');
  const [pCost, setPCost] = useState('12000');

  const updateToko = (next: TokoStoreState) => {
    setToko(next);
    saveToko(next);
  };

  const profitSummary = useMemo(() => {
    const revenue = toko.orders.reduce((s, o) => s + o.totalPrice, 0);
    const modal = toko.orders.reduce((s, o) => s + o.partnerCost, 0);
    return { revenue, modal, profit: revenue - modal };
  }, [toko.orders]);

  if (!open) return null;

  const cleanWa = (num: string) => num.replace(/[^0-9]/g, '');

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
    >
      <div className="ck-card flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#23304D] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Toko &amp; Pesanan (Tanpa Printer)
              </h2>
              <p className="text-[11px] text-slate-400">
                Status: <strong className="text-[#FACC15]">{toko.status}</strong> · Peran: {toko.role}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 border-b border-[#23304D] bg-[#0B1120] p-2 text-[11px]">
          {[
            { id: 'antrian' as const, label: 'Antrian' },
            { id: 'pesan' as const, label: 'Form Pesan' },
            { id: 'mitra' as const, label: 'Mitra Cetak' },
            { id: 'toko' as const, label: 'Atur Toko' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg py-2 font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-[#FACC15] text-[#080D18]' : 'text-slate-300 hover:bg-[#131B2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-3 text-xs">
          {tab === 'antrian' && (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5">
                  <p className="text-[10px] text-slate-400">Omzet</p>
                  <p className="font-extrabold text-[#FACC15]">{formatRupiah(profitSummary.revenue)}</p>
                </div>
                <div className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5">
                  <p className="text-[10px] text-slate-400">Modal Mitra</p>
                  <p className="font-extrabold text-white">{formatRupiah(profitSummary.modal)}</p>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                  <p className="text-[10px] text-emerald-300">Untung Bersih</p>
                  <p className="font-extrabold text-emerald-300">{formatRupiah(profitSummary.profit)}</p>
                </div>
              </div>

              {toko.orders.map((ord) => {
                const sisa = Math.max(0, ord.totalPrice - ord.dpPaid);
                const waText = encodeURIComponent(
                  `Halo ${ord.customerName}, status pesanan #${ord.queueNo} (${ord.type} ${ord.size}): ${ord.orderStatus}. Pembayaran: ${ord.paymentStatus}${sisa > 0 ? ` (Sisa ${formatRupiah(sisa)})` : ''}. — ${toko.storeName}`
                );
                return (
                  <div key={ord.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-white">
                          #{ord.queueNo} · {ord.customerName}
                        </p>
                        <p className="text-[11px] text-[#22D3EE]">
                          {ord.type} ({ord.size}) · Deadline: {ord.deadline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateToko({ ...toko, orders: toko.orders.filter((x) => x.id !== ord.id) })}
                        className="text-rose-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300">{ord.note}</p>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) =>
                          updateToko({
                            ...toko,
                            orders: toko.orders.map((x) =>
                              x.id === ord.id ? { ...x, orderStatus: e.target.value as OrderStatus } : x
                            ),
                          })
                        }
                        className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] font-bold text-white"
                      >
                        {(['Masuk', 'Dikerjakan', 'Selesai', 'Terkirim'] as OrderStatus[]).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) =>
                          updateToko({
                            ...toko,
                            orders: toko.orders.map((x) =>
                              x.id === ord.id
                                ? {
                                    ...x,
                                    paymentStatus: e.target.value as PaymentStatus,
                                    dpPaid: e.target.value === 'Lunas' ? x.totalPrice : x.dpPaid,
                                  }
                                : x
                            ),
                          })
                        }
                        className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] font-bold text-[#FACC15]"
                      >
                        {(['Belum Bayar', 'DP', 'Lunas'] as PaymentStatus[]).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateToko({
                            ...toko,
                            orders: toko.orders.map((x) =>
                              x.id === ord.id ? { ...x, revisionsUsed: x.revisionsUsed + 1 } : x
                            ),
                          })
                        }
                        className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                      >
                        Revisi {ord.revisionsUsed}/2 {ord.revisionsUsed >= 2 ? '(Berbayar)' : '(Gratis)'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-slate-400">
                        File bersih: {ord.paymentStatus === 'Lunas' ? '✅ Terbuka' : '🔒 Terkunci sampai Lunas'}
                      </span>
                      <a
                        href={`https://wa.me/${cleanWa(ord.whatsapp)}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-[#052E16]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        Kirim WA
                      </a>
                    </div>
                  </div>
                );
              })}

              {/* Ready-to-sell Testimonials */}
              <div className="pt-2 space-y-1.5">
                <p className="font-extrabold text-[#FACC15]">Testimoni Pelanggan (Siap Ganti)</p>
                {TESTIMONIALS.map((tm, i) => (
                  <div key={i} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5">
                    <div className="flex items-center gap-1 text-[#FACC15]">
                      {Array.from({ length: tm.stars }).map((_, k) => (
                        <Star key={k} className="h-3 w-3 fill-[#FACC15]" />
                      ))}
                      <span className="ml-1 text-[10px] font-bold text-white">{tm.name}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">{tm.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'pesan' && (
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-white">Form Pesanan Desain Baru</p>
              <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Nama pelanggan..." className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              <input value={custWa} onChange={(e) => setCustWa(e.target.value)} placeholder="No. WhatsApp (628...)" className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              <div className="grid grid-cols-2 gap-2">
                <input value={ordType} onChange={(e) => setOrdType(e.target.value)} placeholder="Jenis (Poster/Banner/Undangan)" className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
                <input value={ordSize} onChange={(e) => setOrdSize(e.target.value)} placeholder="Ukuran (A4/F4/A3)" className="rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              </div>
              <input type="number" value={ordPrice} onChange={(e) => setOrdPrice(e.target.value)} placeholder="Total Harga (Rp)" className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              <textarea rows={2} value={ordNote} onChange={(e) => setOrdNote(e.target.value)} placeholder="Tulisan, warna, deadline, catatan..." className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              <label className="flex items-center gap-2 text-[11px] text-slate-300">
                <input type="checkbox" checked={ordAgreed} onChange={(e) => setOrdAgreed(e.target.checked)} />
                Setuju: Revisi gratis 2×, revisi ke-3+ berbayar. File bersih dibuka setelah Lunas.
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!ordAgreed) {
                    onNotify('Centang persetujuan aturan revisi terlebih dahulu.');
                    return;
                  }
                  const nextNo = Math.max(100, ...toko.orders.map((o) => o.queueNo)) + 1;
                  const newOrd: PrintOrderItem = {
                    id: `o-${Date.now()}`,
                    queueNo: nextNo,
                    customerName: custName.trim() || 'Pelanggan Baru',
                    whatsapp: custWa.trim() || toko.whatsapp,
                    type: ordType,
                    size: ordSize,
                    note: ordNote,
                    totalPrice: Number(ordPrice) || 35000,
                    dpPaid: 0,
                    partnerCost: 12000,
                    paymentStatus: 'Belum Bayar',
                    orderStatus: 'Masuk',
                    revisionsUsed: 0,
                    deadline: 'Sesuai antrian',
                  };
                  updateToko({ ...toko, orders: [newOrd, ...toko.orders] });
                  setCustName('');
                  setOrdNote('');
                  setTab('antrian');
                  onNotify(`Pesanan #${nextNo} masuk antrian!`);
                }}
                className="ck-yellow-cta w-full rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
              >
                Simpan ke Antrian Pesanan
              </button>
            </div>
          )}

          {tab === 'mitra' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-300">
                Owner tidak perlu punya printer! Kirim file siap cetak &amp; rincian ke WhatsApp mitra percetakan.
              </p>
              <div className="space-y-2 rounded-xl border border-[#23304D] bg-[#0B1120] p-3">
                <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Nama mitra percetakan..." className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-white" />
                <div className="grid grid-cols-2 gap-2">
                  <input value={pWa} onChange={(e) => setPWa(e.target.value)} placeholder="WhatsApp mitra" className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-white" />
                  <input type="number" value={pCost} onChange={(e) => setPCost(e.target.value)} placeholder="Harga modal cetak" className="rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-white" />
                </div>
                <input value={pAddr} onChange={(e) => setPAddr(e.target.value)} placeholder="Alamat mitra..." className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-2.5 py-1.5 text-white" />
                <button
                  type="button"
                  onClick={() => {
                    if (!pName.trim()) return;
                    updateToko({
                      ...toko,
                      partners: [
                        { id: `p-${Date.now()}`, name: pName.trim(), whatsapp: pWa, address: pAddr, baseCost: Number(pCost) || 10000 },
                        ...toko.partners,
                      ],
                    });
                    setPName('');
                    setPWa('');
                    setPAddr('');
                    onNotify('Mitra percetakan ditambahkan.');
                  }}
                  className="ck-cyan-cta inline-flex w-full items-center justify-center gap-1 rounded-lg py-2 font-extrabold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Mitra
                </button>
              </div>

              {toko.partners.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-extrabold text-white truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{p.address} · Modal {formatRupiah(p.baseCost)}</p>
                  </div>
                  <a
                    href={`https://wa.me/${cleanWa(p.whatsapp)}?text=${encodeURIComponent(`Halo ${p.name}, saya dari ${toko.storeName} ingin kirim file siap cetak.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[10px] font-extrabold text-[#052E16]"
                  >
                    <Printer className="h-3 w-3" />
                    WA Mitra
                  </a>
                </div>
              ))}
            </div>
          )}

          {tab === 'toko' && (
            <div className="space-y-2.5">
              <label className="block">
                <span className="text-[11px] text-slate-400">Nama Toko</span>
                <input value={toko.storeName} onChange={(e) => updateToko({ ...toko, storeName: e.target.value })} className="mt-1 w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white font-bold" />
              </label>
              <label className="block">
                <span className="text-[11px] text-slate-400">WhatsApp Bisnis</span>
                <input value={toko.whatsapp} onChange={(e) => updateToko({ ...toko, whatsapp: e.target.value })} className="mt-1 w-full rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2 text-white" />
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Buka', 'Tutup', 'Istirahat'] as StoreStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateToko({ ...toko, status: st })}
                    className={`rounded-xl py-2 font-extrabold cursor-pointer ${
                      toko.status === st ? 'bg-[#FACC15] text-[#080D18]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Owner', 'Karyawan', 'Pelanggan'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => updateToko({ ...toko, role: r })}
                    className={`rounded-xl py-1.5 font-bold cursor-pointer ${
                      toko.role === r ? 'bg-[#22D3EE] text-[#042433]' : 'border border-[#23304D] bg-[#0B1120] text-slate-300'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const shareUrl = `https://cetakkilat.netlify.app/?katalog=${encodeURIComponent(toko.storeName)}`;
                  try {
                    await navigator.clipboard.writeText(shareUrl);
                    onNotify('Link katalog publik disalin! Siap bagikan ke WA / TikTok.');
                  } catch {
                    onNotify('Link katalog siap dibagikan.');
                  }
                }}
                className="ck-yellow-cta inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                Salin 1 Link Katalog Publik
              </button>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Tersimpan otomatis di perangkat ini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
