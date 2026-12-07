import { Check, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EquipmentType, Exercise, MuscleGroup } from '../types/gym';

interface ExerciseLibraryViewProps {
  exercises: Exercise[];
  activePlanName: string;
  onAddExercise: (exercise: Exercise) => void;
  onAddToActivePlan: (exercise: Exercise) => void;
}

const MUSCLES: ('Todos' | MuscleGroup)[] = [
  'Todos',
  'Pecho',
  'Espalda',
  'Piernas',
  'Hombros',
  'Brazos',
  'Core',
];
const EQUIPMENT: ('Todos' | EquipmentType)[] = [
  'Todos',
  'Barra',
  'Mancuernas',
  'Polea',
  'Máquina',
  'Peso corporal',
];

export function ExerciseLibraryView({
  exercises,
  activePlanName,
  onAddExercise,
  onAddToActivePlan,
}: ExerciseLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState<'Todos' | MuscleGroup>('Todos');
  const [equipment, setEquipment] = useState<'Todos' | EquipmentType>('Todos');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('Pecho');
  const [newEquip, setNewEquip] = useState<EquipmentType>('Mancuernas');
  const [newCue, setNewCue] = useState('');
  const [newSets, setNewSets] = useState(3);
  const [newReps, setNewReps] = useState('10-12');
  const [newRest, setNewRest] = useState(75);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      const mMuscle = muscle === 'Todos' || ex.muscle === muscle;
      const mEquip = equipment === 'Todos' || ex.equipment === equipment;
      const mQuery = !q || ex.name.toLowerCase().includes(q) || ex.cue.toLowerCase().includes(q);
      return mMuscle && mEquip && mQuery;
    });
  }, [exercises, search, muscle, equipment]);

  const handleQuickAddToPlan = (ex: Exercise) => {
    onAddToActivePlan(ex);
    setAddedId(ex.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddExercise({
      id: `ex-custom-${Date.now()}`,
      name: name.trim(),
      muscle: newMuscle,
      equipment: newEquip,
      cue: newCue.trim() || 'Ejecución controlada en todo el rango de movimiento.',
      defaultSets: Math.max(1, newSets),
      defaultReps: newReps.trim() || '10-12',
      defaultRestSec: Math.max(15, newRest),
      isCustom: true,
    });
    setName('');
    setNewCue('');
    setShowCreate(false);
  };

  return (
    <div className="px-4 sm:px-8 py-6 pb-24 md:pb-10 max-w-[1200px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D2626]">Biblioteca de Ejercicios</h1>
          <p className="text-sm text-[#5E7878] mt-0.5 tabular-nums">
            {exercises.length} ejercicios disponibles · Plan activo: {activePlanName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{showCreate ? 'Cerrar formulario' : 'Nuevo ejercicio'}</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-[#DCEAEA] rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-6 gap-4"
        >
          <div className="sm:col-span-3">
            <label htmlFor="ex-name" className="block text-xs font-medium text-[#476464] mb-1">
              Nombre del ejercicio
            </label>
            <input
              id="ex-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Press inclinado en multipower"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="ex-muscle" className="block text-xs font-medium text-[#476464] mb-1">
              Grupo muscular
            </label>
            <select
              id="ex-muscle"
              value={newMuscle}
              onChange={(e) => setNewMuscle(e.target.value as MuscleGroup)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            >
              {MUSCLES.filter((m) => m !== 'Todos').map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ex-equip" className="block text-xs font-medium text-[#476464] mb-1">
              Equipamiento
            </label>
            <select
              id="ex-equip"
              value={newEquip}
              onChange={(e) => setNewEquip(e.target.value as EquipmentType)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            >
              {EQUIPMENT.filter((eq) => eq !== 'Todos').map((eq) => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="ex-cue" className="block text-xs font-medium text-[#476464] mb-1">
              Indicación técnica
            </label>
            <input
              id="ex-cue"
              type="text"
              value={newCue}
              onChange={(e) => setNewCue(e.target.value)}
              placeholder="Ej: Mantener codos a 45° y bajar controlado."
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            />
          </div>

          <div>
            <label htmlFor="ex-sets" className="block text-xs font-medium text-[#476464] mb-1">
              Series base
            </label>
            <input
              id="ex-sets"
              type="number"
              min={1}
              max={10}
              value={newSets}
              onChange={(e) => setNewSets(Number(e.target.value) || 3)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-mono tabular-nums text-[#0D2626]"
            />
          </div>

          <div>
            <label htmlFor="ex-reps" className="block text-xs font-medium text-[#476464] mb-1">
              Reps base
            </label>
            <input
              id="ex-reps"
              type="text"
              value={newReps}
              onChange={(e) => setNewReps(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-mono tabular-nums text-[#0D2626]"
            />
          </div>

          <div>
            <label htmlFor="ex-rest" className="block text-xs font-medium text-[#476464] mb-1">
              Descanso (s)
            </label>
            <input
              id="ex-rest"
              type="number"
              min={15}
              step={15}
              value={newRest}
              onChange={(e) => setNewRest(Number(e.target.value) || 60)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-mono tabular-nums text-[#0D2626]"
            />
          </div>

          <div className="sm:col-span-6 flex justify-end">
            <button
              type="submit"
              className="h-9 px-5 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
            >
              Guardar en biblioteca
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E8F0F0] border border-[#DCE8E8]">
          {MUSCLES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscle(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                muscle === m ? 'bg-white text-[#0F4C4C] shadow-xs' : 'text-[#496666] hover:text-[#0D2626]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filtrar por equipamiento"
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as 'Todos' | EquipmentType)}
            className="h-9 px-3 rounded-xl bg-white border border-[#DCEAEA] text-xs font-medium text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
          >
            {EQUIPMENT.map((eq) => (
              <option key={eq} value={eq}>
                {eq === 'Todos' ? 'Todo equipo' : eq}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-64">
            <Search className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ejercicio..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-[#DCEAEA] text-xs text-[#0D2626] placeholder:text-[#7B9494] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>
        </div>
      </div>

      {/* Exercise Table */}
      <div className="bg-white border border-[#DCEAEA] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#5E7878]">
            No se encontraron ejercicios con los filtros actuales.
          </div>
        ) : (
          <div className="divide-y divide-[#EDF4F4]">
            {filtered.map((ex) => {
              const isJustAdded = addedId === ex.id;
              return (
                <div
                  key={ex.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFCFC] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-sm font-semibold text-[#0D2626]">{ex.name}</h2>
                      <span className="text-xs text-[#5E7878] whitespace-nowrap">
                        {ex.muscle} · {ex.equipment}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E7878] mt-1">{ex.cue}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="font-mono text-xs text-[#355252] tabular-nums">
                      {ex.defaultSets}x{ex.defaultReps} · {ex.defaultRestSec}s
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAddToPlan(ex)}
                      className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        isJustAdded
                          ? 'bg-[#0F4C4C] text-white'
                          : 'bg-[#E8F2F2] text-[#0F4C4C] hover:bg-[#0F4C4C] hover:text-white'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Agregado al Día 1</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Agregar al plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
