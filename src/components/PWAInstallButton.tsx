import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <section className="ck-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30">
            <Smartphone className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white">
              Install CetakKilat di HP
            </p>
            <p className="text-[11px] text-slate-400">
              {isInstallable
                ? 'Pasang langsung ke layar utama seperti aplikasi'
                : isIOS
                  ? 'Tambahkan ke layar utama lewat tombol Bagikan Safari'
                  : 'Bisa dipasang dari menu Chrome atau diubah ke APK via PWABuilder'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isInstallable) void install();
            else setShowGuide(true);
          }}
          className="ck-yellow-cta inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Install Aplikasi
        </button>
      </section>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Install CetakKilat"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="ck-card w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-extrabold text-white">
                {isIOS ? 'Cara Install di iPhone / iPad' : 'Cara Install & Buat APK'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>Ketuk tombol <strong>Bagikan / Share</strong> di bawah Safari.</li>
                <li>Gulir lalu pilih <strong>Tambahkan ke Layar Utama</strong>.</li>
                <li>Ketuk <strong>Tambah</strong> untuk memasang CetakKilat.</li>
              </ol>
            ) : (
              <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>Di Chrome HP, ketuk menu titik tiga (⋮) di pojok kanan atas.</li>
                <li>Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</li>
                <li>Untuk file <strong>.apk</strong>: salin URL aplikasi yang sudah di-publish ke <strong>pwabuilder.com</strong> lalu unduh paket Android APK.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="ck-yellow-cta w-full rounded-xl py-2.5 text-xs font-extrabold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
