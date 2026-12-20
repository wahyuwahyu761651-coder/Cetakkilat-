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
  onDuplicateDraft,
  onDeleteDraft,
  onRenameDraft,
  onToggleStatus,
}: ProyekViewProps) {
  const [query, setQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const filteredDrafts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return drafts;
    return drafts.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.ratioId.toLowerCase().includes(q)
    );
  }, [drafts, query]);

  const latestDraft = filteredDrafts[0] || drafts[0] || null;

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
        {/* Search Proyek */}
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

        {/* Lanjutin Proyek Terakhir */}
        {latestDraft && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
                Lanjutin Proyek Terakhir
              </h2>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#22D3EE]">
                Terbaru
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="ck-card rounded-2xl p-3.5">
              <div className="flex items-center gap-3.5">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#23304D] bg-[#0B1120]">
                  {latestDraft.thumbnailUrl ? (
                    <img
                      src={latestDraft.thumbnailUrl}
                      alt={latestDraft.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-500">
                      <FileText className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                    {latestDraft.name}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Terakhir diedit ·{' '}
                    {new Date(latestDraft.updatedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#FACC15]"
                        style={{
                          width: `${latestDraft.progress || (latestDraft.status === 'done' ? 100 : 70)}%`,
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDraft(latestDraft)}
                      className="ck-yellow-cta shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer"
                    >
                      Lanjut Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Proyek Saya Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Proyek Saya
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {filteredDrafts.length} proyek tersimpan
            </span>
          </div>

          {filteredDrafts.length === 0 ? (
            <div className="ck-card rounded-2xl p-8 text-center space-y-2">
              <FileText className="mx-auto h-8 w-8 text-slate-500" />
              <p className="text-sm font-bold text-slate-200">
                Belum ada proyek tersimpan
              </p>
              <p className="text-xs text-slate-400">
                Pilih template di Beranda atau klik Buat Kosong / Blank untuk mulai mendesain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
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

                    <div className="flex items-start justify-between gap-2 p-2.5">
                      <div className="min-w-0 flex-1">
                        {isRenaming ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (renameText.trim()) {
                                onRenameDraft(draft.id, renameText.trim());
                              }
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
                          <p className="truncate text-xs font-extrabold text-white">
                            {draft.name}
                          </p>
                        )}
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {new Date(draft.updatedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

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
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
