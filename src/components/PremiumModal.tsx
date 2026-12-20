import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import {
  LIMIT_LABELS,
  LimitFeatureKey,
  PremiumPackage,
  TierState,
  UserTier,
  getDaysUntilExpiry,
  getResetCountdownText,
} from '../utils/tierSystem';
import { compressImageFile, formatRupiah } from '../utils/imageCompress';

interface PremiumModalProps {
  open: boolean;
  reasonFeature?: LimitFeatureKey | null;
  tierState: TierState;
  onClose: () => void;
  onUpdateTierState: (next: TierState) => void;
  onNotify: (msg: string) => void;
}

export function PremiumModal({
  open,
  reasonFeature,
  tierState,
  onClose,
  onUpdateTierState,
  onNotify,
}: PremiumModalProps) {
  const [tab, setTab] = useState<'paket' | 'limit' | 'owner'>(
    tierState.tier === 'owner' && !reasonFeature ? 'owner' : 'paket'
  );
  const [selectedPkgId, setSelectedPkgId] = useState<PremiumPackage['id']>('30d');
  const [promoInput, setPromoInput] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(getResetCountdownText());
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoPct, setNewPromoPct] = useState('20');
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setCountdown(getResetCountdownText()), 1000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  const selectedPkg = tierState.packages.find((p) => p.id === selectedPkgId) || tierState.packages[1];
  const matchedPromo = tierState.promoCodes.find(
    (c) =>
      c.active &&
      c.code.toUpperCase() === promoInput.trim().toUpperCase() &&
      new Date(c.expiresAt).getTime() >= Date.now()
  );
  const finalPrice = matchedPromo
    ? Math.max(0, Math.round(selectedPkg.price * (1 - matchedPromo.discountPercent / 100)))
    : selectedPkg.price;

  const daysLeft = getDaysUntilExpiry(tierState.expiresAt);

  const handleUploadProof = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const c = await compressImageFile(file, { maxDim: 800, quality: 0.78 });
      setProofUrl(c);
      onNotify('Bukti transfer siap dikirim ke Owner.');
    } catch {
      onNotify('Gagal membaca file bukti.');
    }
    e.target.value = '';
  };

  const handleApplyActivation = () => {
    const code = promoInput.trim().toUpperCase();
    const found = tierState.promoCodes.find((c) => c.active && c.code.toUpperCase() === code);
    if (!found) {
      onNotify('Kode promo/aktivasi tidak ditemukan atau sudah habis.');
      return;
    }
    if (found.isActivation) {
      const exp =
        found.grantDays != null
          ? new Date(Date.now() + found.grantDays * 86400_000).toISOString()
          : null;
      onUpdateTierState({ ...tierState, tier: 'premium', expiresAt: exp });
      onNotify(`Kode ${found.code} aktif! Premium terbuka.`);
      return;
    }
    onNotify(`Diskon ${found.discountPercent}% diterapkan pada paket.`);
  };

  const handleStartTrial = () => {
    if (tierState.trialUsed) {
      onNotify('Coba gratis 1 hari sudah pernah dipakai di perangkat ini.');
      return;
    }
    const exp = new Date(Date.now() + 86400_000).toISOString();
    onUpdateTierState({
      ...tierState,
      tier: 'premium',
      expiresAt: exp,
      trialUsed: true,
    });
    onNotify('Coba Gratis 1 Hari aktif! Semua fitur terbuka tanpa watermark.');
  };

  const handleSubmitOrder = () => {
    const order = {
      id: `ord-${Date.now()}`,
      customerName: customerName.trim() || 'Pelanggan CetakKilat',
      packageLabel: selectedPkg.label,
      packageId: selectedPkg.id,
      amount: finalPrice,
      proofDataUrl: proofUrl,
      status: 'menunggu' as const,
      createdAt: new Date().toISOString(),
    };
    onUpdateTierState({
      ...tierState,
      premiumOrders: [order, ...tierState.premiumOrders],
    });
    setProofUrl(null);
    setCustomerName('');
    onNotify('Pesanan QRIS terkirim! Owner akan menyetujui untuk aktifkan Premium.');
  };

  const handleApproveOrder = (id: string, approve: boolean) => {
    const target = tierState.premiumOrders.find((o) => o.id === id);
    if (!target) return;
    const pkg = tierState.packages.find((p) => p.id === target.packageId);
    const nextOrders = tierState.premiumOrders.map((o) =>
      o.id === id ? { ...o, status: approve ? ('disetujui' as const) : ('ditolak' as const) } : o
    );
    const nextExp =
      approve && pkg?.durationDays != null
        ? new Date(Date.now() + pkg.durationDays * 86400_000).toISOString()
        : null;
    onUpdateTierState({
      ...tierState,
      premiumOrders: nextOrders,
      ...(approve
        ? {
            members: [
              {
                id: `mem-${Date.now()}`,
                name: target.customerName,
                tier: 'premium' as UserTier,
                expiresAt: nextExp,
                active: true,
              },
              ...tierState.members,
            ],
          }
        : {}),
    });
    onNotify(approve ? `Pesanan ${target.customerName} disetujui!` : 'Pesanan ditolak.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
    >
      <div className="ck-card flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#23304D] bg-gradient-to-r from-[#2D2105] via-[#1A1A0E] to-[#0D1526] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15] text-[#080D18]">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                {reasonFeature ? 'Limit Harian Tercapai' : 'CetakKilat Premium'}
              </h2>
              <p className="text-[11px] text-yellow-200/80 uppercase font-bold">
                Level Saat Ini: {tierState.tier === 'owner' ? 'OWNER (Rp0 Selamanya)' : tierState.tier.toUpperCase()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Polite Limit Reached Banner */}
        {reasonFeature && (
          <div className="border-b border-amber-500/30 bg-amber-500/10 px-5 py-3 text-xs text-amber-100 space-y-1">
            <p className="font-bold">
              Batas gratis untuk <strong>{LIMIT_LABELS[reasonFeature].label}</strong> sudah habis hari ini.
            </p>
            <p className="text-[11px] text-amber-200/90 inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Reset otomatis jam 00:00 (dalam {countdown}). Semua proyek kamu tetap aman!
            </p>
          </div>
        )}

        {/* 3-day expiry reminder */}
        {tierState.tier === 'premium' && daysLeft !== null && daysLeft <= 3 && (
          <div className="border-b border-rose-500/30 bg-rose-500/15 px-5 py-2 text-[11px] font-bold text-rose-200">
            Pengingat: Premium berakhir dalam {Math.max(0, daysLeft)} hari. Setelah habis kembali ke Gratis (proyek tidak hilang).
          </div>
        )}

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#23304D] bg-[#0B1120] p-2">
          {[
            { id: 'paket' as const, label: 'Paket & QRIS' },
            { id: 'limit' as const, label: 'Sisa Limit' },
            { id: 'owner' as const, label: 'Owner Atur' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl py-2 text-xs font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-[#FACC15] text-[#080D18]' : 'text-slate-300 hover:bg-[#131B2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-4">
          {tab === 'paket' && (
            <>
              {/* Preview mode switcher so Owner can test Gratis/Premium/Owner cleanly */}
              <div className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3 space-y-2">
                <p className="text-[11px] font-bold text-slate-300">
                  Mode Tes Tingkatan (Gratis / Premium / Owner):
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['gratis', 'premium', 'owner'] as UserTier[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        onUpdateTierState({
                          ...tierState,
                          tier: lvl,
                          expiresAt: lvl === 'premium' ? new Date(Date.now() + 30 * 86400_000).toISOString() : null,
                        });
                        onNotify(`Beralih ke mode ${lvl.toUpperCase()}.`);
                      }}
                      className={`rounded-lg py-1.5 text-xs font-extrabold uppercase cursor-pointer ${
                        tierState.tier === lvl
                          ? 'bg-[#22D3EE] text-[#042433]'
                          : 'border border-[#23304D] bg-[#131B2E] text-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Coba Gratis 1 Hari */}
              {tierState.tier === 'gratis' && !tierState.trialUsed && (
                <button
                  type="button"
                  onClick={handleStartTrial}
                  className="ck-cyan-cta flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
                >
                  <Gift className="h-4 w-4" />
                  Coba Gratis 1 Hari (Sekali Saja)
                </button>
              )}

              {/* Packages */}
              <div className="grid grid-cols-2 gap-2">
                {tierState.packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      selectedPkgId === pkg.id
                        ? 'border-[#FACC15] bg-[#FACC15]/12'
                        : 'border-[#23304D] bg-[#0B1120]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-white">{pkg.label}</p>
                    <p className="mt-0.5 font-display text-base font-extrabold text-[#FACC15]">
                      {formatRupiah(pkg.price)}
                    </p>
                    <p className="text-[10px] text-slate-400">Tanpa limit · 1080p · Tanpa watermark</p>
                  </button>
                ))}
              </div>

              {/* Promo / Activation Code */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Kode promo / aktivasi (mis. VIPKILAT)"
                    className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] py-2 pl-9 pr-3 text-xs text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyActivation}
                  className="rounded-xl border border-[#FACC15] px-3 py-2 text-xs font-bold text-[#FACC15] cursor-pointer"
                >
                  Pakai
                </button>
              </div>

              {/* QRIS Payment + Proof Upload */}
              <div className="rounded-xl border border-[#23304D] bg-[#0B1120] p-3.5 space-y-2.5 text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FACC15]">
                  <QrCode className="h-4 w-4" />
                  Bayar QRIS · Total {formatRupiah(finalPrice)}
                </div>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama / No. WhatsApp pembeli..."
                  className="w-full rounded-lg border border-[#23304D] bg-[#131B2E] px-3 py-2 text-xs text-white"
                />
                <input
                  ref={proofInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUploadProof(e)}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => proofInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2A395B] bg-[#131B2E] py-2 text-xs font-bold text-[#22D3EE] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {proofUrl ? 'Bukti Siap' : 'Upload Bukti'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitOrder}
                    className="flex-1 ck-yellow-cta rounded-xl py-2 text-xs font-extrabold cursor-pointer"
                  >
                    Kirim Konfirmasi
                  </button>
                </div>
                <a
                  href={`https://wa.me/6285177919427?text=${encodeURIComponent(`Halo Owner CetakKilat (085177919427), saya mau aktivasi Premium paket ${selectedPkg.label} total ${formatRupiah(finalPrice)}. Nama: ${customerName || '-'} `)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-extrabold text-[#052E16]"
                >
                  Kirim Bukti via WA Owner (085177919427)
                </a>
              </div>

              {reasonFeature && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl border border-[#23304D] py-2 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Tunggu Besok (Reset jam 00:00)
                </button>
              )}
            </>
          )}

          {tab === 'limit' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Clock className="h-4 w-4 text-[#22D3EE]" />
                  Reset jam 00:00
                </span>
                <span className="font-mono font-extrabold text-[#FACC15] tabular-nums">{countdown}</span>
              </div>

              {(Object.keys(LIMIT_LABELS) as LimitFeatureKey[]).map((key) => {
                const max = tierState.limits[key];
                const used = tierState.usage[key] || 0;
                const rem = Math.max(0, max - used);
                const unlimited = tierState.tier !== 'gratis';
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-white">{LIMIT_LABELS[key].label}</span>
                    {unlimited ? (
                      <span className="inline-flex items-center gap-1 font-extrabold text-[#FACC15]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Tanpa Limit
                      </span>
                    ) : (
                      <span className={`font-bold tabular-nums ${rem === 0 ? 'text-rose-400' : 'text-[#22D3EE]'}`}>
                        Sisa {rem} dari {max}
                      </span>
                    )}
                  </div>
                );
              })}
              <p className="text-[11px] text-slate-400">
                Laporan Keuangan: Gratis = lihat saja · Premium/Owner = ekspor &amp; edit penuh.
              </p>
            </div>
          )}

          {tab === 'owner' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-3 flex items-center gap-2 text-yellow-200 font-bold">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#FACC15]" />
                Dashboard Owner · Premium Rp0 Selamanya · Kendali Penuh
              </div>

              {/* Edit Package Prices */}
              <div className="space-y-2">
                <p className="font-extrabold text-white">Atur Harga Paket</p>
                <div className="grid grid-cols-2 gap-2">
                  {tierState.packages.map((pkg) => (
                    <label key={pkg.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2 block">
                      <span className="text-[10px] text-slate-400">{pkg.label}</span>
                      <input
                        type="number"
                        value={pkg.price}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value) || 0);
                          onUpdateTierState({
                            ...tierState,
                            packages: tierState.packages.map((p) =>
                              p.id === pkg.id ? { ...p, price: v } : p
                            ),
                          });
                        }}
                        className="mt-1 w-full rounded bg-[#131B2E] px-2 py-1 text-xs font-bold text-[#FACC15]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Create Promo Code */}
              <div className="space-y-2">
                <p className="font-extrabold text-white">Tambah Kode Promo / Aktivasi</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPromoCode}
                    onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
                    placeholder="KODE"
                    className="flex-1 rounded-lg border border-[#23304D] bg-[#0B1120] px-2.5 py-1.5 text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={newPromoPct}
                    onChange={(e) => setNewPromoPct(e.target.value)}
                    placeholder="%"
                    className="w-16 rounded-lg border border-[#23304D] bg-[#0B1120] px-2 py-1.5 text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPromoCode.trim()) return;
                      onUpdateTierState({
                        ...tierState,
                        promoCodes: [
                          {
                            code: newPromoCode.trim().toUpperCase(),
                            discountPercent: Math.min(100, Math.max(1, Number(newPromoPct) || 10)),
                            minAmount: 0,
                            expiresAt: '2028-12-31',
                            active: true,
                          },
                          ...tierState.promoCodes,
                        ],
                      });
                      setNewPromoCode('');
                      onNotify('Kode promo ditambahkan.');
                    }}
                    className="ck-yellow-cta rounded-lg px-3 py-1.5 font-extrabold cursor-pointer"
                  >
                    + Kode
                  </button>
                </div>
              </div>

              {/* Pending QRIS Orders */}
              <div className="space-y-2">
                <p className="font-extrabold text-white">
                  Pesanan Pembayaran ({tierState.premiumOrders.length})
                </p>
                {tierState.premiumOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-400">Belum ada pesanan QRIS masuk.</p>
                ) : (
                  tierState.premiumOrders.map((o) => (
                    <div key={o.id} className="rounded-xl border border-[#23304D] bg-[#0B1120] p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{o.customerName}</p>
                        <p className="text-[10px] text-slate-400">
                          {o.packageLabel} · {formatRupiah(o.amount)} · {o.status}
                        </p>
                      </div>
                      {o.status === 'menunggu' ? (
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleApproveOrder(o.id, true)}
                            className="rounded-lg bg-emerald-500 px-2 py-1 text-[10px] font-bold text-[#052E16] cursor-pointer"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveOrder(o.id, false)}
                            className="rounded-lg bg-rose-500/20 px-2 py-1 text-[10px] font-bold text-rose-300 cursor-pointer"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Member List */}
              <div className="space-y-1.5">
                <p className="font-extrabold text-white">Daftar Member Premium ({tierState.members.length})</p>
                {tierState.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl border border-[#23304D] bg-[#0B1120] px-3 py-2">
                    <div>
                      <p className="font-bold text-white">{m.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {m.tier.toUpperCase()} · {m.expiresAt ? `s/d ${m.expiresAt.slice(0, 10)}` : 'Selamanya'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTierState({
                          ...tierState,
                          members: tierState.members.map((x) =>
                            x.id === m.id ? { ...x, active: !x.active } : x
                          ),
                        })
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        m.active ? 'bg-emerald-500 text-[#052E16]' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {m.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
