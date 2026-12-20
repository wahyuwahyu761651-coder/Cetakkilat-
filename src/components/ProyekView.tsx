import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Copy,
  Edit3,
  FileText,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { AspectRatioId, ProjectStatus, SavedDraft } from '../types';
import { AppHeaderBar } from './AppHeaderBar';
import { ReferenceProjectThumb } from './ReferencePosters';

type ProjectFilterTab = 'semua' | 'poster' | 'jadwal' | 'lainnya';

interface RefProjectItem {
  id: string;
  name: string;
  dateLabel: string;
  kind: 'menu_kopi' | 'story_promo' | 'undangan_nikah' | 'id_card';
  category: Exclude<ProjectFilterTab, 'semua'>;
  ratioId: AspectRatioId;
}

const REFERENCE_PROJECTS: RefProjectItem[] = [
  {
    id: 'ref-menu-kopi',
    name: 'Menu Kopi',
    dateLabel: '12 Mei 2026',
    kind: 'menu_kopi',
    category: 'poster',
    ratioId: 'A4',
  },
  {
    id: 'ref-story-promo',
    name: 'Story Promo Sale',
    dateLabel: '10 Mei 2026',
    kind: 'story_promo',
    category: 'poster',
    ratioId: '9:16',
  },
  {
    id: 'ref-undangan-nikah',
    name: 'Undangan Nikah',
    dateLabel: '8 Mei 2026',
    kind: 'undangan_nikah',
    category: 'jadwal',
    ratioId: 'A4',
  },
  {
    id: 'ref-id-card',
    name: 'Desain ID Card',
    dateLabel: '5 Mei 2026',
    kind: 'id_card',
    category: 'lainnya',
    ratioId: '1:1',
  },
];

interface ProyekViewProps {
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  drafts: SavedDraft[];
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenAlarm: () => void;
  onCreateBlank: (ratioId: AspectRatioId) => void;
  onUploadOwnImage: (file: File) => void;
  onOpenDraft: (draft: SavedDraft) => void;
  onOpenRefProject: (name: string, ratioId: AspectRatioId) => void;
  onDuplicateDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  onRenameDraft: (id: string, name: string) => void;
  onToggleStatus: (id: string, status: ProjectStatus) => void;
}

