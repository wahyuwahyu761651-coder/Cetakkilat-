import { ReactNode } from 'react';
import { Bell, User, WifiOff, Zap } from 'lucide-react';

export interface ProfileAvatarCircleProps {
  avatarDataUrl: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  ariaLabel?: string;
}

export function ProfileAvatarCircle({
  avatarDataUrl,
  name = 'CetakKilat',
  size = 'sm',
  onClick,
  ariaLabel = 'Buka profil',
}: ProfileAvatarCircleProps) {
  const sizeClass =
    size === 'xl'
      ? 'h-20 w-20 sm:h-24 sm:w-24'
      : size === 'lg'
        ? 'h-16 w-16'
        : size === 'md'
          ? 'h-11 w-11'
          : 'h-9 w-9';

  const iconSize =
    size === 'xl' ? 'h-10 w-10' : size === 'lg' ? 'h-8 w-8' : size === 'md' ? 'h-5 w-5' : 'h-4.5 w-4.5';

  const inner = (
    <span
      className={`${sizeClass} relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#FACC15] bg-[#475569] text-[#E2E8F0] shadow-sm`}
    >
      {avatarDataUrl ? (
        <img
          src={avatarDataUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        <User className={iconSize} strokeWidth={2} />
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="shrink-0 cursor-pointer rounded-full transition-transform hover:scale-105"
      >
        {inner}
      </button>
    );
  }
  return inner;
}

export interface NetworkBadgeProps {
  manualOffline: boolean;
  isOnline: boolean;
}

export function NetworkStatusLabel({ manualOffline, isOnline }: NetworkBadgeProps) {
  if (manualOffline) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 whitespace-nowrap shrink-0">
        <WifiOff className="h-3.5 w-3.5" />
        Mode Offline
      </span>
    );
  }
  if (!isOnline) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-400 whitespace-nowrap shrink-0">
        <WifiOff className="h-3.5 w-3.5" />
        Tidak Ada Internet
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 whitespace-nowrap shrink-0">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
      Online
    </span>
  );
}

interface AppHeaderBarProps {
  avatarDataUrl: string | null;
  manualOffline: boolean;
  isOnline: boolean;
  subtitle?: string;
  onGoHome: () => void;
  onOpenProfile: () => void;
  onOpenAlarm?: () => void;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
}

export function AppHeaderBar({
  avatarDataUrl,
  manualOffline,
  isOnline,
  subtitle = 'Cepat · HD · Tanpa Watermark',
  onGoHome,
  onOpenProfile,
  onOpenAlarm,
  leftSlot,
  rightSlot,
}: AppHeaderBarProps) {
  return (
    <header className="ck-bar sticky top-0 z-30 flex items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        {leftSlot}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 cursor-pointer text-left min-w-0"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FACC15] text-[#080D18] shadow-sm">
            <Zap className="h-5 w-5 fill-[#080D18]" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-lg font-extrabold leading-none tracking-tight text-[#FACC15] whitespace-nowrap">
              CetakKilat
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-slate-400 leading-tight truncate mt-0.5">
              {subtitle}
            </span>
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <NetworkStatusLabel manualOffline={manualOffline} isOnline={isOnline} />
        {rightSlot}
        {onOpenAlarm && (
          <button
            type="button"
            onClick={onOpenAlarm}
            aria-label="Buka pengingat alarm"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#131B2E] border border-[#23304D] text-slate-200 hover:border-[#FACC15] hover:text-[#FACC15] transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
          </button>
        )}
        <ProfileAvatarCircle
          avatarDataUrl={avatarDataUrl}
          onClick={onOpenProfile}
          ariaLabel="Buka halaman Profil"
        />
      </div>
    </header>
  );
}
