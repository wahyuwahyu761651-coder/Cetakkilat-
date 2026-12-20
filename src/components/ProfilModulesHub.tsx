import { useMemo, useState } from 'react';
import {
  Activity,
  Box,
  Briefcase,
  Camera,
  Car,
  ChevronDown,
  Cpu,
  Disc3,
  FileText,
  GraduationCap,
  Hammer,
  Heart,
  IdCard,
  Languages,
  MapPin,
  MoonStar,
  Music2,
  Recycle,
  Scale,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Sprout,
  Star,
  Store,
  Trophy,
  Users,
  UtensilsCrossed,
  Wallet,
  Laptop,
  X,
} from 'lucide-react';
import { ModuleGroup, PROFILE_MODULES_30, ProfileModuleDef } from '../data/profileModules30';

const GROUP_TABS: ModuleGroup[] = ['Semua', 'Usaha', 'Belajar', 'Hidup', 'Karya', 'Tools'];

function getModuleIcon(id: string) {
  switch (id) {
    case 'm1': return Store;
    case 'm2': return FileText;
    case 'm3': return Cpu;
    case 'm4': return Languages;
    case 'm5': return Briefcase;
    case 'm6': return Wallet;
    case 'm7': return Activity;
    case 'm8': return MoonStar;
    case 'm9': return Heart;
    case 'm10': return Music2;
    case 'm11': return ShieldCheck;
    case 'm12': return Laptop;
    case 'm13': return Car;
    case 'm14': return Users;
    case 'm15': return Sprout;
    case 'm16': return UtensilsCrossed;
    case 'm17': return Hammer;
    case 'm18': return Disc3;
    case 'm19': return Box;
    case 'm20': return Sparkles;
    case 'm21': return GraduationCap;
    case 'm22': return Camera;
    case 'm23': return Shirt;
    case 'm24': return MapPin;
    case 'm25': return Briefcase;
    case 'm26': return Scale;
    case 'm27': return Languages;
    case 'm28': return Trophy;
    case 'm29': return Recycle;
    case 'm30': return IdCard;
    default: return Sparkles;
  }
}

interface ProfilModulesHubProps {
  favoriteIds: string[];
  recentIds: string[];
  onToggleFavorite: (id: string) => void;
  onOpenModule: (mod: ProfileModuleDef) => void;
}

export function ProfilModulesHub({
  favoriteIds,
  recentIds,
  onToggleFavorite,
  onOpenModule,
}: ProfilModulesHubProps) {
  const [expanded, setExpanded] = useState(true);
  const [group, setGroup] = useState<ModuleGroup>('Semua');
  const [query, setQuery] = useState('');

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROFILE_MODULES_30.filter((m) => {
      if (group !== 'Semua' && m.group !== group) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q) ||
        m.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [group, query]);

  const pinnedModules = useMemo(() => {
    const seen = new Set<string>();
    const list: ProfileModuleDef[] = [];
    for (const id of [...favoriteIds, ...recentIds]) {
      if (seen.has(id)) continue;
      const found = PROFILE_MODULES_30.find((m) => m.id === id);
      if (found) {
        seen.add(id);
        list.push(found);
      }
    }
    return list.slice(0, 4);
  }, [favoriteIds, recentIds]);

  return (
    <section className="ck-card overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[#182238]/60 cursor-pointer"
      >
        <div>
          <h2 className="font-display text-base font-extrabold text-white">
            30 Fitur Super-App CetakKilat
          </h2>
          <p className="text-[11px] text-slate-400">
            Usaha · Belajar · Hidup · Karya · Tools · Lazy-load ringan offline
          </p>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#FACC15] transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-[#23304D] p-3">
          {/* Pinned Favorit & Terakhir Dibuka */}
          {pinnedModules.length > 0 && !query && group === 'Semua' && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Favorit &amp; Terakhir Dibuka
              </p>
              <div className="grid grid-cols-4 gap-2">
                {pinnedModules.map((mod) => {
                  const Icon = getModuleIcon(mod.id);
                  return (
                    <button
                      key={`pin-${mod.id}`}
                      type="button"
                      onClick={() => onOpenModule(mod)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border ${mod.borderClass} ${mod.bgClass} p-2 text-center hover:brightness-110 cursor-pointer`}
                    >
                      <Icon className={`h-4 w-4 ${mod.colorClass}`} />
                      <span className="truncate w-full text-[10px] font-extrabold text-white">
                        {mod.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Bar */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dari 30 fitur (misal: mekatronika, zakat, HPP)..."
              className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] py-2 pl-9 pr-8 text-xs text-white placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {GROUP_TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setGroup(t)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold cursor-pointer ${
                  group === t
                    ? 'bg-[#FACC15] text-[#080D18]'
                    : 'border border-[#23304D] bg-[#0B1120] text-slate-300 hover:border-[#22D3EE]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Compact 4-Column Grid */}
          <div className="grid grid-cols-4 gap-2">
            {filteredModules.map((mod) => {
              const Icon = getModuleIcon(mod.id);
              const isFav = favoriteIds.includes(mod.id);
              return (
                <div
                  key={mod.id}
                  className="group relative flex flex-col items-center rounded-2xl border border-[#23304D] bg-[#0B1120] p-2 text-center hover:border-[#FACC15]/70"
                >
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(mod.id)}
                    aria-label={isFav ? 'Hapus favorit' : 'Tambah favorit'}
                    className="absolute right-1 top-1 rounded-full p-0.5 text-slate-500 hover:text-[#FACC15] cursor-pointer"
                  >
                    <Star
                      className={`h-3 w-3 ${isFav ? 'fill-[#FACC15] text-[#FACC15]' : ''}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModule(mod)}
                    className="flex w-full flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <span
                      className={`relative flex h-10 w-10 items-center justify-center rounded-xl border ${mod.borderClass} ${mod.bgClass} ${mod.colorClass}`}
                    >
                      <Icon className="h-5 w-5" />
                      {mod.badge && (
                        <span className="absolute -bottom-1 rounded bg-[#080D18] px-1 text-[7px] font-extrabold text-[#FACC15] border border-[#FACC15]/40">
                          {mod.badge}
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-2 text-[10px] font-bold leading-tight text-slate-100">
                      {mod.shortTitle}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {filteredModules.length === 0 && (
            <p className="py-4 text-center text-xs text-slate-400">
              Fitur tidak ditemukan. Coba kata kunci lain.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
