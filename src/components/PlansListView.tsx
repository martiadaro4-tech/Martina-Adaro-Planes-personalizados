import { Check, Copy, FolderPlus, Pencil, Printer, Search, Share2, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CoachContactInfo, GymClient, GymPlan, PlanGoal } from '../types/gym';
import { formatPlanForWhatsApp } from '../utils/planFormatting';
import { PrintPlanModal } from './PrintPlanModal';

interface PlansListViewProps {
  plans: GymPlan[];
  clients: GymClient[];
  activePlanId: string;
  contactInfo: CoachContactInfo;
  onOpenPlan: (planId: string) => void;
  onDuplicatePlan: (plan: GymPlan) => void;
  onDeletePlan: (planId: string) => void;
  onCreateNewPlan: () => void;
}

const GOAL_FILTERS: ('Todos' | PlanGoal)[] = [
  'Todos',
  'Hipertrofia',
  'Fuerza',
  'Full Body',
  'Recomposición',
  'Resistencia',
];

export function PlansListView({
  plans,
  clients,
  activePlanId,
  contactInfo,
  onOpenPlan,
  onDuplicatePlan,
  onDeletePlan,
  onCreateNewPlan,
}: PlansListViewProps) {
  const [search, setSearch] = useState('');
  const [goalFilter, setGoalFilter] = useState<'Todos' | PlanGoal>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [printingPlan, setPrintingPlan] = useState<GymPlan | null>(null);

  const filteredPlans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((p) => {
      const matchesGoal = goalFilter === 'Todos' || p.goal === goalFilter;
      const clientName = clients.find((c) => c.id === p.clientId)?.name.toLowerCase() ?? '';
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.goal.toLowerCase().includes(q) || clientName.includes(q);
      return matchesGoal && matchesQuery;
    });
  }, [plans, clients, search, goalFilter]);

  const handleCopy = async (plan: GymPlan) => {
    const client = clients.find((c) => c.id === plan.clientId);
    const text = formatPlanForWhatsApp(plan, client?.name, contactInfo);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(plan.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="px-4 sm:px-8 py-6 pb-24 md:pb-10 max-w-[1200px] mx-auto print:p-0 print:max-w-none">
      <div className="no-print">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D2626]">Mis Planes y Plantillas</h1>
          <p className="text-sm text-[#5E7878] mt-0.5">
            Editá, duplicá o compartí cualquiera de tus rutinas guardadas.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNewPlan}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Nuevo plan</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E8F0F0] border border-[#DCE8E8]">
          {GOAL_FILTERS.map((goal) => {
            const active = goalFilter === goal;
            return (
              <button
                key={goal}
                type="button"
                onClick={() => setGoalFilter(goal)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'bg-white text-[#0F4C4C] shadow-xs' : 'text-[#496666] hover:text-[#0D2626]'
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar plan o alumno..."
            className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-[#DCEAEA] text-xs text-[#0D2626] placeholder:text-[#7B9494] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
          />
        </div>
      </div>

      {/* Plans Grid */}
      {filteredPlans.length === 0 ? (
        <div className="bg-white border border-[#DCEAEA] rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-[#0D2626]">No hay planes que coincidan</p>
          <p className="text-xs text-[#5E7878] mt-1">
            Probá limpiando los filtros o creá un nuevo plan desde cero.
          </p>
          <button
            type="button"
            onClick={onCreateNewPlan}
            className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0F4C4C] text-white text-xs font-semibold hover:bg-[#146363] transition-colors"
          >
            Crear primer plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPlans.map((plan) => {
            const client = clients.find((c) => c.id === plan.clientId);
            const totalExercises = plan.days.reduce((sum, d) => sum + d.exercises.length, 0);
            const isCurrent = plan.id === activePlanId;

            return (
              <article
                key={plan.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between transition-colors ${
                  isCurrent ? 'border-[#0F4C4C]' : 'border-[#DCEAEA] hover:border-[#A8CCCC]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-[#0D2626] truncate">
                        {plan.name}
                      </h2>
                      <p className="text-xs text-[#5E7878] mt-1 tabular-nums">
                        {plan.goal} · Nivel {plan.level} · {plan.days.length} días · {plan.weeks} sem
                      </p>
                    </div>
                    {isCurrent && (
                      <span className="text-[11px] font-semibold text-[#0F4C4C] whitespace-nowrap shrink-0">
                        En edición
                      </span>
                    )}
                  </div>

                  {/* Day Focus Preview (Clean unboxed list) */}
                  <div className="mt-4 pt-3 border-t border-[#EFF5F5] space-y-1">
                    {plan.days.slice(0, 3).map((d) => (
                      <div key={d.id} className="flex items-center justify-between text-xs">
                        <span className="text-[#2C4747] truncate pr-3">
                          <span className="font-mono font-medium text-[#0F4C4C]">{d.label}</span> · {d.focus}
                        </span>
                        <span className="font-mono text-[11px] text-[#6B8585] tabular-nums shrink-0">
                          {d.exercises.length} ej.
                        </span>
                      </div>
                    ))}
                    {plan.days.length > 3 && (
                      <p className="text-[11px] text-[#6B8585] tabular-nums">
                        +{plan.days.length - 3} días más
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#EFF5F5] flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#5E7878] truncate">
                    {client ? `Alumno: ${client.name}` : `${totalExercises} ejercicios totales`}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(plan)}
                      title="Copiar texto para WhatsApp"
                      className="h-8 px-2.5 rounded-lg border border-[#DCEAEA] text-xs font-medium text-[#355252] hover:bg-[#F2F7F7] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedId === plan.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0F4C4C]" />
                          <span className="text-[#0F4C4C]">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Texto</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPrintingPlan(plan)}
                      title="Vista previa PDF / Imprimir"
                      aria-label="Vista previa PDF / Imprimir"
                      className="h-8 w-8 rounded-lg border border-[#DCEAEA] text-[#355252] hover:bg-[#F2F7F7] inline-flex items-center justify-center transition-colors"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDuplicatePlan(plan)}
                      title="Duplicar plan"
                      aria-label="Duplicar plan"
                      className="h-8 w-8 rounded-lg border border-[#DCEAEA] text-[#355252] hover:bg-[#F2F7F7] inline-flex items-center justify-center transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>

                    {plans.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeletePlan(plan.id)}
                        title="Eliminar plan"
                        aria-label="Eliminar plan"
                        className="h-8 w-8 rounded-lg border border-[#DCEAEA] text-[#8D5252] hover:bg-[#FDF2F2] hover:text-[#B91C1C] inline-flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenPlan(plan.id)}
                      className="h-8 px-3 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Editar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>

      {printingPlan && (
        <PrintPlanModal
          plan={printingPlan}
          client={clients.find((c) => c.id === printingPlan.clientId)}
          contactInfo={contactInfo}
          onClose={() => setPrintingPlan(null)}
        />
      )}
    </div>
  );
}
