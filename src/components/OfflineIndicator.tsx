import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#0B3B3B] border border-[#1E6060] px-3.5 py-2 text-xs font-medium text-white shadow-sm">
      <span className="h-2 w-2 rounded-full bg-[#FBBF24] animate-pulse" />
      <span>Sin conexión — Trabajando con datos locales guardados</span>
    </div>
  );
}
