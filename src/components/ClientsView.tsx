import { BellRing, CalendarClock, CheckCircle2, ClipboardList, Plus, Search, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ClientStatus,
  CoachContactInfo,
  GymClient,
  GymPlan,
  PlanGoal,
  PlanLevel,
} from '../types/gym';
import {
  formatClientBiometrics,
  getClientFeeStatus,
  getCurrentMonthKey,
} from '../utils/planFormatting';
import { ClientProfileView } from './ClientProfileView';
import { FeeReminderModal } from './FeeReminderModal';

export type ClientsFilterOption = 'Todos' | ClientStatus | 'Cuota pendiente';

interface ClientsViewProps {
  clients: GymClient[];
  plans: GymPlan[];
  contactInfo?: CoachContactInfo;
  initialFilter?: ClientsFilterOption;
  onAddClient: (client: GymClient) => void;
  onUpdateClient: (updated: GymClient) => void;
  onAssignPlanToClient: (clientId: string, planId: string) => void;
  onCreatePlanForClient: (client: GymClient) => void;
  onOpenPlan: (planId: string) => void;
  onOpenWorkspaceSync?: () => void;
}

const STATUS_FILTERS: ClientsFilterOption[] = [
  'Todos',
  'Activo',
  'Por vencer',
  'Sin plan',
  'Cuota pendiente',
];
const GOALS: PlanGoal[] = ['Hipertrofia', 'Fuerza', 'Full Body', 'Recomposición', 'Resistencia'];
const LEVELS: PlanLevel[] = ['Inicial', 'Intermedio', 'Avanzado'];

