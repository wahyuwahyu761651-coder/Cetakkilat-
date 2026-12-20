import { ReactNode } from 'react';
import { Calendar, Clock, MapPin, Sparkles, Star, User } from 'lucide-react';
import { GENERATED_PHOTOS } from '../data/presets';

/**
 * Exact reference-style visual poster thumbnails (NO old user-made posters!)
 * matching the 5 attached reference images pixel-faithfully.
 */
export function ReferenceBirthdayPoster({
  title = 'Undangan Ulang Tahun',
  name = 'Nabila Putri',
  ageText = 'Yang ke-7 Tahun',
  dateText = 'Sabtu, 14 Juni 2025',
  timeText = 'Pukul 15.00 WIB',
  locationText = 'Jl. Mawar Indah No. 12, Bandung',
  frameStyle = 'none',
  stickers = [],
  showSelectionBox = true,
  photoUrl = null,
}: {
  title?: string;
  name?: string;
  ageText?: string;
  dateText?: string;
  timeText?: string;
  locationText?: string;
  frameStyle?: string;
  stickers?: string[];
  showSelectionBox?: boolean;
  photoUrl?: string | null;
}) {
  const frameClass =
    frameStyle === 'gold'
      ? 'ring-4 ring-[#F59E0B]'
      : frameStyle === 'minimal'
        ? 'ring-4 ring-white'
        : frameStyle === 'polaroid'
          ? 'border-[10px] border-b-[34px] border-white'
          : frameStyle === 'double'
            ? 'ring-2 ring-white ring-offset-4 ring-offset-[#080D18]'
            : '';

  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${showSelectionBox ? 'p-1.5' : ''}`}>
      {/* Selection box matching Reference 3 */}
      {showSelectionBox && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-md border-2 border-dashed border-white/85"
        >
          <span className="absolute -top-1.5 -left-1.5 h-3 w-3 rounded-sm bg-white border border-slate-700" />
          <span className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-sm bg-white border border-slate-700" />
          <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-sm bg-white border border-slate-700" />
          <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-sm bg-white border border-slate-700" />
          <span className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rounded-sm bg-white border border-slate-700" />
          <span className="absolute top-1/2 -right-1.5 h-3 w-3 -translate-y-1/2 rounded-sm bg-white border border-slate-700" />
        </div>
      )}

      <div
        className={`relative aspect-[210/297] w-full overflow-hidden rounded-sm bg-[radial-gradient(circle_at_50%_18%,#1E3A6E_0%,#0C1E3E_52%,#060E1E_100%)] text-center text-white shadow-2xl ${frameClass}`}
      >
        {/* Top Balloon / Bokeh Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -left-6 h-28 w-28 rounded-full bg-[#38BDF8]/35 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 -right-6 h-28 w-28 rounded-full bg-[#FACC15]/40 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 -left-8 h-32 w-32 rounded-full bg-[#F59E0B]/28 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 -right-8 h-28 w-28 rounded-full bg-[#22D3EE]/30 blur-2xl"
        />

        {/* Decorative Confetti Balloons (CSS) */}
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 h-10 w-8 rounded-full bg-gradient-to-b from-[#67E8F9] to-[#0284C7] opacity-90 shadow-lg"
        />
        <span
          aria-hidden="true"
          className="absolute top-9 left-8 h-9 w-7 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] opacity-90 shadow-lg"
        />
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 h-11 w-9 rounded-full bg-gradient-to-b from-[#FDE047] to-[#B45309] opacity-90 shadow-lg"
        />
        <span
          aria-hidden="true"
          className="absolute top-11 right-9 h-8 w-7 rounded-full bg-gradient-to-b from-[#93C5FD] to-[#1D4ED8] opacity-85 shadow-lg"
        />

        {/* Subtle Inner Gold Border */}
        <div className="absolute inset-2.5 rounded-sm border border-[#FACC15]/45 pointer-events-none" />

        {/* Sparkle Icons */}
        <Sparkles className="absolute top-6 left-1/2 -translate-x-16 h-3.5 w-3.5 text-[#FDE047]" />
        <Star className="absolute top-8 right-1/2 translate-x-16 h-3 w-3 fill-[#FDE047] text-[#FDE047]" />

        {/* Main Content */}
        <div className="relative flex h-full flex-col items-center justify-between px-5 py-7">
          <div className="space-y-1 pt-2">
            <p className="font-serif italic text-[17px] leading-tight text-[#FDE047] drop-shadow">
              {title.split(' ')[0] || 'Undangan'}
            </p>
            <h2 className="font-serif text-[26px] font-bold leading-[1.05] text-white drop-shadow">
              {title.split(' ').slice(1).join(' ') || 'Ulang Tahun'}
            </h2>
            <p className="pt-1 text-[9px] font-bold uppercase tracking-[0.24em] text-[#67E8F9]">
              Untuk
            </p>
            <p className="font-serif italic text-[24px] font-bold leading-tight text-[#FDE047]">
              {name}
            </p>
            <p className="text-[11px] font-semibold text-slate-200">{ageText}</p>
          </div>

          {/* Center Photo Frame */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-[#FACC15] bg-gradient-to-br from-[#1E293B] to-[#0B1120] p-1 shadow-[0_0_24px_rgba(250,204,21,0.35)] overflow-hidden">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={name}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-slate-700/80 text-slate-200">
                <User className="h-10 w-10" />
              </div>
            )}
          </div>

          {/* Event Details */}
          <div className="w-full space-y-1.5 rounded-xl border border-[#FACC15]/30 bg-[#081226]/80 px-3 py-2.5 text-left backdrop-blur-sm">
            <p className="flex items-center gap-1.5 text-[10px] font-bold text-white">
              <Calendar className="h-3 w-3 shrink-0 text-[#FACC15]" />
              <span className="truncate">{dateText}</span>
            </p>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-200">
              <Clock className="h-3 w-3 shrink-0 text-[#22D3EE]" />
              <span className="truncate">{timeText}</span>
            </p>
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-300">
              <MapPin className="h-3 w-3 shrink-0 text-[#FACC15]" />
              <span className="truncate">{locationText}</span>
            </p>
          </div>
        </div>

        {/* Optional Stickers */}
        {stickers.map((stk, i) => (
          <span
            key={`${stk}-${i}`}
            className="absolute top-3 left-3 rounded-md bg-[#FACC15] px-2 py-0.5 text-[10px] font-extrabold text-[#080D18] shadow-md -rotate-6"
            style={{ top: `${12 + i * 26}px` }}
          >
            {stk}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Reference-style thumbnail art for Beranda "Template Populer" (Ref 1)
 */
export function PopularTemplateThumb({
  kind,
}: {
  kind: 'wisuda' | 'menu_cafe' | 'cv_kreatif' | 'promo_1111';
}): ReactNode {
  if (kind === 'wisuda') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#E2E8F0] p-2.5 text-center text-[#0F172A]">
        <div className="w-full h-1 rounded-full bg-gradient-to-r from-[#CA8A04] via-[#FDE047] to-[#CA8A04]" />
        <div className="space-y-0.5">
          <p className="text-[8px] font-bold uppercase tracking-widest text-[#B45309]">
            Official Invitation
          </p>
          <p className="font-serif text-[13px] font-extrabold leading-tight text-[#1E3A8A]">
            UNDANGAN WISUDA
          </p>
          <p className="text-[8px] text-slate-600">Syukuran Kelulusan 2026</p>
        </div>
        <div className="h-7 w-7 rounded-full border-2 border-[#D97706] bg-[#1E3A8A] flex items-center justify-center text-[#FDE047] text-[10px] font-bold">
          ✦
        </div>
        <div className="w-full rounded bg-[#1E3A8A] py-0.5 text-[7px] font-bold text-[#FDE047]">
          Sabtu · 14 Juni 2026
        </div>
      </div>
    );
  }
  if (kind === 'menu_cafe') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#16100C] text-white">
        <img
          src={GENERATED_PHOTOS.coffee}
          alt="Menu Cafe Modern"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0907] via-[#0D0907]/50 to-black/30 p-2.5 flex flex-col justify-between">
          <div>
            <p className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#FACC15]">
              Modern Cafe
            </p>
            <p className="font-serif text-[13px] font-extrabold leading-tight text-white">
              MENU KOPI
            </p>
          </div>
          <div className="space-y-0.5 text-[7px] font-semibold text-amber-100">
            <div className="flex justify-between">
              <span>Kopi Susu</span>
              <span className="text-[#FACC15]">18K</span>
            </div>
            <div className="flex justify-between">
              <span>Americano</span>
              <span className="text-[#FACC15]">15K</span>
            </div>
            <div className="flex justify-between">
              <span>Matcha Latte</span>
              <span className="text-[#FACC15]">22K</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (kind === 'cv_kreatif') {
    return (
      <div className="relative flex h-full w-full flex-col bg-white p-2 text-left text-[#0F172A]">
        <div className="flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <div className="h-6 w-6 shrink-0 rounded-full bg-slate-300 border border-[#2563EB]" />
          <div className="min-w-0">
            <p className="truncate text-[9px] font-extrabold leading-none text-[#1E3A8A]">
              CV Kreatif
            </p>
            <p className="text-[6.5px] text-slate-500 mt-0.5">UI &amp; Desain Grafis</p>
          </div>
        </div>
        <div className="mt-1.5 grid flex-1 grid-cols-3 gap-1">
          <div className="rounded bg-[#EFF6FF] p-1 space-y-1">
            <div className="h-1 w-full rounded bg-[#2563EB]/60" />
            <div className="h-1 w-4/5 rounded bg-[#2563EB]/40" />
            <div className="h-1 w-3/4 rounded bg-[#2563EB]/40" />
          </div>
          <div className="col-span-2 space-y-1 p-0.5">
            <div className="h-1.5 w-2/3 rounded bg-slate-800" />
            <div className="h-1 w-full rounded bg-slate-300" />
            <div className="h-1 w-5/6 rounded bg-slate-300" />
            <div className="h-1.5 w-1/2 rounded bg-[#2563EB] mt-1.5" />
            <div className="h-1 w-full rounded bg-slate-300" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_25%,#EC4899_0%,#7C3AED_52%,#1E1B4B_100%)] p-2 text-center text-white">
      <span className="rounded bg-[#FACC15] px-1.5 py-0.5 text-[7px] font-extrabold text-[#080D18]">
        DISKON 50%
      </span>
      <p className="mt-1 font-display text-[13px] font-extrabold leading-none tracking-tight text-white drop-shadow">
        PROMO
      </p>
      <p className="font-display text-[22px] font-extrabold leading-none text-[#FDE047] drop-shadow">
        11.11
      </p>
      <p className="mt-1 text-[7px] font-semibold text-pink-100">Gratis Ongkir · Spesial</p>
    </div>
  );
}

/**
 * Reference-style thumbnail art for Proyek Saya (Ref 4)
 */
export function ReferenceProjectThumb({
  kind,
}: {
  kind: 'promo_toko' | 'menu_kopi' | 'story_promo' | 'undangan_nikah' | 'id_card';
}): ReactNode {
  if (kind === 'promo_toko') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#713F12] p-2.5 text-white">
        <p className="text-[7px] font-extrabold uppercase tracking-wider text-[#FACC15]">
          Poster Promo
        </p>
        <p className="font-display text-xs font-extrabold leading-tight">
          TOKO<br />DISKON
        </p>
        <span className="w-fit rounded bg-[#FACC15] px-1.5 py-0.5 text-[7px] font-extrabold text-[#080D18]">
          -50%
        </span>
      </div>
    );
  }
  if (kind === 'menu_kopi') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#1A120B]">
        <img
          src={GENERATED_PHOTOS.coffee}
          alt="Menu Kopi"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0704]/90 via-[#0B0704]/50 to-transparent p-3 flex flex-col justify-center">
          <p className="font-serif text-sm font-extrabold text-white leading-none">MENU</p>
          <p className="text-[9px] font-bold text-[#FACC15] tracking-wider mt-0.5">
            MENU KOPI
          </p>
        </div>
      </div>
    );
  }
  if (kind === 'story_promo') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#BE185D] via-[#EC4899] to-[#7C3AED]">
        <div className="absolute inset-0 flex flex-col justify-between p-2.5 text-white">
          <span className="w-fit rounded bg-white/25 px-1.5 py-0.5 text-[7px] font-extrabold backdrop-blur-sm">
            STORY 9:16
          </span>
          <div>
            <p className="font-display text-sm font-extrabold leading-tight drop-shadow">
              PROMO SALE
            </p>
            <p className="text-[8px] font-semibold text-pink-100">Hemat s/d 70% Hari Ini</p>
          </div>
        </div>
      </div>
    );
  }
  if (kind === 'undangan_nikah') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7] to-[#E7D3B0] p-3 flex flex-col items-center justify-center text-center text-[#5C3A21]">
        <div className="absolute inset-1.5 rounded border border-[#B45309]/40 pointer-events-none" />
        <p className="text-[7px] font-bold uppercase tracking-widest text-[#B45309]">
          The Wedding
        </p>
        <p className="font-serif italic text-sm font-bold leading-tight mt-0.5">
          Undangan Nikah
        </p>
        <p className="text-[8px] text-[#78350F] mt-0.5">Sabtu, 8 Mei 2026</p>
      </div>
    );
  }
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#FACC15] p-2.5 flex items-center justify-center">
      <div className="flex w-full items-center gap-2 rounded-lg bg-white/95 p-2 shadow-md text-[#0F172A]">
        <div className="h-8 w-8 shrink-0 rounded-md bg-slate-300 border border-[#0284C7] flex items-center justify-center text-slate-600">
          <User className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[9px] font-extrabold text-[#0369A1]">Desain ID Card</p>
          <p className="text-[6.5px] font-semibold text-slate-500">ID: CK-001 · Aktif</p>
          <div className="mt-1 h-1 w-full rounded bg-[#FACC15]" />
        </div>
      </div>
    </div>
  );
}
