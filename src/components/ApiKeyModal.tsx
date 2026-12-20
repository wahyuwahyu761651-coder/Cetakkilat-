import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Trash2, X } from 'lucide-react';
import {
  clearYoutubeApiKey,
  loadSavedYoutubeApiKey,
  maskApiKey,
  saveYoutubeApiKey,
} from '../utils/appSettingsStorage';
import { testYoutubeApiKey } from '../utils/youtubeService';

interface ApiKeyModalProps {
  open: boolean;
  onClose: () => void;
  onKeyChanged: (hasKey: boolean) => void;
  onNotify: (msg: string) => void;
}

export function ApiKeyModal({ open, onClose, onKeyChanged, onNotify }: ApiKeyModalProps) {
  const [savedKey, setSavedKey] = useState('');
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [editing, setEditing] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const existing = loadSavedYoutubeApiKey();
    setSavedKey(existing);
    setInputKey(existing);
    setShowKey(false);
    setEditing(!existing);
    setTestResult(null);
  }, [open]);

  if (!open) return null;

  const handleSave = () => {
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setTestResult({ ok: false, message: 'API Key tidak boleh kosong.' });
      return;
    }
    saveYoutubeApiKey(trimmed);
    setSavedKey(trimmed);
    setEditing(false);
    setShowKey(false);
    setTestResult({ ok: true, message: 'API Key sudah tersimpan permanen di perangkat ini.' });
    onKeyChanged(true);
    onNotify('API Key YouTube tersimpan permanen.');
  };

  const handleTest = async () => {
    const target = (editing ? inputKey : savedKey).trim();
    setTesting(true);
    setTestResult(null);
    const res = await testYoutubeApiKey(target);
    setTesting(false);
    setTestResult(res);
  };

  const handleDelete = () => {
    clearYoutubeApiKey();
    setSavedKey('');
    setInputKey('');
    setEditing(true);
    setShowKey(false);
    setTestResult(null);
    onKeyChanged(false);
    onNotify('API Key YouTube telah dihapus.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan API Key YouTube"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="ck-card w-full max-w-md rounded-2xl p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Pengaturan API Key YouTube
              </h2>
              <p className="text-xs text-slate-400">
                Disimpan permanen di browser/perangkat kamu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan API Key"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {savedKey && !editing ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>API Key sudah tersimpan permanen</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-300 font-mono">
                <span>Key {showKey ? savedKey : maskApiKey(savedKey)}</span>
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 font-sans font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showKey ? 'Sembunyikan API Key' : 'Lihat API Key'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInputKey(savedKey);
                  setEditing(true);
                }}
                className="mt-3 text-xs font-semibold text-[#FACC15] hover:underline cursor-pointer"
              >
                Ganti API Key
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="ck-yt-apikey"
                className="block text-xs font-semibold text-slate-300"
              >
                Masukkan API Key YouTube Data API v3
              </label>
              <div className="relative flex items-center">
                <input
                  id="ck-yt-apikey"
                  type={showKey ? 'text' : 'password'}
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="AIzaSy..."
                  autoComplete="off"
                  className="w-full rounded-xl border border-[#23304D] bg-[#0B1120] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-[#FACC15]"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? 'Sembunyikan API Key' : 'Lihat API Key'}
                  className="absolute right-2 rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                API Key tidak pernah ditulis di kode sumber dan hanya tersimpan di perangkat ini.
              </p>
            </div>
          )}

          {testResult && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                testResult.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {testResult.message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={!editing && Boolean(savedKey)}
              className="ck-yellow-cta rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-50 cursor-pointer"
            >
              Simpan API Key
            </button>
            <button
              type="button"
              onClick={() => void handleTest()}
              disabled={testing}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2.5 text-xs font-extrabold text-[#042433] hover:bg-[#67E8F9] disabled:opacity-60 cursor-pointer"
            >
              {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Tes API Key
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#23304D]">
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showKey ? 'Sembunyikan API Key' : 'Lihat API Key'}
            </button>
            {savedKey && (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus API Key
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
