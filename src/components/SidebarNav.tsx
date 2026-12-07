import { CalendarClock, Cloud, Contact, Dumbbell, FolderKanban, Home, Layers, Users } from 'lucide-react';
import { AppView, CoachContactInfo } from '../types/gym';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  plansCount: number;
  expiringClientsCount: number;
  contactInfo: CoachContactInfo;
  onOpenContactSettings: () => void;
  onOpenWorkspaceSync: () => void;
  onOpenCloudSync: () => void;
  isCloudConnected: boolean;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'constructor', label: 'Constructor', icon: Layers },
  { id: 'planes', label: 'Mis Planes', icon: FolderKanban },
  { id: 'ejercicios', label: 'Ejercicios', icon: Dumbbell },
  { id: 'alumnos', label: 'Alumnos', icon: Users },
];

export function SidebarNav({
  activeView,
  onSelectView,
  plansCount,
  expiringClientsCount,
  contactInfo,
  onOpenContactSettings,
  onOpenWorkspaceSync,
  onOpenCloudSync,
  isCloudConnected,
}: SidebarNavProps) {
  const hasContactDetails = Boolean(contactInfo.phone || contactInfo.instagram || contactInfo.email);

  return (
    <>
      {/* Desktop deep petrol-green signature sidebar */}
      <aside className="no-print hidden md:flex md:w-[232px] md:shrink-0 md:flex-col md:justify-between bg-[#0B3B3B] text-white border-r border-[#082B2B] px-4 py-6">
        <div>
          {/* Brand logo inside crisp white frame */}
          <button
            type="button"
            onClick={() => onSelectView('inicio')}
            aria-label="Martina Adaro Entrenamiento Personalizado — Ir al inicio"
            className="w-full flex items-center justify-center bg-white rounded-xl px-3 py-2.5 mb-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AC7C7]"
          >
            <img
              src="/assets/aistudio/Logo_entrenamiento_personalizado_380bbf6f.png"
              alt="Martina Adaro Entrenamiento Personalizado"
              referrerPolicy="no-referrer"
              className="w-full max-w-[176px] h-auto object-contain"
            />
          </button>

          <nav aria-label="Navegación principal" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const countLabel =
                item.id === 'planes'
                  ? plansCount
                  : item.id === 'alumnos' && expiringClientsCount > 0
                  ? expiringClientsCount
                  : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AC7C7] ${
                    isActive
                      ? 'bg-white text-[#0B3B3B] font-semibold'
                      : 'text-[#CBE4E4] hover:bg-[#134F4F] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                    <span>{item.label}</span>
                  </span>
                  {countLabel !== null && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-[#0F4C4C] font-semibold' : 'text-[#8BBABA]'
                      }`}
                    >
                      {countLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#185656] pt-4 space-y-2.5">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">{contactInfo.displayName}</p>
            <p className="text-[11px] text-[#9CC7C7] mt-0.5 truncate">
              {hasContactDetails ? contactInfo.instagram || contactInfo.phone || contactInfo.email : 'Entrenamiento Personalizado'}
            </p>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenCloudSync}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-[#236A6A] bg-[#124D4D] hover:bg-[#175F5F] text-xs font-medium text-white transition-colors whitespace-nowrap"
            >
              <span className="flex items-center gap-2">
                <Cloud className="h-3.5 w-3.5 shrink-0 text-[#9AD4D4]" />
                <span>{isCloudConnected ? 'Nube activa' : 'Sincronizar nube'}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenWorkspaceSync}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border border-[#236A6A] bg-[#124D4D] hover:bg-[#175F5F] text-xs font-medium text-white transition-colors whitespace-nowrap"
            >
              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#9AD4D4]" />
              <span>Calendar y Mail</span>
            </button>
            <button
              type="button"
              onClick={onOpenContactSettings}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border border-[#236A6A] bg-[#124D4D] hover:bg-[#175F5F] text-xs font-medium text-white transition-colors whitespace-nowrap"
            >
              <Contact className="h-3.5 w-3.5 shrink-0 text-[#9AD4D4]" />
              <span>Mis datos de contacto</span>
            </button>
            <PWAInstallButton variant="sidebar" />
          </div>
        </div>
      </aside>

      {/* Mobile compact bottom bar (<= 15% height) */}
      <nav
        aria-label="Navegación móvil"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B3B3B] border-t border-[#165252] px-2 py-1.5 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#0B3B3B] bg-white font-semibold' : 'text-[#CBE4E4]'
              }`}
            >
              <Icon className="h-[18px] w-[18px] mb-0.5" strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