export function ProyekView({
  avatarDataUrl,
  manualOffline,
  isOnline,
  drafts,
  onGoHome,
  onOpenProfile,
  onOpenAlarm,
  onCreateBlank,
  onUploadOwnImage,
  onOpenDraft,
  onOpenRefProject,
  onDuplicateDraft,
  onDeleteDraft,
  onRenameDraft,
  onToggleStatus,
}: ProyekViewProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<ProjectFilterTab>('semua');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const filteredDrafts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drafts.filter((d) => {
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.ratioId.toLowerCase().includes(q);
      if (!matchQ) return false;
      if (tab === 'semua') return true;
      const lower = d.name.toLowerCase();
      if (tab === 'jadwal') return lower.includes('jadwal') || lower.includes('undangan');
      if (tab === 'poster') return !lower.includes('jadwal') && !lower.includes('id card');
      return lower.includes('id card') || lower.includes('lain');
    });
  }, [drafts, query, tab]);

  const filteredRefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_PROJECTS.filter((r) => {
      const matchTab = tab === 'semua' || r.category === tab;
      const matchQ = !q || r.name.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [query, tab]);

  const latestDraft = drafts[0] || null;

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadOwnImage(file);
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen pb-36" onClick={() => setOpenMenuId(null)}>
      <AppHeaderBar
        avatarDataUrl={avatarDataUrl}
        manualOffline={manualOffline}
        isOnline={isOnline}
        subtitle="Halo, Selamat Datang"
        onGoHome={onGoHome}
        onOpenProfile={onOpenProfile}
        onOpenAlarm={onOpenAlarm}
      />

      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-4 sm:px-6">
        {/* Search Proyek matching Ref 4 */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari proyek..."
            className="w-full rounded-xl border border-[#23304D] bg-[#131B2E] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#FACC15]"
          />
        </div>

        {/* Two Action Cards matching Ref 4 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onCreateBlank('A4')}
            className="ck-yellow-cta flex flex-col items-start gap-2 rounded-2xl p-4 text-left shadow-md transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/15 text-[#080D18]">
              <Plus className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm sm:text-base font-extrabold leading-tight text-[#080D18]">
                Buat Kosong / Blank
              </p>
              <p className="text-[11px] font-semibold text-[#080D18]/80 mt-0.5">
                Mulai desain baru
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="ck-cyan-cta flex flex-col items-start gap-2 rounded-2xl p-4 text-left shadow-md transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/15 text-[#042433]">
              <Upload className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm sm:text-base font-extrabold leading-tight text-[#042433]">
                Upload Foto/Gambar Sendiri
              </p>
              <p className="text-[11px] font-semibold text-[#042433]/80 mt-0.5">
                Dari galeri atau kamera
              </p>
            </div>
          </button>
        </div>

        {/* Lanjutin Proyek Terakhir matching Ref 4 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Lanjutin Proyek Terakhir
            </h2>
            <button
              type="button"
              onClick={() => {
                setTab('semua');
                document.getElementById('proyek-saya-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              Lihat Semua
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="ck-card rounded-2xl p-3.5">
            <div className="flex items-center gap-3.5">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#23304D] bg-[#0B1120]">
                {latestDraft?.thumbnailUrl ? (
                  <img
                    src={latestDraft.thumbnailUrl}
                    alt={latestDraft.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ReferenceProjectThumb kind="promo_toko" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                  {latestDraft ? latestDraft.name : 'Poster Promo Toko'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {latestDraft
                    ? `Terakhir diedit · ${new Date(latestDraft.updatedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : 'Terakhir diedit · Hari ini, 14:25'}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#FACC15]"
                        style={{
                          width: `${
                            latestDraft
                              ? latestDraft.progress || (latestDraft.status === 'done' ? 100 : 70)
                              : 70
                          }%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] font-semibold text-slate-400">
                      {latestDraft
                        ? `${latestDraft.progress || (latestDraft.status === 'done' ? 100 : 70)}% selesai`
                        : '70% selesai'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (latestDraft) onOpenDraft(latestDraft);
                      else onOpenRefProject('Poster Promo Toko', 'A4');
                    }}
                    className="ck-yellow-cta shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer"
                  >
                    Lanjut Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Proyek Saya + Tabs (Semua, Poster, Jadwal, Lainnya) matching Ref 4 */}
        <section id="proyek-saya-section" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Proyek Saya
            </h2>
            <span className="text-xs font-semibold text-[#22D3EE]">
              {filteredDrafts.length + filteredRefs.length} proyek
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'poster', label: 'Poster' },
                { id: 'jadwal', label: 'Jadwal' },
                { id: 'lainnya', label: 'Lainnya' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-xl px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#FACC15] text-[#080D18]'
                    : 'border border-[#23304D] bg-[#131B2E] text-slate-300 hover:border-[#FACC15]/50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {/* User's Saved Drafts */}
            {filteredDrafts.map((draft) => {
              const menuOpen = openMenuId === draft.id;
              const isRenaming = renamingId === draft.id;
              return (
                <article
                  key={draft.id}
                  className="ck-card relative flex flex-col overflow-hidden rounded-2xl hover:border-[#FACC15]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDraft(draft)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1120] cursor-pointer"
                  >
                    {draft.thumbnailUrl ? (
                      <img
                        src={draft.thumbnailUrl}
                        alt={draft.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-600">
                        <FileText className="h-7 w-7" />
                      </div>
                    )}
                    {draft.status === 'done' && (
                      <span className="absolute top-2 left-2 rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-[#052E16]">
                        Selesai
                      </span>
                    )}
                  </button>

                  <div className="space-y-2 p-2.5">
                    <div className="min-w-0">
                      {isRenaming ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (renameText.trim()) onRenameDraft(draft.id, renameText.trim());
                            setRenamingId(null);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            autoFocus
                            onBlur={() => {
                              if (renameText.trim()) onRenameDraft(draft.id, renameText.trim());
                              setRenamingId(null);
                            }}
                            className="w-full rounded-md border border-[#FACC15] bg-[#0B1120] px-1.5 py-0.5 text-xs text-white"
                          />
                        </form>
                      ) : (
                        <p className="truncate text-xs font-extrabold text-white">{draft.name}</p>
                      )}
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {new Date(draft.updatedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDraft(draft)}
                        className="flex-1 rounded-lg bg-[#1C2944] py-1 text-[11px] font-extrabold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#042433] cursor-pointer"
                      >
                        Buka
                      </button>
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(menuOpen ? null : draft.id);
                          }}
                          aria-label="Menu proyek"
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {menuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 bottom-8 z-30 w-44 rounded-xl border border-[#2A395B] bg-[#0D1526] p-1 shadow-2xl"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onOpenDraft(draft);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-[#FACC15]" />
                              Lanjut Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setRenameText(draft.name);
                                setRenamingId(draft.id);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5 text-slate-300" />
                              Ganti Nama
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDuplicateDraft(draft);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5 text-[#22D3EE]" />
                              Duplikat
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onToggleStatus(
                                  draft.id,
                                  draft.status === 'done' ? 'editing' : 'done'
                                );
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              {draft.status === 'done' ? 'Tandai Diedit' : 'Tandai Selesai'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDeleteDraft(draft.id);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Exact 4 Reference Showcase Projects matching Ref 4 */}
            {filteredRefs.map((item) => {
              const menuOpen = openMenuId === item.id;
              return (
                <article
                  key={item.id}
                  className="ck-card relative flex flex-col overflow-hidden rounded-2xl hover:border-[#FACC15]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenRefProject(item.name, item.ratioId)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1120] cursor-pointer"
                  >
                    <ReferenceProjectThumb kind={item.kind} />
                  </button>

                  <div className="space-y-2 p-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-white">{item.name}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">{item.dateLabel}</p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenRefProject(item.name, item.ratioId)}
                        className="flex-1 rounded-lg bg-[#1C2944] py-1 text-[11px] font-extrabold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#042433] cursor-pointer"
                      >
                        Buka
                      </button>
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(menuOpen ? null : item.id);
                          }}
                          aria-label="Menu proyek"
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {menuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 bottom-8 z-30 w-40 rounded-xl border border-[#2A395B] bg-[#0D1526] p-1 shadow-2xl"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onOpenRefProject(item.name, item.ratioId);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-white hover:bg-[#182238] cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-[#FACC15]" />
                              Buka &amp; Edit
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