export function ClientsView({
  clients,
  plans,
  contactInfo,
  initialFilter = 'Todos',
  onAddClient,
  onUpdateClient,
  onAssignPlanToClient,
  onCreatePlanForClient,
  onOpenPlan,
  onOpenWorkspaceSync,
}: ClientsViewProps) {
  const [statusFilter, setStatusFilter] = useState<ClientsFilterOption>(initialFilter);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [reminderClientId, setReminderClientId] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDueDay, setNewDueDay] = useState('10');
  const [newMonthlyFee, setNewMonthlyFee] = useState('');
  const [newGoal, setNewGoal] = useState<PlanGoal>('Hipertrofia');
  const [newLevel, setNewLevel] = useState<PlanLevel>('Inicial');
  const [newWeightKg, setNewWeightKg] = useState('');
  const [newHeightCm, setNewHeightCm] = useState('');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) ?? null,
    [clients, selectedClientId]
  );

  const reminderClient = useMemo(
    () => clients.find((c) => c.id === reminderClientId) ?? null,
    [clients, reminderClientId]
  );

  const pendingFeeClients = useMemo(
    () => clients.filter((c) => getClientFeeStatus(c).needsReminder),
    [clients]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      const mStatus =
        statusFilter === 'Todos'
          ? true
          : statusFilter === 'Cuota pendiente'
          ? getClientFeeStatus(c).state !== 'paid' && getClientFeeStatus(c).state !== 'unset'
          : c.status === statusFilter;
      const mQuery = !q || c.name.toLowerCase().includes(q) || c.goal.toLowerCase().includes(q);
      return mStatus && mQuery;
    });
  }, [clients, statusFilter, search]);

  if (selectedClient) {
    return (
      <ClientProfileView
        client={selectedClient}
        plans={plans}
        contactInfo={contactInfo}
        onBack={() => setSelectedClientId(null)}
        onUpdateClient={onUpdateClient}
        onAssignPlanToClient={onAssignPlanToClient}
        onOpenPlan={onOpenPlan}
        onCreatePlanForClient={onCreatePlanForClient}
      />
    );
  }

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const createdId = `cli-${Date.now()}`;
    const parsedDueDay = newDueDay ? Math.min(31, Math.max(1, Number(newDueDay))) : undefined;
    onAddClient({
      id: createdId,
      name: newName.trim(),
      goal: newGoal,
      level: newLevel,
      phone: newPhone.trim() || undefined,
      weightKg: newWeightKg.trim() || undefined,
      heightCm: newHeightCm.trim() || undefined,
      birthDate: newBirthDate || undefined,
      renewalDate: 'Sin fecha',
      status: 'Sin plan',
      monthlyFee: newMonthlyFee.trim() || undefined,
      paymentDueDay: parsedDueDay,
      notes: newNotes.trim(),
      evaluations: [],
    });
    setNewName('');
    setNewPhone('');
    setNewDueDay('10');
    setNewMonthlyFee('');
    setNewWeightKg('');
    setNewHeightCm('');
    setNewBirthDate('');
    setNewNotes('');
    setShowAdd(false);
  };

  const currentMonthKey = getCurrentMonthKey();

  return (
    <div className="px-4 sm:px-8 py-6 pb-24 md:pb-10 max-w-[1280px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D2626]">Alumnos y Perfiles</h1>
          <p className="text-sm text-[#5E7878] mt-0.5 tabular-nums">
            {clients.length} alumnos registrados · Planes, fichas de movilidad y cuotas del mes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenWorkspaceSync && (
            <button
              type="button"
              onClick={onOpenWorkspaceSync}
              className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl bg-white border border-[#DCEAEA] hover:bg-[#F2F7F7] text-[#0F4C4C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <CalendarClock className="h-4 w-4" />
              <span>Google Calendar y Mail</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>{showAdd ? 'Cancelar' : 'Nuevo alumno'}</span>
          </button>
        </div>
      </div>

      {pendingFeeClients.length > 0 && (
        <div className="mb-5 rounded-2xl bg-[#E7F2F2] border border-[#BBD6D6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#0B3B3B]">
            <BellRing className="h-4 w-4 text-[#0F4C4C] shrink-0" />
            <span className="tabular-nums">
              <strong className="font-semibold">{pendingFeeClients.length}</strong>{' '}
              {pendingFeeClients.length === 1
                ? 'alumno tiene cuota vencida o por vencer este mes'
                : 'alumnos tienen cuota vencida o por vencer este mes'}
              :{' '}
              <span className="text-[#3A5F5F]">
                {pendingFeeClients.map((c) => c.name.split(' ')[0]).join(', ')}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('Cuota pendiente')}
              className="h-8 px-3 rounded-lg bg-white border border-[#BBD6D6] hover:bg-[#F4FAFA] text-[#0F4C4C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Ver pendientes
            </button>
            <button
              type="button"
              onClick={() => setReminderClientId(pendingFeeClients[0].id)}
              className="h-8 px-3 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Enviar recordatorio
            </button>
          </div>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border border-[#DCEAEA] rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-6 gap-4"
        >
          <div className="sm:col-span-2">
            <label htmlFor="cli-name" className="block text-xs font-medium text-[#476464] mb-1">
              Nombre completo
            </label>
            <input
              id="cli-name"
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Lucas Fernández"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="cli-goal" className="block text-xs font-medium text-[#476464] mb-1">
              Objetivo
            </label>
            <select
              id="cli-goal"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value as PlanGoal)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cli-level" className="block text-xs font-medium text-[#476464] mb-1">
              Nivel
            </label>
            <select
              id="cli-level"
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as PlanLevel)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            >
              {LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cli-weight" className="block text-xs font-medium text-[#476464] mb-1">
              Peso (kg)
            </label>
            <input
              id="cli-weight"
              type="text"
              inputMode="decimal"
              value={newWeightKg}
              onChange={(e) => setNewWeightKg(e.target.value)}
              placeholder="Ej: 68"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="cli-height" className="block text-xs font-medium text-[#476464] mb-1">
              Talla (cm)
            </label>
            <input
              id="cli-height"
              type="text"
              inputMode="numeric"
              value={newHeightCm}
              onChange={(e) => setNewHeightCm(e.target.value)}
              placeholder="Ej: 172"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cli-birth" className="block text-xs font-medium text-[#476464] mb-1">
              Fecha de nacimiento
            </label>
            <input
              id="cli-birth"
              type="date"
              value={newBirthDate}
              onChange={(e) => setNewBirthDate(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cli-phone" className="block text-xs font-medium text-[#476464] mb-1">
              WhatsApp (opcional)
            </label>
            <input
              id="cli-phone"
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Ej: 5493541..."
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="cli-due-day" className="block text-xs font-medium text-[#476464] mb-1">
              Día de cobro
            </label>
            <input
              id="cli-due-day"
              type="number"
              min={1}
              max={31}
              value={newDueDay}
              onChange={(e) => setNewDueDay(e.target.value)}
              placeholder="10"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="cli-fee" className="block text-xs font-medium text-[#476464] mb-1">
              Cuota ($)
            </label>
            <input
              id="cli-fee"
              type="text"
              value={newMonthlyFee}
              onChange={(e) => setNewMonthlyFee(e.target.value)}
              placeholder="Ej: 35.000"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="cli-notes" className="block text-xs font-medium text-[#476464] mb-1">
              Observaciones (opcional)
            </label>
            <input
              id="cli-notes"
              type="text"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Disponibilidad, lesiones o preferencias..."
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-9 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
            >
              Registrar alumno
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E8F0F0] border border-[#DCE8E8]">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st ? 'bg-white text-[#0F4C4C] shadow-xs' : 'text-[#496666] hover:text-[#0D2626]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar alumno..."
            className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-[#DCEAEA] text-xs text-[#0D2626] placeholder:text-[#7B9494] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
          />
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white border border-[#DCEAEA] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#5E7878]">
            No hay alumnos en esta categoría.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2F8F8] border-b border-[#D5E6E6] text-[11px] font-semibold text-[#355555]">
                  <th className="py-3 px-5">Alumno</th>
                  <th className="py-3 px-4">Plan asignado</th>
                  <th className="py-3 px-4">Anamnesis</th>
                  <th className="py-3 px-4">Cuota del mes</th>
                  <th className="py-3 px-4">Estado plan</th>
                  <th className="py-3 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF4F4] text-xs">
                {filtered.map((client) => {
                  const activePlan = plans.find((p) => p.id === client.activePlanId);
                  const latestEval = client.evaluations?.[0];
                  const biometrics = formatClientBiometrics(client);
                  const feeStatus = getClientFeeStatus(client);
                  const isPaid = feeStatus.state === 'paid';

                  const statusClass =
                    client.status === 'Activo'
                      ? 'text-[#15803D]'
                      : client.status === 'Por vencer'
                      ? 'text-[#B45309]'
                      : 'text-[#647E7E]';

                  const feeClass =
                    feeStatus.state === 'paid'
                      ? 'text-[#15803D]'
                      : feeStatus.state === 'overdue'
                      ? 'text-[#B91C1C]'
                      : feeStatus.state === 'due_soon'
                      ? 'text-[#B45309]'
                      : 'text-[#5E7878]';

                  return (
                    <tr key={client.id} className="hover:bg-[#FAFCFC] transition-colors">
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedClientId(client.id)}
                          className="font-semibold text-[#0D2626] hover:text-[#0F4C4C] hover:underline text-left"
                        >
                          {client.name}
                        </button>
                        <p className="text-[11px] text-[#496666] mt-0.5 tabular-nums">
                          {client.goal} · {client.level}
                          {biometrics ? ` · ${biometrics}` : ''}
                        </p>
                        {client.notes && (
                          <p className="text-[11px] text-[#6A8484] mt-0.5 max-w-[240px] truncate">
                            {client.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Plan asignado a ${client.name}`}
                          value={client.activePlanId ?? ''}
                          onChange={(e) => onAssignPlanToClient(client.id, e.target.value)}
                          className="h-8 max-w-[185px] px-2 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                        >
                          <option value="">Sin plan asignado</option>
                          {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-[#496666] whitespace-nowrap tabular-nums">
                        {latestEval ? (
                          <span className="font-mono text-[11px] text-[#0F4C4C] font-medium">
                            Ficha {latestEval.date}
                          </span>
                        ) : (
                          <span className="text-[#7B9494]">Sin ficha</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className={`font-semibold ${feeClass}`}>{feeStatus.label}</p>
                        <p className="text-[11px] text-[#5E7878] font-mono tabular-nums mt-0.5">
                          {feeStatus.state === 'unset'
                            ? 'Sin día asignado'
                            : `Día ${client.paymentDueDay}${client.monthlyFee ? ` · $${client.monthlyFee}` : ''}`}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className={`font-semibold ${statusClass}`}>{client.status}</p>
                        <p className="text-[11px] text-[#5E7878] font-mono tabular-nums mt-0.5">
                          {client.renewalDate}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateClient({
                                ...client,
                                lastPaidMonth: isPaid ? undefined : currentMonthKey,
                              })
                            }
                            title={isPaid ? 'Desmarcar cuota paga' : 'Marcar cuota del mes como paga'}
                            className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                              isPaid
                                ? 'border-[#BBD6D6] bg-[#EAF3F3] text-[#0F4C4C]'
                                : 'border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-[#355252]'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isPaid ? 'Paga' : 'Cobrar'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setReminderClientId(client.id)}
                            title="Enviar recordatorio de cuota"
                            className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                              feeStatus.needsReminder
                                ? 'border-[#0F4C4C] bg-[#0F4C4C] hover:bg-[#146363] text-white'
                                : 'border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-[#0F4C4C]'
                            }`}
                          >
                            <BellRing className="h-3.5 w-3.5" />
                            <span>Recordar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedClientId(client.id)}
                            className="h-8 px-2.5 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-[#0F4C4C] text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                          >
                            <ClipboardList className="h-3.5 w-3.5" />
                            <span>Ficha</span>
                          </button>

                          {activePlan ? (
                            <button
                              type="button"
                              onClick={() => onOpenPlan(activePlan.id)}
                              className="h-8 px-3 rounded-lg bg-[#E8F2F2] hover:bg-[#0F4C4C] text-[#0F4C4C] hover:text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                            >
                              Abrir plan
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onCreatePlanForClient(client)}
                              className="h-8 px-3 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Crear plan</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {reminderClient && (
        <FeeReminderModal
          client={reminderClient}
          contactInfo={contactInfo}
          onUpdateClient={onUpdateClient}
          onClose={() => setReminderClientId(null)}
        />
      )}
    </div>
  );
}
