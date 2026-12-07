import { ArrowRight, BellRing, CalendarClock, Dumbbell, Layers, Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { PlanGoal, PlanLevel } from '../types/gym';

interface HomeWorkspaceProps {
  onQuickCreate: (params: {
    promptText: string;
    goal: PlanGoal;
    daysCount: number;
    level: PlanLevel;
  }) => void;
  onStartBlankPlan: () => void;
  onLoadTemplate: (templateId: string) => void;
  onOpenExpiringClients: () => void;
  onOpenPendingFees: () => void;
  onOpenWorkspaceSync: () => void;
  onOpenBuilder: () => void;
  onOpenPlans: () => void;
  expiringCount: number;
  pendingFeesCount: number;
  clientsCount: number;
}

const GOALS: PlanGoal[] = ['Hipertrofia', 'Fuerza', 'Full Body', 'Recomposición', 'Resistencia'];
const LEVELS: PlanLevel[] = ['Inicial', 'Intermedio', 'Avanzado'];
const DAYS_OPTIONS = [2, 3, 4, 5, 6];

export function HomeWorkspace({
  onQuickCreate,
  onStartBlankPlan,
  onLoadTemplate,
  onOpenExpiringClients,
  onOpenPendingFees,
  onOpenWorkspaceSync,
  onOpenBuilder,
  onOpenPlans,
  expiringCount,
  pendingFeesCount,
  clientsCount,
}: HomeWorkspaceProps) {
  const [promptText, setPromptText] = useState('');
  const [goal, setGoal] = useState<PlanGoal>('Hipertrofia');
  const [daysCount, setDaysCount] = useState<number>(4);
  const [level, setLevel] = useState<PlanLevel>('Intermedio');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickCreate({ promptText, goal, daysCount, level });
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center px-4 sm:px-8 py-8 pb-24 md:pb-12">
      {/* Top centered workspace switcher echoing the clean reference layout */}
      <div className="mb-12 inline-flex items-center gap-1 p-1 rounded-full bg-[#E8F0F0] border border-[#DCE8E8]">
        <button
          type="button"
          className="px-4 py-1.5 rounded-full text-xs font-medium bg-white text-[#0F4C4C] shadow-xs whitespace-nowrap shrink-0"
        >
          Creador Rápido
        </button>
        <button
          type="button"
          onClick={onOpenBuilder}
          className="px-4 py-1.5 rounded-full text-xs font-medium text-[#4A6666] hover:text-[#0D2626] transition-colors whitespace-nowrap shrink-0"
        >
          Constructor
        </button>
        <button
          type="button"
          onClick={onOpenPlans}
          className="px-4 py-1.5 rounded-full text-xs font-medium text-[#4A6666] hover:text-[#0D2626] transition-colors whitespace-nowrap shrink-0"
        >
          Mis Planes
        </button>
      </div>

      {/* Centered Hero & Composer */}
      <div className="w-full max-w-[680px]">
        <div className="flex flex-col items-center text-center mb-7">
          <img
            src="/assets/aistudio/Logo_entrenamiento_personalizado_380bbf6f.png"
            alt="Martina Adaro Entrenamiento Personalizado"
            referrerPolicy="no-referrer"
            className="h-14 sm:h-16 w-auto object-contain mix-blend-multiply mb-4"
          />
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#0D2626] text-balance">
            Armá un plan en segundos
          </h1>
        </div>

        {/* Minimalist Composer Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DCEAEA] rounded-2xl p-4 sm:p-5 shadow-[0_6px_28px_rgba(15,76,76,0.05)]"
        >
          <label htmlFor="quick-plan-input" className="sr-only">
            Nombre o enfoque del plan de gimnasio
          </label>
          <textarea
            id="quick-plan-input"
            rows={2}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="¿Qué rutina querés crear hoy? Ej: Torso y pierna 4 días, o énfasis en glúteo sin barra..."
            className="w-full resize-none bg-transparent text-[15px] text-[#0D2626] placeholder:text-[#7D9595] focus:outline-none leading-relaxed"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onQuickCreate({ promptText, goal, daysCount, level });
              }
            }}
          />

          <div className="mt-4 pt-3 border-t border-[#EFF5F5] flex flex-wrap items-center justify-between gap-3">
            {/* Functional Quick Selectors */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onStartBlankPlan}
                title="Empezar un plan vacío desde cero"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DCEAEA] text-xs font-medium text-[#355252] hover:bg-[#F2F7F7] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 text-[#0F4C4C]" />
                <span>En blanco</span>
              </button>

              <select
                aria-label="Objetivo del plan"
                value={goal}
                onChange={(e) => setGoal(e.target.value as PlanGoal)}
                className="h-9 px-2.5 rounded-lg bg-[#EFF5F5] text-xs font-medium text-[#0D2626] border border-transparent hover:border-[#C9DEDE] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] cursor-pointer"
              >
                {GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                aria-label="Días por semana"
                value={daysCount}
                onChange={(e) => setDaysCount(Number(e.target.value))}
                className="h-9 px-2.5 rounded-lg bg-[#EFF5F5] text-xs font-medium text-[#0D2626] border border-transparent hover:border-[#C9DEDE] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] cursor-pointer tabular-nums"
              >
                {DAYS_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} días/sem
                  </option>
                ))}
              </select>

              <select
                aria-label="Nivel del alumno"
                value={level}
                onChange={(e) => setLevel(e.target.value as PlanLevel)}
                className="h-9 px-2.5 rounded-lg bg-[#EFF5F5] text-xs font-medium text-[#0D2626] border border-transparent hover:border-[#C9DEDE] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] cursor-pointer"
              >
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    Nivel {lv}
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Petrol Green CTA */}
            <button
              type="submit"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C4C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Generar plan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>

        {/* Monthly Fee Reminders Callout when pending */}
        {(pendingFeesCount > 0 || expiringCount > 0) && (
          <div className="mt-6 rounded-xl bg-[#E7F2F2] border border-[#BBD6D6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BellRing className="h-4 w-4 text-[#0F4C4C] shrink-0" />
              <p className="text-xs text-[#0B3B3B] truncate tabular-nums">
                {pendingFeesCount > 0 ? (
                  <>
                    <strong className="font-semibold">{pendingFeesCount}</strong>{' '}
                    {pendingFeesCount === 1
                      ? 'alumno con cuota vencida o por vencer este mes'
                      : 'alumnos con cuota vencida o por vencer este mes'}
                  </>
                ) : (
                  <>
                    <strong className="font-semibold">{expiringCount}</strong>{' '}
                    {expiringCount === 1
                      ? 'plan próximo a vencer'
                      : 'planes próximos a vencer'}
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenWorkspaceSync}
                className="h-8 px-3 rounded-lg bg-white border border-[#BBD6D6] hover:bg-[#F4FAFA] text-[#0F4C4C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Calendar y Mail
              </button>
              {pendingFeesCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenPendingFees}
                  className="h-8 px-3 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Recordar cuotas
                </button>
              )}
            </div>
          </div>
        )}

        {/* Quiet 2x2 Suggestion Grid */}
        <div className="mt-7">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-xs font-medium text-[#5D7878]">Atajos para empezar</h2>
            <span className="text-xs text-[#6B8585] tabular-nums">
              {clientsCount} alumnos activos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onLoadTemplate('plan-upper-lower-4d')}
              className="group flex items-start gap-3.5 text-left bg-white border border-[#E0ECEC] hover:border-[#99C2C1] rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F1] text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-white transition-colors">
                <Layers className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0D2626] truncate">
                  Torso / Pierna 4 días
                </p>
                <p className="text-xs text-[#5E7878] mt-0.5 truncate">
                  Hipertrofia equilibrada · Intermedio
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onLoadTemplate('plan-ppl-3d')}
              className="group flex items-start gap-3.5 text-left bg-white border border-[#E0ECEC] hover:border-[#99C2C1] rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F1] text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-white transition-colors">
                <Dumbbell className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0D2626] truncate">
                  Push / Pull / Legs 3 días
                </p>
                <p className="text-xs text-[#5E7878] mt-0.5 truncate">
                  Empuje, tirón y pierna · 6 semanas
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onLoadTemplate('plan-fullbody-3d')}
              className="group flex items-start gap-3.5 text-left bg-white border border-[#E0ECEC] hover:border-[#99C2C1] rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F1] text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-white transition-colors">
                <Sparkles className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0D2626] truncate">
                  Full Body Principiantes
                </p>
                <p className="text-xs text-[#5E7878] mt-0.5 truncate">
                  Base técnica de cuerpo completo · 3 días
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenExpiringClients}
              className="group flex items-start gap-3.5 text-left bg-white border border-[#E0ECEC] hover:border-[#99C2C1] rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F1F1] text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-white transition-colors">
                <CalendarClock className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0D2626] truncate">
                  Planes por vencer
                </p>
                <p className="text-xs text-[#5E7878] mt-0.5 truncate tabular-nums">
                  {expiringCount > 0
                    ? `${expiringCount} alumnos requieren renovación esta semana`
                    : 'Todos los planes están al día'}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
