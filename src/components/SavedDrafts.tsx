import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  FolderOpen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { POSTER_TEMPLATES } from '../data/presets';
import { ProjectStatus, SavedDraft } from '../types';

interface SavedDraftsProps {
  drafts: SavedDraft[];
  onOpenDraft: (draft: SavedDraft) => void;
  onDuplicateDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  onRenameDraft: (id: string, name: string) => void;
  onToggleStatus: (id: string, status: ProjectStatus) => void;
  onGoToTemplates: () => void;
  onCreateNew: () => void;
}

type StatusFilter = 'all' | 'editing' | 'done' | 'multi';

export function SavedDrafts({
  drafts,
  onOpenDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onRenameDraft,
  onToggleStatus,
  onGoToTemplates,
  onCreateNew,
}: SavedDraftsProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = drafts.filter((d) => {
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.ratioId.toLowerCase().includes(q) ||
        (d.content.title || '').toLowerCase().includes(q);
      const st: ProjectStatus = d.status ?? 'editing';
      const isMulti = (d.pages?.length ?? 1) > 1;
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'editing' && st === 'editing') ||
        (statusFilter === 'done' && st === 'done') ||
        (statusFilter === 'multi' && isMulti);
      return matchQuery && matchStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'id');
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [drafts, query, statusFilter, sortBy]);

  const activeRecent = drafts.find((d) => (d.status ?? 'editing') === 'editing') || drafts[0];

  const startRename = (d: SavedDraft) => {
    setEditingId(d.id);
    setEditingName(d.name);
  };

  const commitRename = (id: string) => {
    const clean = editingName.trim();
    if (clean) onRenameDraft(id, clean);
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8 pb-32 space-y-6">
      {/* Header Glass Bar */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Proyek Editing
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Kelola semua poster yang sedang kamu edit, tandai selesai, ganti nama, atau lanjutkan proyek multi-halaman.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Proyek Baru
        </button>
      </div>

      {/* Continue Editing Spotlight */}
      {activeRecent && statusFilter === 'all' && !query && (
        <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onOpenDraft(activeRecent)}
            className="flex h-36 w-full sm:w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-900/5 p-2.5 cursor-pointer"
          >
            {activeRecent.thumbnailUrl ? (
              <img
                src={activeRecent.thumbnailUrl}
                alt={activeRecent.name}
                referrerPolicy="no-referrer"
                className="h-full w-auto rounded-lg object-contain shadow-md"
              />
            ) : (
              <FolderOpen className="h-8 w-8 text-slate-400" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
              <Clock className="h-3.5 w-3.5" />
              Lanjutkan Editing Terakhir
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 truncate">
              {activeRecent.name}
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
              {activeRecent.ratioId} · {activeRecent.pages?.length ?? 1} halaman ·{' '}
              {(activeRecent.status ?? 'editing') === 'done' ? 'Selesai' : 'Sedang Diedit'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenDraft(activeRecent)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Buka di Editor
              </button>
              <button
                type="button"
                onClick={() =>
                  onToggleStatus(
                    activeRecent.id,
                    (activeRecent.status ?? 'editing') === 'done' ? 'editing' : 'done'
                  )
                }
                className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-white/80 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                {(activeRecent.status ?? 'editing') === 'done' ? 'Buka Lagi' : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-subtle inline-flex flex-wrap items-center gap-1 rounded-xl p-1">
          {[
            { id: 'all' as const, label: `Semua (${drafts.length})` },
            {
              id: 'editing' as const,
              label: `Sedang Diedit (${drafts.filter((d) => (d.status ?? 'editing') === 'editing').length})`,
            },
            {
              id: 'done' as const,
              label: `Selesai (${drafts.filter((d) => d.status === 'done').length})`,
            },
            {
              id: 'multi' as const,
              label: `Multi-Halaman (${drafts.filter((d) => (d.pages?.length ?? 1) > 1).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari proyek..."
              className="glass-card w-44 sm:w-56 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'name')}
            aria-label="Urutkan proyek"
            className="glass-card rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
          >
            <option value="recent">Terbaru</option>
            <option value="name">Nama A–Z</option>
          </select>
        </div>
      </div>

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl px-6 py-20 text-center">
          <h2 className="text-lg font-bold text-slate-900">
            {drafts.length === 0 ? 'Belum ada proyek editing' : 'Tidak ada proyek yang cocok'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {drafts.length === 0
              ? 'Pilih template lalu simpan di Editor untuk mengelola dan melanjutkan proyek editingmu di sini.'
              : 'Coba ubah kata kunci pencarian atau pilih filter status lain.'}
          </p>
          <button
            type="button"
            onClick={
              drafts.length === 0
                ? onGoToTemplates
                : () => {
                    setQuery('');
                    setStatusFilter('all');
                  }
            }
            className="mt-6 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            {drafts.length === 0 ? 'Jelajahi Template' : 'Tampilkan Semua'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((draft) => {
            const tplName =
              POSTER_TEMPLATES.find((t) => t.id === draft.templateId)?.name || 'Poster';
            const pageCount = draft.pages?.length ?? 1;
            const status: ProjectStatus = draft.status ?? 'editing';
            const formattedDate = new Date(draft.updatedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article
                key={draft.id}
                className="glass-card flex flex-col overflow-hidden rounded-2xl transition-shadow hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => onOpenDraft(draft)}
                  className="block w-full bg-slate-900/5 p-4 text-left cursor-pointer"
                >
                  <div className="mx-auto max-w-[230px] overflow-hidden rounded-lg shadow-sm bg-white">
                    {draft.thumbnailUrl ? (
                      <img
                        src={draft.thumbnailUrl}
                        alt={draft.name}
                        referrerPolicy="no-referrer"
                        className="block h-auto w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/5] items-center justify-center bg-slate-200 text-xs text-slate-500">
                        Pratinjau tidak tersedia
                      </div>
                    )}
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 border-t border-white/60">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                      <span>{tplName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{draft.ratioId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{pageCount} hal</span>
                      <span aria-hidden="true">·</span>
                      <span className={status === 'done' ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>
                        {status === 'done' ? 'Selesai' : 'Diedit'}
                      </span>
                    </div>

                    {editingId === draft.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(draft.id);
                        }}
                        className="mt-1.5 flex gap-1.5"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onBlur={() => commitRename(draft.id)}
                          className="flex-1 rounded-lg border border-teal-600 bg-white px-2.5 py-1 text-sm font-bold text-slate-900 focus:outline-none"
                        />
                      </form>
                    ) : (
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-slate-900 truncate">
                          {draft.name}
                        </h2>
                        <button
                          type="button"
                          onClick={() => startRename(draft)}
                          aria-label="Ganti nama proyek"
                          className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-800 cursor-pointer shrink-0"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      Diubah {formattedDate}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenDraft(draft)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleStatus(draft.id, status === 'done' ? 'editing' : 'done')
                      }
                      title={status === 'done' ? 'Ubah ke sedang diedit' : 'Tandai selesai'}
                      className="glass-subtle inline-flex items-center justify-center rounded-xl px-2.5 py-2 text-xs font-medium text-teal-800 hover:bg-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateDraft(draft)}
                      aria-label={`Duplikat ${draft.name}`}
                      className="glass-subtle inline-flex items-center justify-center rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-white cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={`Hapus ${draft.name}`}
                      className="glass-subtle inline-flex items-center justify-center rounded-xl px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
