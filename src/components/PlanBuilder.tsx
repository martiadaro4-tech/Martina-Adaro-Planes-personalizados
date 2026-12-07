import {
  ArrowDown,
  ArrowUp,
  Check,
  Contact,
  Copy,
  MessageSquareText,
  Plus,
  Printer,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CoachContactInfo,
  EquipmentType,
  Exercise,
  GymClient,
  GymPlan,
  MuscleGroup,
  PlanExercise,
  PlanGoal,
  PlanLevel,
  WorkoutBlock,
  WorkoutDay,
} from '../types/gym';
import {
  formatPlanForWhatsApp,
  getDayMetrics,
  getResolvedDayBlocks,
  getWeeklyMuscleVolume,
} from '../utils/planFormatting';
import { PrintPlanModal } from './PrintPlanModal';

interface PlanBuilderProps {
  plan: GymPlan;
  exercises: Exercise[];
  clients: GymClient[];
  contactInfo: CoachContactInfo;
  onOpenContactSettings: () => void;
  onUpdatePlan: (updated: GymPlan) => void;
  onDuplicatePlan: (plan: GymPlan) => void;
  onAddCustomExercise: (exercise: Exercise) => void;
}

const GOALS: PlanGoal[] = ['Hipertrofia', 'Fuerza', 'Full Body', 'Recomposición', 'Resistencia'];
const LEVELS: PlanLevel[] = ['Inicial', 'Intermedio', 'Avanzado'];
const MUSCLES: ('Todos' | MuscleGroup)[] = [
  'Todos',
  'Pecho',
  'Espalda',
  'Piernas',
  'Hombros',
  'Brazos',
  'Core',
];
const EQUIPMENT_LIST: EquipmentType[] = ['Barra', 'Mancuernas', 'Polea', 'Máquina', 'Peso corporal'];

export function PlanBuilder({
  plan,
  exercises,
  clients,
  contactInfo,
  onOpenContactSettings,
  onUpdatePlan,
  onDuplicatePlan,
  onAddCustomExercise,
}: PlanBuilderProps) {
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<'Todos' | MuscleGroup>('Todos');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [expandedBlockNotes, setExpandedBlockNotes] = useState<Record<string, boolean>>({});
  const [selectedBlockByDay, setSelectedBlockByDay] = useState<Record<string, string>>({});
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom exercise quick-create state
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('Pecho');
  const [customEquipment, setCustomEquipment] = useState<EquipmentType>('Mancuernas');

  const safeDayIndex = Math.min(activeDayIndex, Math.max(0, plan.days.length - 1));
  const activeDay: WorkoutDay | undefined = plan.days[safeDayIndex];

  const resolvedBlocks = useMemo(
    () => (activeDay ? getResolvedDayBlocks(activeDay) : []),
    [activeDay]
  );

  const activeBlockId = useMemo(() => {
    if (!activeDay || resolvedBlocks.length === 0) return 'block-1';
    const stored = selectedBlockByDay[activeDay.id];
    if (stored && resolvedBlocks.some((b) => b.id === stored)) return stored;
    return resolvedBlocks[0].id;
  }, [activeDay, resolvedBlocks, selectedBlockByDay]);

  const activeBlockTitle = useMemo(
    () => resolvedBlocks.find((b) => b.id === activeBlockId)?.title ?? 'Bloque principal',
    [resolvedBlocks, activeBlockId]
  );

  const assignedClient = useMemo(
    () => clients.find((c) => c.id === plan.clientId),
    [clients, plan.clientId]
  );

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      const matchesMuscle = selectedMuscle === 'Todos' || ex.muscle === selectedMuscle;
      const matchesQuery =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.muscle.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q);
      return matchesMuscle && matchesQuery;
    });
  }, [exercises, searchQuery, selectedMuscle]);

  const weeklyVolume = useMemo(() => getWeeklyMuscleVolume(plan), [plan]);
  const maxMuscleSets = Math.max(10, ...weeklyVolume.map((v) => v.sets));
  const dayMetrics = activeDay ? getDayMetrics(activeDay) : { totalExercises: 0, totalSets: 0, estimatedMinutes: 0 };

  const touchPlan = (partial: Partial<GymPlan>) => {
    onUpdatePlan({
      ...plan,
      ...partial,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const updateDay = (dayIdx: number, updater: (day: WorkoutDay) => WorkoutDay) => {
    const nextDays = plan.days.map((d, i) => (i === dayIdx ? updater(d) : d));
    touchPlan({ days: nextDays });
  };

  const handleAddDay = () => {
    if (plan.days.length >= 7) return;
    const nextNum = plan.days.length + 1;
    const newDay: WorkoutDay = {
      id: `day-${Date.now()}`,
      label: `Día ${nextNum}`,
      focus: `Sesión ${nextNum}`,
      exercises: [],
    };
    touchPlan({ days: [...plan.days, newDay] });
    setActiveDayIndex(plan.days.length);
  };

  const ensureMaterializedBlocks = (day: WorkoutDay): { blocks: WorkoutBlock[]; exercises: PlanExercise[] } => {
    const blocks: WorkoutBlock[] =
      day.blocks && day.blocks.length > 0
        ? day.blocks
        : [{ id: 'block-1', title: 'Bloque 1 · Principal' }];
    const validIds = new Set(blocks.map((b) => b.id));
    const firstId = blocks[0].id;
    const exercises = day.exercises.map((ex) => ({
      ...ex,
      blockId: ex.blockId && validIds.has(ex.blockId) ? ex.blockId : firstId,
    }));
    return { blocks, exercises };
  };

  const handleDuplicateDay = (dayIdx: number) => {
    if (plan.days.length >= 7) return;
    const source = plan.days[dayIdx];
    if (!source) return;
    const copy: WorkoutDay = {
      id: `day-${Date.now()}`,
      label: `Día ${plan.days.length + 1}`,
      focus: `${source.focus} (copia)`,
      blocks: source.blocks?.map((b) => ({ ...b })),
      exercises: source.exercises.map((ex) => ({
        ...ex,
        uid: `${ex.exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
      })),
    };
    touchPlan({ days: [...plan.days, copy] });
    setActiveDayIndex(plan.days.length);
  };

  const handleDeleteDay = (dayIdx: number) => {
    if (plan.days.length <= 1) return;
    const nextDays = plan.days
      .filter((_, i) => i !== dayIdx)
      .map((d, idx) => ({ ...d, label: `Día ${idx + 1}` }));
    touchPlan({ days: nextDays });
    setActiveDayIndex(Math.max(0, dayIdx - 1));
  };

  const handleAddBlock = () => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    const nextNum = current.blocks.length + 1;
    const newBlockId = `block-${Date.now()}`;
    const newBlock: WorkoutBlock = {
      id: newBlockId,
      title: `Bloque ${nextNum}`,
    };
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: [...current.blocks, newBlock],
      exercises: current.exercises,
    }));
    setSelectedBlockByDay((prev) => ({ ...prev, [activeDay.id]: newBlockId }));
  };

  const handleUpdateBlock = (blockId: string, patch: Partial<WorkoutBlock>) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: current.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
      exercises: current.exercises,
    }));
  };

  const handleMoveBlock = (blockIdx: number, direction: -1 | 1) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    const target = blockIdx + direction;
    if (target < 0 || target >= current.blocks.length) return;
    const nextBlocks = [...current.blocks];
    const [moved] = nextBlocks.splice(blockIdx, 1);
    nextBlocks.splice(target, 0, moved);
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: nextBlocks,
      exercises: current.exercises,
    }));
  };

  const handleDeleteBlock = (blockId: string) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    if (current.blocks.length <= 1) return;
    const remaining = current.blocks.filter((b) => b.id !== blockId);
    const fallbackId = remaining[0].id;
    const nextExercises = current.exercises.map((ex) =>
      ex.blockId === blockId ? { ...ex, blockId: fallbackId } : ex
    );
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: remaining,
      exercises: nextExercises,
    }));
    if (activeBlockId === blockId) {
      setSelectedBlockByDay((prev) => ({ ...prev, [activeDay.id]: fallbackId }));
    }
  };

  const handleAddExerciseToDay = (ex: Exercise) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    const targetBlockId = current.blocks.some((b) => b.id === activeBlockId)
      ? activeBlockId
      : current.blocks[0].id;

    const newItem: PlanExercise = {
      uid: `${ex.id}-${Math.random().toString(36).slice(2, 8)}`,
      exerciseId: ex.id,
      name: ex.name,
      muscle: ex.muscle,
      equipment: ex.equipment,
      sets: ex.defaultSets,
      reps: ex.defaultReps,
      load: plan.level === 'Inicial' ? 'RPE 7' : 'RPE 8',
      restSec: ex.defaultRestSec,
      notes: '',
      blockId: targetBlockId,
    };
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: current.blocks,
      exercises: [...current.exercises, newItem],
    }));
  };

  const handleUpdateExercise = (uid: string, patch: Partial<PlanExercise>) => {
    updateDay(safeDayIndex, (day) => ({
      ...day,
      exercises: day.exercises.map((ex) => (ex.uid === uid ? { ...ex, ...patch } : ex)),
    }));
  };

  const handleMoveExerciseInBlock = (blockId: string, uid: string, direction: -1 | 1) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    const blockIndices = current.exercises
      .map((ex, idx) => (ex.blockId === blockId ? idx : -1))
      .filter((idx) => idx !== -1);

    const posInBlock = blockIndices.findIndex((idx) => current.exercises[idx].uid === uid);
    const targetPosInBlock = posInBlock + direction;
    if (posInBlock === -1 || targetPosInBlock < 0 || targetPosInBlock >= blockIndices.length) {
      return;
    }

    const fromIdx = blockIndices[posInBlock];
    const toIdx = blockIndices[targetPosInBlock];
    const nextExercises = [...current.exercises];
    const temp = nextExercises[fromIdx];
    nextExercises[fromIdx] = nextExercises[toIdx];
    nextExercises[toIdx] = temp;

    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: current.blocks,
      exercises: nextExercises,
    }));
  };

  const handleChangeExerciseBlock = (uid: string, targetBlockId: string) => {
    if (!activeDay) return;
    const current = ensureMaterializedBlocks(activeDay);
    updateDay(safeDayIndex, () => ({
      ...activeDay,
      blocks: current.blocks,
      exercises: current.exercises.map((ex) =>
        ex.uid === uid ? { ...ex, blockId: targetBlockId } : ex
      ),
    }));
  };

  const handleDuplicateRow = (ex: PlanExercise) => {
    if (!activeDay) return;
    const idx = activeDay.exercises.findIndex((item) => item.uid === ex.uid);
    if (idx === -1) return;
    updateDay(safeDayIndex, (day) => {
      const copy = [...day.exercises];
      copy.splice(idx + 1, 0, {
        ...ex,
        uid: `${ex.exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
      });
      return { ...day, exercises: copy };
    });
  };

  const handleRemoveRow = (uid: string) => {
    updateDay(safeDayIndex, (day) => ({
      ...day,
      exercises: day.exercises.filter((ex) => ex.uid !== uid),
    }));
  };

  const handleCopyWhatsApp = async () => {
    const text = formatPlanForWhatsApp(plan, assignedClient?.name, contactInfo);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2000);
    } catch {
      setCopiedWhatsApp(false);
    }
  };

  const handleCreateCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const newEx: Exercise = {
      id: `ex-custom-${Date.now()}`,
      name: trimmed,
      muscle: customMuscle,
      equipment: customEquipment,
      cue: 'Ejercicio personalizado agregado desde el constructor.',
      defaultSets: 3,
      defaultReps: '10-12',
      defaultRestSec: 75,
      isCustom: true,
    };
    onAddCustomExercise(newEx);
    handleAddExerciseToDay(newEx);
    setCustomName('');
    setShowCustomForm(false);
  };

  return (
    <div className="px-4 sm:px-8 py-6 pb-24 md:pb-10 max-w-[1400px] mx-auto print:p-0 print:max-w-none">
      {/* Top Plan Configuration Header */}
      <header className="no-print bg-white border border-[#DCEAEA] rounded-2xl p-5 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#5E7878] mb-1">
              <span>Constructor de Planes</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Actualizado {plan.updatedAt}</span>
            </div>
            <input
              type="text"
              aria-label="Nombre del plan"
              value={plan.name}
              onChange={(e) => touchPlan({ name: e.target.value })}
              className="w-full font-display text-xl sm:text-2xl font-bold text-[#0D2626] bg-transparent border-b border-transparent hover:border-[#C9DEDE] focus:border-[#0F4C4C] focus:outline-none py-0.5 transition-colors"
            />
          </div>

          {/* Primary Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenContactSettings}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#2A4545] transition-colors whitespace-nowrap shrink-0"
            >
              <Contact className="h-3.5 w-3.5 text-[#0F4C4C]" />
              <span>Mi contacto</span>
            </button>

            <button
              type="button"
              onClick={() => onDuplicatePlan(plan)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#2A4545] transition-colors whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicar</span>
            </button>

            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#2A4545] transition-colors whitespace-nowrap shrink-0"
            >
              {copiedWhatsApp ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0F4C4C]" />
                  <span className="text-[#0F4C4C] font-semibold">Copiado para WhatsApp</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Copiar texto</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>

        {/* Plan Metadata Controls */}
        <div className="mt-4 pt-4 border-t border-[#EFF5F5] grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="plan-goal" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Objetivo
            </label>
            <select
              id="plan-goal"
              value={plan.goal}
              onChange={(e) => touchPlan({ goal: e.target.value as PlanGoal })}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-medium text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="plan-level" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Nivel
            </label>
            <select
              id="plan-level"
              value={plan.level}
              onChange={(e) => touchPlan({ level: e.target.value as PlanLevel })}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-medium text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            >
              {LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="plan-weeks" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Duración (semanas)
            </label>
            <input
              id="plan-weeks"
              type="number"
              min={1}
              max={52}
              value={plan.weeks}
              onChange={(e) => touchPlan({ weeks: Math.max(1, Number(e.target.value) || 1) })}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-mono font-medium tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="plan-client" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Alumno asignado
            </label>
            <select
              id="plan-client"
              value={plan.clientId ?? ''}
              onChange={(e) => touchPlan({ clientId: e.target.value || undefined })}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-medium text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            >
              <option value="">Plantilla general (sin alumno)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <div className="no-print grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left Column: Day Tabs + Exercise Editor + Volume Summary */}
        <div className="space-y-5 min-w-0">
          {/* Day Segmented Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#E8F0F0] border border-[#DCE8E8]">
              {plan.days.map((day, idx) => {
                const isActive = idx === safeDayIndex;
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setActiveDayIndex(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#0F4C4C] text-white'
                        : 'text-[#425E5E] hover:text-[#0D2626] hover:bg-white/60'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}

              {plan.days.length < 7 && (
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#0F4C4C] hover:bg-white/70 transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Agregar día</span>
                </button>
              )}
            </div>

            {activeDay && (
              <div className="flex items-center gap-3 text-xs text-[#5E7878] tabular-nums">
                <span>{dayMetrics.totalExercises} ejercicios</span>
                <span aria-hidden="true">·</span>
                <span>{dayMetrics.totalSets} series</span>
                <span aria-hidden="true">·</span>
                <span>~{dayMetrics.estimatedMinutes} min</span>
              </div>
            )}
          </div>

          {/* Active Day Sheet */}
          {activeDay && (
            <section className="bg-white border border-[#DCEAEA] rounded-2xl overflow-hidden">
              {/* Day Focus Subheader */}
              <div className="px-5 py-4 border-b border-[#EDF4F4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <span className="font-mono text-xs font-semibold text-[#0F4C4C] bg-[#E8F2F2] px-2.5 py-1 rounded-md shrink-0">
                    {activeDay.label}
                  </span>
                  <input
                    type="text"
                    aria-label="Enfoque del día"
                    value={activeDay.focus}
                    onChange={(e) =>
                      updateDay(safeDayIndex, (d) => ({ ...d, focus: e.target.value }))
                    }
                    placeholder="Enfoque del día (ej: Empuje / Torso A)"
                    className="w-full text-sm font-semibold text-[#0D2626] bg-transparent border-b border-transparent hover:border-[#C9DEDE] focus:border-[#0F4C4C] focus:outline-none py-0.5"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddBlock}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#E8F2F2] hover:bg-[#0F4C4C] text-[#0F4C4C] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Agregar bloque</span>
                  </button>
                  {plan.days.length < 7 && (
                    <button
                      type="button"
                      onClick={() => handleDuplicateDay(safeDayIndex)}
                      className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#476464] hover:bg-[#EFF5F5] hover:text-[#0D2626] transition-colors whitespace-nowrap shrink-0"
                    >
                      Duplicar día
                    </button>
                  )}
                  {plan.days.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDay(safeDayIndex)}
                      className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#993333] hover:bg-[#FDF2F2] transition-colors whitespace-nowrap shrink-0"
                    >
                      Eliminar día
                    </button>
                  )}
                </div>
              </div>

              {/* Exercise Blocks List */}
              {resolvedBlocks.map((block, blockIdx) => {
                const isTargetBlock = block.id === activeBlockId;
                const blockSets = block.exercises.reduce((acc, e) => acc + (Number(e.sets) || 0), 0);
                const showBlockNote = Boolean(expandedBlockNotes[block.id] || block.notes);

                return (
                  <div key={block.id} className="border-b border-[#DCEAEA] last:border-b-0">
                    {/* Block Header Strip */}
                    <div
                      className={`px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EFEF] ${
                        isTargetBlock ? 'bg-[#EAF3F3]' : 'bg-[#F5F9F9]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                        <span className="font-mono text-[11px] font-semibold text-[#0F4C4C] tabular-nums shrink-0">
                          B{blockIdx + 1}
                        </span>
                        <input
                          type="text"
                          aria-label={`Nombre del bloque ${blockIdx + 1}`}
                          value={block.title}
                          onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                          placeholder={`Bloque ${blockIdx + 1}`}
                          className="w-full max-w-[280px] text-xs font-semibold text-[#0D2626] bg-transparent border-b border-transparent hover:border-[#BFD6D6] focus:border-[#0F4C4C] focus:outline-none py-0.5"
                        />
                        <span className="text-[11px] text-[#5E7878] tabular-nums whitespace-nowrap hidden sm:inline">
                          {block.exercises.length} ej. · {blockSets} series
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedBlockByDay((prev) => ({ ...prev, [activeDay.id]: block.id }))
                          }
                          className={`h-7 px-2.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isTargetBlock
                              ? 'bg-[#0F4C4C] text-white'
                              : 'bg-white border border-[#D4E4E4] text-[#355252] hover:border-[#0F4C4C]'
                          }`}
                        >
                          {isTargetBlock ? 'Destino activo' : 'Agregar aquí'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBlockNotes((prev) => ({
                              ...prev,
                              [block.id]: !prev[block.id],
                            }))
                          }
                          title="Nota del bloque (ej: Superserie / Circuito / Descanso)"
                          aria-label="Nota del bloque"
                          className={`p-1.5 rounded-md transition-colors ${
                            showBlockNote
                              ? 'text-[#0F4C4C] bg-white'
                              : 'text-[#5E7878] hover:bg-white/80 hover:text-[#0D2626]'
                          }`}
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                        </button>

                        {resolvedBlocks.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMoveBlock(blockIdx, -1)}
                              disabled={blockIdx === 0}
                              aria-label="Subir bloque"
                              className="p-1 rounded text-[#5E7878] hover:bg-white disabled:opacity-30 disabled:pointer-events-none"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveBlock(blockIdx, 1)}
                              disabled={blockIdx === resolvedBlocks.length - 1}
                              aria-label="Bajar bloque"
                              className="p-1 rounded text-[#5E7878] hover:bg-white disabled:opacity-30 disabled:pointer-events-none"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBlock(block.id)}
                              title="Eliminar bloque (mueve sus ejercicios al primer bloque)"
                              aria-label="Eliminar bloque"
                              className="p-1 rounded text-[#8D5252] hover:bg-[#FDF2F2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {showBlockNote && (
                      <div className="px-5 py-2 bg-[#F8FBFB] border-b border-[#EDF4F4]">
                        <input
                          type="text"
                          value={block.notes ?? ''}
                          onChange={(e) => handleUpdateBlock(block.id, { notes: e.target.value })}
                          placeholder="Indicaciones del bloque (ej: Superserie sin descanso · 3 rondas)..."
                          className="w-full h-7 px-2.5 rounded-md bg-white border border-[#DCEAEA] text-xs text-[#2E4A4A] placeholder:text-[#7E9696] focus:outline-none focus:border-[#0F4C4C]"
                        />
                      </div>
                    )}

                    {/* Block Exercises */}
                    {block.exercises.length === 0 ? (
                      <div className="px-6 py-7 text-center">
                        <p className="text-xs font-medium text-[#355252]">
                          Bloque vacío
                        </p>
                        <p className="text-[11px] text-[#647E7E] mt-0.5">
                          {isTargetBlock
                            ? 'Hacé clic en cualquier ejercicio del panel derecho para sumarlo a este bloque.'
                            : 'Tocá "Agregar aquí" y elegí ejercicios del panel derecho.'}
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#EDF4F4]">
                        {/* Column header on desktop */}
                        <div className="hidden sm:grid sm:grid-cols-[44px_1fr_72px_88px_100px_80px_110px] gap-3 px-5 py-2 bg-[#FAFCFC] text-[11px] font-medium text-[#5E7878]">
                          <span>Orden</span>
                          <span>Ejercicio</span>
                          <span className="text-center">Series</span>
                          <span className="text-center">Reps</span>
                          <span className="text-center">Carga / RPE</span>
                          <span className="text-center">Desc. (s)</span>
                          <span className="text-right">Acciones</span>
                        </div>

                        {block.exercises.map((ex, idx) => {
                          const showNote = Boolean(expandedNotes[ex.uid] || ex.notes);
                          return (
                            <div key={ex.uid} className="px-4 sm:px-5 py-3.5 hover:bg-[#FAFCFC] transition-colors">
                              <div className="grid grid-cols-1 sm:grid-cols-[44px_1fr_72px_88px_100px_80px_110px] gap-3 items-center">
                                {/* Order & Reorder arrows */}
                                <div className="flex sm:flex-col items-center gap-1">
                                  <span className="font-mono text-xs font-medium text-[#6A8484] tabular-nums mr-2 sm:mr-0">
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <div className="flex items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() => handleMoveExerciseInBlock(block.id, ex.uid, -1)}
                                      disabled={idx === 0}
                                      aria-label="Subir ejercicio"
                                      className="p-1 rounded text-[#5E7878] hover:bg-[#E8F0F0] disabled:opacity-30 disabled:pointer-events-none"
                                    >
                                      <ArrowUp className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleMoveExerciseInBlock(block.id, ex.uid, 1)}
                                      disabled={idx === block.exercises.length - 1}
                                      aria-label="Bajar ejercicio"
                                      className="p-1 rounded text-[#5E7878] hover:bg-[#E8F0F0] disabled:opacity-30 disabled:pointer-events-none"
                                    >
                                      <ArrowDown className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>

                                {/* Exercise Name & Unboxed Metadata */}
                                <div className="min-w-0">
                                  <input
                                    type="text"
                                    aria-label="Nombre del ejercicio"
                                    value={ex.name}
                                    onChange={(e) => handleUpdateExercise(ex.uid, { name: e.target.value })}
                                    className="w-full text-sm font-medium text-[#0D2626] bg-transparent border-b border-transparent hover:border-[#D4E4E4] focus:border-[#0F4C4C] focus:outline-none truncate"
                                  />
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#647E7E] mt-0.5">
                                    <span>{ex.muscle}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{ex.equipment}</span>
                                  </div>
                                </div>

                                {/* Editable Prescription Inputs */}
                                <div className="grid grid-cols-4 sm:contents gap-2">
                                  <div>
                                    <span className="sm:hidden block text-[10px] text-[#5E7878] mb-0.5">Series</span>
                                    <input
                                      type="number"
                                      min={1}
                                      max={12}
                                      aria-label="Series"
                                      value={ex.sets}
                                      onChange={(e) =>
                                        handleUpdateExercise(ex.uid, {
                                          sets: Math.max(1, Number(e.target.value) || 1),
                                        })
                                      }
                                      className="w-full h-8 px-1.5 rounded-lg border border-[#DCEAEA] bg-white text-center font-mono text-xs font-medium tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                                    />
                                  </div>

                                  <div>
                                    <span className="sm:hidden block text-[10px] text-[#5E7878] mb-0.5">Reps</span>
                                    <input
                                      type="text"
                                      aria-label="Repeticiones"
                                      value={ex.reps}
                                      onChange={(e) => handleUpdateExercise(ex.uid, { reps: e.target.value })}
                                      className="w-full h-8 px-1.5 rounded-lg border border-[#DCEAEA] bg-white text-center font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                                    />
                                  </div>

                                  <div>
                                    <span className="sm:hidden block text-[10px] text-[#5E7878] mb-0.5">Carga</span>
                                    <input
                                      type="text"
                                      aria-label="Carga o RPE"
                                      value={ex.load}
                                      placeholder="RPE 8"
                                      onChange={(e) => handleUpdateExercise(ex.uid, { load: e.target.value })}
                                      className="w-full h-8 px-2 rounded-lg border border-[#DCEAEA] bg-white text-center text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                                    />
                                  </div>

                                  <div>
                                    <span className="sm:hidden block text-[10px] text-[#5E7878] mb-0.5">Desc.</span>
                                    <input
                                      type="number"
                                      min={0}
                                      step={15}
                                      aria-label="Descanso en segundos"
                                      value={ex.restSec}
                                      onChange={(e) =>
                                        handleUpdateExercise(ex.uid, {
                                          restSec: Math.max(0, Number(e.target.value) || 0),
                                        })
                                      }
                                      className="w-full h-8 px-1.5 rounded-lg border border-[#DCEAEA] bg-white text-center font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                                    />
                                  </div>
                                </div>

                                {/* Row Quick Actions */}
                                <div className="flex items-center justify-end gap-1">
                                  {resolvedBlocks.length > 1 && (
                                    <select
                                      aria-label="Mover ejercicio a otro bloque"
                                      value={block.id}
                                      onChange={(e) => handleChangeExerciseBlock(ex.uid, e.target.value)}
                                      className="h-7 px-1 rounded-md border border-[#DCEAEA] bg-[#F5F8F8] font-mono text-[11px] text-[#0F4C4C] focus:outline-none focus:ring-1 focus:ring-[#0F4C4C]"
                                    >
                                      {resolvedBlocks.map((b, bIdx) => (
                                        <option key={b.id} value={b.id}>
                                          B{bIdx + 1}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedNotes((prev) => ({
                                        ...prev,
                                        [ex.uid]: !prev[ex.uid],
                                      }))
                                    }
                                    title="Agregar o ver nota técnica"
                                    aria-label="Nota técnica"
                                    className={`p-1.5 rounded-lg transition-colors ${
                                      showNote
                                        ? 'text-[#0F4C4C] bg-[#E8F2F2]'
                                        : 'text-[#6A8484] hover:bg-[#EFF5F5] hover:text-[#0D2626]'
                                    }`}
                                  >
                                    <MessageSquareText className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDuplicateRow(ex)}
                                    title="Duplicar ejercicio"
                                    aria-label="Duplicar ejercicio"
                                    className="p-1.5 rounded-lg text-[#6A8484] hover:bg-[#EFF5F5] hover:text-[#0D2626] transition-colors"
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveRow(ex.uid)}
                                    title="Quitar ejercicio"
                                    aria-label="Quitar ejercicio"
                                    className="p-1.5 rounded-lg text-[#8D5252] hover:bg-[#FDF2F2] hover:text-[#B91C1C] transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {showNote && (
                                <div className="mt-2.5 sm:pl-[56px]">
                                  <input
                                    type="text"
                                    value={ex.notes ?? ''}
                                    onChange={(e) => handleUpdateExercise(ex.uid, { notes: e.target.value })}
                                    placeholder="Indicación técnica opcional (ej: pausa de 2 segundos abajo)..."
                                    className="w-full h-8 px-3 rounded-lg bg-[#F5F8F8] border border-[#E2EEEE] text-xs text-[#2E4A4A] placeholder:text-[#7E9696] focus:outline-none focus:border-[#0F4C4C]"
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* Weekly Muscle Volume Breakdown */}
          <section className="bg-white border border-[#DCEAEA] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-sm font-semibold text-[#0D2626]">
                Volumen semanal por grupo muscular
              </h2>
              <span className="text-xs text-[#5E7878] tabular-nums">
                Total: {weeklyVolume.reduce((acc, v) => acc + v.sets, 0)} series/semana
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {weeklyVolume.map((item) => {
                const widthPct = Math.min(100, Math.round((item.sets / maxMuscleSets) * 100));
                return (
                  <div key={item.muscle}>
                    <div className="flex items-baseline justify-between text-xs mb-1.5">
                      <span className="font-medium text-[#2F4B4B]">{item.muscle}</span>
                      <span className="font-mono font-semibold text-[#0F4C4C] tabular-nums">
                        {item.sets}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E8F0F0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0F4C4C] transition-all duration-200"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: 1-Click Exercise Picker */}
        <aside className="bg-white border border-[#DCEAEA] rounded-2xl p-4 xl:sticky xl:top-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-sm font-semibold text-[#0D2626]">
              Agregar ejercicios
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="text-xs font-medium text-[#0F4C4C] hover:underline whitespace-nowrap shrink-0"
            >
              {showCustomForm ? 'Cancelar' : '+ Personalizado'}
            </button>
          </div>
          <p className="text-[11px] text-[#5E7878] mb-3 truncate">
            Destino: <span className="font-medium text-[#0F4C4C]">{activeBlockTitle}</span>
          </p>

          {showCustomForm && (
            <form
              onSubmit={handleCreateCustomExercise}
              className="mb-4 p-3 rounded-xl bg-[#F5F8F8] border border-[#DCEAEA] space-y-2.5"
            >
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Nombre del ejercicio..."
                className="w-full h-8 px-2.5 rounded-lg bg-white border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                  className="h-8 px-2 rounded-lg bg-white border border-[#DCEAEA] text-xs text-[#0D2626]"
                >
                  {MUSCLES.filter((m) => m !== 'Todos').map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value as EquipmentType)}
                  className="h-8 px-2 rounded-lg bg-white border border-[#DCEAEA] text-xs text-[#0D2626]"
                >
                  {EQUIPMENT_LIST.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full h-8 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
              >
                Guardar y agregar al día
              </button>
            </form>
          )}

          {/* Live Search */}
          <div className="relative mb-3">
            <Search className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar ejercicio o equipo..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] placeholder:text-[#7B9494] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          {/* Muscle Filter Tabs */}
          <div className="flex flex-wrap gap-1 mb-3">
            {MUSCLES.map((m) => {
              const active = selectedMuscle === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMuscle(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F4C4C] text-white'
                      : 'bg-[#EFF5F5] text-[#456262] hover:text-[#0D2626]'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          {/* Quick-Add Exercise List */}
          <div className="max-h-[420px] overflow-y-auto divide-y divide-[#EFF5F5] pr-1">
            {filteredExercises.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#647E7E]">
                No se encontraron ejercicios con ese filtro.
              </p>
            ) : (
              filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleAddExerciseToDay(ex)}
                  className="w-full py-2.5 px-2 flex items-center justify-between gap-2 text-left hover:bg-[#F3F8F8] rounded-lg transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#0D2626] truncate">{ex.name}</p>
                    <p className="text-[11px] text-[#647E7E] truncate">
                      {ex.muscle} · {ex.equipment} ·{' '}
                      <span className="font-mono tabular-nums">
                        {ex.defaultSets}x{ex.defaultReps}
                      </span>
                    </p>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F2F2] text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-white transition-colors">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>
      </div>

      {showPrintModal && (
        <PrintPlanModal
          plan={plan}
          client={assignedClient}
          contactInfo={contactInfo}
          onEditContact={() => {
            setShowPrintModal(false);
            onOpenContactSettings();
          }}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}
