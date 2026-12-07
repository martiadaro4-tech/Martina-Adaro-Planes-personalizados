import { ArrowLeft, BellRing, Check, CheckCircle2, Copy, FilePlus2, Printer, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CoachContactInfo, GymClient, GymPlan, MobilityAssessment } from '../types/gym';
import {
  calculateAge,
  formatClientBiometrics,
  getClientFeeStatus,
  getContactItems,
  getCurrentMonthKey,
} from '../utils/planFormatting';
import { FeeReminderModal } from './FeeReminderModal';

interface ClientProfileViewProps {
  client: GymClient;
  plans: GymPlan[];
  contactInfo?: CoachContactInfo;
  onBack: () => void;
  onUpdateClient: (updated: GymClient) => void;
  onAssignPlanToClient: (clientId: string, planId: string) => void;
  onOpenPlan: (planId: string) => void;
  onCreatePlanForClient: (client: GymClient) => void;
}

export function createEmptyAssessment(dateStr?: string): MobilityAssessment {
  return {
    id: `eval-${Date.now()}`,
    date: dateStr ?? new Date().toISOString().slice(0, 10),
    shoulder: [
      { movement: 'Flexión', left: '', right: '', observations: '' },
      { movement: 'Extensión', left: '', right: '', observations: '' },
      { movement: 'Abducción', left: '', right: '', observations: '' },
      { movement: 'Rotación Externa', left: '', right: '', observations: '' },
      { movement: 'Rotación Interna', left: '', right: '', observations: '' },
    ],
    ankleDorsiflexionLeft: '',
    ankleDorsiflexionRight: '',
    overheadSquat: [
      { zone: 'Pies', observation: '' },
      { zone: 'Tobillo', observation: '' },
      { zone: 'Rodilla (Valgo/Varo)', observation: '' },
      { zone: 'Tronco', observation: '' },
    ],
    singleLegSquat: [
      { zone: 'Pie', left: '', right: '' },
      { zone: 'Tobillo', left: '', right: '' },
      { zone: 'Rodilla (Valgo)', left: '', right: '' },
      { zone: 'Tronco', left: '', right: '' },
    ],
    compensationsNotes: '',
    gluteBridge: [
      { evaluation: 'Pelvis / Cadera (¿Rota, cae o bascula?)', left: '', right: '' },
      { evaluation: 'Compensación Lumbar (¿Hiperlordosis?)', left: '', right: '' },
    ],
    adamsTestResult: '',
    extraTests: [
      { id: 'ext-1', label: '1. Extra:', testName: '', result: '' },
      { id: 'ext-2', label: '2. Extra:', testName: '', result: '' },
      { id: 'ext-3', label: '3. Extra:', testName: '', result: '' },
      { id: 'ext-4', label: '4. Extra:', testName: '', result: '' },
      { id: 'ext-5', label: '5. Extra:', testName: '', result: '' },
      { id: 'ext-6', label: '6. Extra:', testName: '', result: '' },
    ],
  };
}

function formatAssessmentSummary(client: GymClient, evalData: MobilityAssessment): string {
  const lines: string[] = [];
  lines.push('*MARTINA ADARO — FICHA DE MOVILIDAD & CONTROL MOTOR*');
  lines.push(`Alumno/a: ${client.name} · Fecha: ${evalData.date}`);
  lines.push('');
  lines.push('*1. MOVILIDAD ARTICULAR*');
  lines.push('Hombro:');
  evalData.shoulder.forEach((row) => {
    if (row.left || row.right || row.observations) {
      lines.push(
        `- ${row.movement}: Izq ${row.left || '—'} | Der ${row.right || '—'}${
          row.observations ? ` (${row.observations})` : ''
        }`
      );
    }
  });
  if (evalData.ankleDorsiflexionLeft || evalData.ankleDorsiflexionRight) {
    lines.push(
      `Tobillo (Dorsiflexión): Izq ${evalData.ankleDorsiflexionLeft || '—'} | Der ${
        evalData.ankleDorsiflexionRight || '—'
      }`
    );
  }
  lines.push('');
  lines.push('*2. ANÁLISIS DINÁMICO Y CONTROL MOTOR*');
  const ohsFilled = evalData.overheadSquat.filter((r) => r.observation);
  if (ohsFilled.length > 0) {
    lines.push('Sentadilla Overhead (OHS):');
    ohsFilled.forEach((r) => lines.push(`- ${r.zone}: ${r.observation}`));
  }
  const slsFilled = evalData.singleLegSquat.filter((r) => r.left || r.right);
  if (slsFilled.length > 0) {
    lines.push('Sentadilla Unipodal:');
    slsFilled.forEach((r) => lines.push(`- ${r.zone}: Izq ${r.left || '—'} | Der ${r.right || '—'}`));
  }
  if (evalData.compensationsNotes) {
    lines.push(`Compensaciones / Notas: ${evalData.compensationsNotes}`);
  }
  const bridgeFilled = evalData.gluteBridge.filter((r) => r.left || r.right);
  if (bridgeFilled.length > 0) {
    lines.push('Puente Glúteo Unipodal:');
    bridgeFilled.forEach((r) =>
      lines.push(`- ${r.evaluation}: Izq ${r.left || '—'} | Der ${r.right || '—'}`)
    );
  }
  lines.push('');
  lines.push('*3. TEST ESPECÍFICOS ADICIONALES*');
  if (evalData.adamsTestResult) {
    lines.push(`- Test de Adams: ${evalData.adamsTestResult}`);
  }
  evalData.extraTests.forEach((t) => {
    if (t.testName || t.result) {
      lines.push(`- ${t.testName || t.label}: ${t.result || '—'}`);
    }
  });
  return lines.join('\n').trim();
}

export function ClientProfileView({
  client,
  plans,
  contactInfo,
  onBack,
  onUpdateClient,
  onAssignPlanToClient,
  onOpenPlan,
  onCreatePlanForClient,
}: ClientProfileViewProps) {
  const evaluations = client.evaluations ?? [];
  const [selectedEvalId, setSelectedEvalId] = useState<string>(evaluations[0]?.id ?? '');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const coachName = contactInfo?.displayName?.trim() || 'Martina Adaro';
  const contactItems = getContactItems(contactInfo);
  const clientAge = calculateAge(client.birthDate);
  const clientBiometrics = formatClientBiometrics(client);
  const feeStatus = getClientFeeStatus(client);
  const currentMonthKey = getCurrentMonthKey();
  const isFeePaid = feeStatus.state === 'paid';

  const activeEval = useMemo(
    () => evaluations.find((ev) => ev.id === selectedEvalId) ?? evaluations[0],
    [evaluations, selectedEvalId]
  );

  const activePlan = useMemo(
    () => plans.find((p) => p.id === client.activePlanId),
    [plans, client.activePlanId]
  );

  const handleCreateEvaluation = () => {
    const created = createEmptyAssessment();
    onUpdateClient({
      ...client,
      evaluations: [created, ...evaluations],
    });
    setSelectedEvalId(created.id);
  };

  const handleDeleteEvaluation = (evalId: string) => {
    const remaining = evaluations.filter((e) => e.id !== evalId);
    onUpdateClient({
      ...client,
      evaluations: remaining,
    });
    setSelectedEvalId(remaining[0]?.id ?? '');
  };

  const updateActiveEval = (updater: (ev: MobilityAssessment) => MobilityAssessment) => {
    if (!activeEval) return;
    onUpdateClient({
      ...client,
      evaluations: evaluations.map((ev) => (ev.id === activeEval.id ? updater(ev) : ev)),
    });
  };

  const handleCopySummary = async () => {
    if (!activeEval) return;
    try {
      await navigator.clipboard.writeText(formatAssessmentSummary(client, activeEval));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const statusColor =
    client.status === 'Activo'
      ? 'text-[#15803D]'
      : client.status === 'Por vencer'
      ? 'text-[#B45309]'
      : 'text-[#647E7E]';

  return (
    <div className="px-4 sm:px-8 py-6 pb-24 md:pb-12 max-w-[1160px] mx-auto print:p-0 print:max-w-none">
      {/* Top Breadcrumb & Actions (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#355252] hover:text-[#0F4C4C] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a alumnos</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {activeEval && (
            <>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#2A4545] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0F4C4C]" />
                    <span className="text-[#0F4C4C] font-semibold">Resumen copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar ficha</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#2A4545] transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Imprimir ficha</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleCreateEvaluation}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Nueva ficha</span>
          </button>
        </div>
      </div>

      {/* Client Profile Summary Card (hidden in print so the print matches official form) */}
      <section className="no-print bg-white border border-[#DCEAEA] rounded-2xl p-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E7878]">
              <span>Perfil del Alumno</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${statusColor}`}>{client.status}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Vence: {client.renewalDate}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0D2626] mt-1">{client.name}</h1>
            <p className="text-xs text-[#4C6868] mt-1">
              Objetivo: {client.goal} · Nivel {client.level}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Plan asignado"
              value={client.activePlanId ?? ''}
              onChange={(e) => onAssignPlanToClient(client.id, e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs font-medium text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            >
              <option value="">Sin plan asignado</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {activePlan ? (
              <button
                type="button"
                onClick={() => onOpenPlan(activePlan.id)}
                className="h-9 px-3.5 rounded-lg bg-[#E8F2F2] hover:bg-[#0F4C4C] text-[#0F4C4C] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Abrir plan en constructor
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onCreatePlanForClient(client)}
                className="h-9 px-3.5 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Crear plan para {client.name.split(' ')[0]}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#EFF5F5] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="client-profile-weight" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Peso (kg)
            </label>
            <input
              id="client-profile-weight"
              type="text"
              inputMode="decimal"
              value={client.weightKg ?? ''}
              onChange={(e) => onUpdateClient({ ...client, weightKg: e.target.value })}
              placeholder="Ej: 62"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="client-profile-height" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Talla (cm)
            </label>
            <input
              id="client-profile-height"
              type="text"
              inputMode="numeric"
              value={client.heightCm ?? ''}
              onChange={(e) => onUpdateClient({ ...client, heightCm: e.target.value })}
              placeholder="Ej: 168"
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div>
            <label htmlFor="client-profile-birth" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Fecha de nacimiento {clientAge !== null ? `(${clientAge} años)` : ''}
            </label>
            <input
              id="client-profile-birth"
              type="date"
              value={client.birthDate ?? ''}
              onChange={(e) => onUpdateClient({ ...client, birthDate: e.target.value })}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="client-profile-notes" className="block text-[11px] font-medium text-[#5E7878] mb-1">
              Notas generales del alumno
            </label>
            <input
              id="client-profile-notes"
              type="text"
              value={client.notes ?? ''}
              onChange={(e) => onUpdateClient({ ...client, notes: e.target.value })}
              placeholder="Preferencias de horarios, historial de lesiones, objetivos específicos..."
              className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
            />
          </div>
        </div>

        {/* Monthly Fee & Reminder Controls */}
        <div className="mt-4 pt-4 border-t border-[#EFF5F5] flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <div>
              <label htmlFor="client-profile-phone" className="block text-[11px] font-medium text-[#5E7878] mb-1">
                WhatsApp alumno
              </label>
              <input
                id="client-profile-phone"
                type="tel"
                value={client.phone ?? ''}
                onChange={(e) => onUpdateClient({ ...client, phone: e.target.value })}
                placeholder="Ej: 5493541..."
                className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>

            <div>
              <label htmlFor="client-profile-due-day" className="block text-[11px] font-medium text-[#5E7878] mb-1">
                Día de cobro del mes (1-31)
              </label>
              <input
                id="client-profile-due-day"
                type="number"
                min={1}
                max={31}
                value={client.paymentDueDay ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Math.min(31, Math.max(1, Number(e.target.value))) : undefined;
                  onUpdateClient({ ...client, paymentDueDay: val });
                }}
                placeholder="Ej: 10"
                className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>

            <div>
              <label htmlFor="client-profile-fee" className="block text-[11px] font-medium text-[#5E7878] mb-1">
                Valor cuota ($)
              </label>
              <input
                id="client-profile-fee"
                type="text"
                value={client.monthlyFee ?? ''}
                onChange={(e) => onUpdateClient({ ...client, monthlyFee: e.target.value })}
                placeholder="Ej: 35.000"
                className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs text-[#4C6868] mr-1 tabular-nums">{feeStatus.detail}</span>
            <button
              type="button"
              onClick={() =>
                onUpdateClient({
                  ...client,
                  lastPaidMonth: isFeePaid ? undefined : currentMonthKey,
                })
              }
              className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                isFeePaid
                  ? 'border-[#BBD6D6] bg-[#EAF3F3] text-[#0F4C4C]'
                  : 'border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-[#355252]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isFeePaid ? 'Cuota paga ✓' : 'Marcar cuota paga'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowReminderModal(true)}
              className="h-9 px-3.5 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>Recordar cuota</span>
            </button>
          </div>
        </div>
      </section>

      {/* Evaluation History Tabs if multiple */}
      {evaluations.length > 0 && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#E8F0F0] border border-[#DCE8E8]">
            {evaluations.map((ev, idx) => {
              const isSelected = ev.id === activeEval?.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvalId(ev.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    isSelected ? 'bg-[#0F4C4C] text-white' : 'text-[#425E5E] hover:text-[#0D2626]'
                  }`}
                >
                  Ficha {evaluations.length - idx} · {ev.date}
                </button>
              );
            })}
          </div>

          {activeEval && (
            <button
              type="button"
              onClick={() => handleDeleteEvaluation(activeEval.id)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium text-[#8D5252] hover:bg-[#FDF2F2] hover:text-[#B91C1C] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Eliminar esta ficha</span>
            </button>
          )}
        </div>
      )}

      {/* Official Ficha de Anamnesis / Movilidad & Control Motor */}
      {!activeEval ? (
        <div className="bg-white border border-[#DCEAEA] rounded-2xl p-12 text-center">
          <h2 className="font-display text-base font-semibold text-[#0D2626]">
            Todavía no hay una ficha de movilidad registrada
          </h2>
          <p className="text-xs text-[#5E7878] mt-1 max-w-md mx-auto">
            Completá la Ficha de Registro de Movilidad &amp; Control Motor para evaluar hombro, tobillo, sentadilla overhead, unipodal, puente glúteo y test de Adams.
          </p>
          <button
            type="button"
            onClick={handleCreateEvaluation}
            className="mt-5 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Completar primera ficha</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#BBD6D6] rounded-2xl p-5 sm:p-8 space-y-7 print:border-0 print:rounded-none print:p-0">
          {/* Petrol-Green Branded Form Header */}
          <div className="bg-[#0F4C4C] text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="bg-white rounded-lg px-3 py-1.5 self-start">
              <img
                src="/assets/aistudio/Logo_entrenamiento_personalizado_380bbf6f.png"
                alt="Martina Adaro Entrenamiento Personalizado"
                referrerPolicy="no-referrer"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="sm:text-right">
              <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                FICHA DE REGISTRO DE MOVILIDAD &amp; CONTROL MOTOR
              </h2>
              <p className="text-xs text-[#C7E4E4] mt-0.5">
                {coachName} · Anamnesis física y evaluación funcional
              </p>
            </div>
          </div>

          {/* Alumno & Fecha Row */}
          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#EAF3F3] border border-[#BBD6D6]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0F4C4C] whitespace-nowrap">ALUMNO/A:</span>
                <span className="text-sm font-semibold text-[#0B3B3B]">{client.name}</span>
              </div>
              {clientBiometrics && (
                <span className="font-mono text-xs text-[#2B5252] tabular-nums">
                  {clientBiometrics}
                  {client.birthDate ? ` (${client.birthDate})` : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EAF3F3] border border-[#BBD6D6]">
              <label htmlFor="eval-date" className="text-xs font-bold text-[#0F4C4C] whitespace-nowrap">
                FECHA:
              </label>
              <input
                id="eval-date"
                type="date"
                value={activeEval.date}
                onChange={(e) => updateActiveEval((ev) => ({ ...ev, date: e.target.value }))}
                className="w-full bg-transparent text-xs font-mono font-semibold tabular-nums text-[#0B3B3B] focus:outline-none"
              />
            </div>
          </div>

          {/* SECTION 1: EVALUACIÓN DE MOVILIDAD ARTICULAR */}
          <section className="space-y-4">
            <div className="bg-[#0F4C4C] text-white px-4 py-2.5 rounded-lg">
              <h3 className="font-display text-xs font-semibold tracking-wide">
                1. EVALUACIÓN DE MOVILIDAD ARTICULAR
              </h3>
            </div>

            <div>
              <h4 className="text-xs font-bold text-[#0F4C4C] mb-2">HOMBRO</h4>
              <div className="overflow-x-auto border border-[#BBD6D6] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#D9EBEB] border-b border-[#BBD6D6] text-[#0B3B3B]">
                      <th className="py-2.5 px-3.5 font-semibold w-44">MOVIMIENTO</th>
                      <th className="py-2.5 px-3 font-semibold w-32">L. IZQ</th>
                      <th className="py-2.5 px-3 font-semibold w-32">L. DER</th>
                      <th className="py-2.5 px-3.5 font-semibold">OBSERVACIONES</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFEEEE]">
                    {activeEval.shoulder.map((row, idx) => (
                      <tr key={row.movement} className={idx % 2 === 1 ? 'bg-[#F5FAFA]' : 'bg-white'}>
                        <td className="py-2 px-3.5 font-medium text-[#0D2626]">{row.movement}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            aria-label={`${row.movement} lado izquierdo`}
                            value={row.left}
                            placeholder="Ej: 175°"
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                shoulder: ev.shoulder.map((r, i) =>
                                  i === idx ? { ...r, left: e.target.value } : r
                                ),
                              }))
                            }
                            className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none font-mono text-xs text-[#0B3B3B]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            aria-label={`${row.movement} lado derecho`}
                            value={row.right}
                            placeholder="Ej: 175°"
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                shoulder: ev.shoulder.map((r, i) =>
                                  i === idx ? { ...r, right: e.target.value } : r
                                ),
                              }))
                            }
                            className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none font-mono text-xs text-[#0B3B3B]"
                          />
                        </td>
                        <td className="py-1.5 px-2.5">
                          <input
                            type="text"
                            aria-label={`${row.movement} observaciones`}
                            value={row.observations}
                            placeholder="Sin dolor / compensación..."
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                shoulder: ev.shoulder.map((r, i) =>
                                  i === idx ? { ...r, observations: e.target.value } : r
                                ),
                              }))
                            }
                            className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tobillo Dorsiflexión */}
            <div className="border border-[#BBD6D6] rounded-xl px-4 py-3 bg-[#EAF3F3] flex flex-col sm:flex-row sm:items-center gap-4">
              <span className="text-xs font-bold text-[#0F4C4C] whitespace-nowrap">
                TOBILLO (DORSIFLEXIÓN):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <div className="flex items-center gap-2">
                  <label htmlFor="ankle-left" className="text-xs font-medium text-[#2B5252] whitespace-nowrap">
                    L. Izquierdo:
                  </label>
                  <input
                    id="ankle-left"
                    type="text"
                    value={activeEval.ankleDorsiflexionLeft}
                    placeholder="cm / °"
                    onChange={(e) =>
                      updateActiveEval((ev) => ({ ...ev, ankleDorsiflexionLeft: e.target.value }))
                    }
                    className="w-full h-8 px-2.5 rounded-lg bg-white border border-[#BBD6D6] font-mono text-xs text-[#0B3B3B] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="ankle-right" className="text-xs font-medium text-[#2B5252] whitespace-nowrap">
                    L. Derecho:
                  </label>
                  <input
                    id="ankle-right"
                    type="text"
                    value={activeEval.ankleDorsiflexionRight}
                    placeholder="cm / °"
                    onChange={(e) =>
                      updateActiveEval((ev) => ({ ...ev, ankleDorsiflexionRight: e.target.value }))
                    }
                    className="w-full h-8 px-2.5 rounded-lg bg-white border border-[#BBD6D6] font-mono text-xs text-[#0B3B3B] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: ANÁLISIS DINÁMICO Y CONTROL MOTOR */}
          <section className="space-y-4">
            <div className="bg-[#0F4C4C] text-white px-4 py-2.5 rounded-lg">
              <h3 className="font-display text-xs font-semibold tracking-wide">
                2. ANÁLISIS DINÁMICO Y CONTROL MOTOR
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* TEST SENTADILLA OVERHEAD (OHS) */}
              <div>
                <h4 className="text-xs font-bold text-[#0F4C4C] mb-2">
                  TEST SENTADILLA OVERHEAD (OHS)
                </h4>
                <div className="border border-[#BBD6D6] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#D9EBEB] border-b border-[#BBD6D6] text-[#0B3B3B]">
                        <th className="py-2.5 px-3.5 font-semibold w-40">ZONA</th>
                        <th className="py-2.5 px-3 font-semibold">OBSERVACIÓN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFEEEE]">
                      {activeEval.overheadSquat.map((row, idx) => (
                        <tr key={row.zone} className={idx % 2 === 1 ? 'bg-[#F5FAFA]' : 'bg-white'}>
                          <td className="py-2 px-3.5 font-medium text-[#0D2626]">{row.zone}</td>
                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              aria-label={`OHS ${row.zone}`}
                              value={row.observation}
                              placeholder="Observación..."
                              onChange={(e) =>
                                updateActiveEval((ev) => ({
                                  ...ev,
                                  overheadSquat: ev.overheadSquat.map((r, i) =>
                                    i === idx ? { ...r, observation: e.target.value } : r
                                  ),
                                }))
                              }
                              className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SENTADILLA UNIPODAL */}
              <div>
                <h4 className="text-xs font-bold text-[#0F4C4C] mb-2">SENTADILLA UNIPODAL</h4>
                <div className="border border-[#BBD6D6] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#D9EBEB] border-b border-[#BBD6D6] text-[#0B3B3B]">
                        <th className="py-2.5 px-3.5 font-semibold w-36">ZONA</th>
                        <th className="py-2.5 px-2.5 font-semibold">L. IZQ</th>
                        <th className="py-2.5 px-2.5 font-semibold">L. DER</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFEEEE]">
                      {activeEval.singleLegSquat.map((row, idx) => (
                        <tr key={row.zone} className={idx % 2 === 1 ? 'bg-[#F5FAFA]' : 'bg-white'}>
                          <td className="py-2 px-3.5 font-medium text-[#0D2626]">{row.zone}</td>
                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              aria-label={`Unipodal ${row.zone} izquierdo`}
                              value={row.left}
                              placeholder="Estable / leve..."
                              onChange={(e) =>
                                updateActiveEval((ev) => ({
                                  ...ev,
                                  singleLegSquat: ev.singleLegSquat.map((r, i) =>
                                    i === idx ? { ...r, left: e.target.value } : r
                                  ),
                                }))
                              }
                              className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                            />
                          </td>
                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              aria-label={`Unipodal ${row.zone} derecho`}
                              value={row.right}
                              placeholder="Estable / leve..."
                              onChange={(e) =>
                                updateActiveEval((ev) => ({
                                  ...ev,
                                  singleLegSquat: ev.singleLegSquat.map((r, i) =>
                                    i === idx ? { ...r, right: e.target.value } : r
                                  ),
                                }))
                              }
                              className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Compensaciones / Notas */}
            <div>
              <label htmlFor="eval-compensations" className="block text-xs font-bold text-[#0F4C4C] mb-1.5">
                Compensaciones / Notas:
              </label>
              <textarea
                id="eval-compensations"
                rows={2}
                value={activeEval.compensationsNotes}
                onChange={(e) =>
                  updateActiveEval((ev) => ({ ...ev, compensationsNotes: e.target.value }))
                }
                placeholder="Anotaciones sobre asimetrías, pérdida de estabilidad, elevación de talones..."
                className="w-full p-3 rounded-xl bg-[#F4FAFA] border border-[#BBD6D6] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
              />
            </div>

            {/* TEST PUENTE GLÚTEO UNIPODAL */}
            <div>
              <h4 className="text-xs font-bold text-[#0F4C4C] mb-2">TEST PUENTE GLÚTEO UNIPODAL</h4>
              <div className="overflow-x-auto border border-[#BBD6D6] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#D9EBEB] border-b border-[#BBD6D6] text-[#0B3B3B]">
                      <th className="py-2.5 px-3.5 font-semibold w-1/2">EVALUACIÓN</th>
                      <th className="py-2.5 px-3 font-semibold w-1/4">L. IZQ</th>
                      <th className="py-2.5 px-3 font-semibold w-1/4">L. DER</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFEEEE]">
                    {activeEval.gluteBridge.map((row, idx) => (
                      <tr key={row.evaluation} className={idx % 2 === 1 ? 'bg-[#F5FAFA]' : 'bg-white'}>
                        <td className="py-2.5 px-3.5 font-medium text-[#0D2626]">{row.evaluation}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            aria-label={`${row.evaluation} lado izquierdo`}
                            value={row.left}
                            placeholder="No / leve..."
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                gluteBridge: ev.gluteBridge.map((r, i) =>
                                  i === idx ? { ...r, left: e.target.value } : r
                                ),
                              }))
                            }
                            className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            aria-label={`${row.evaluation} lado derecho`}
                            value={row.right}
                            placeholder="No / leve..."
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                gluteBridge: ev.gluteBridge.map((r, i) =>
                                  i === idx ? { ...r, right: e.target.value } : r
                                ),
                              }))
                            }
                            className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 3: TEST ESPECÍFICOS ADICIONALES Y PLAN DE TRABAJO */}
          <section className="space-y-4">
            <div className="bg-[#0F4C4C] text-white px-4 py-2.5 rounded-lg">
              <h3 className="font-display text-xs font-semibold tracking-wide">
                3. TEST ESPECÍFICOS ADICIONALES Y PLAN DE TRABAJO
              </h3>
            </div>

            <div className="overflow-x-auto border border-[#BBD6D6] rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#D9EBEB] border-b border-[#BBD6D6] text-[#0B3B3B]">
                    <th className="py-2.5 px-3.5 font-semibold w-[45%]">TEST / EVALUACIÓN EXTRA</th>
                    <th className="py-2.5 px-3.5 font-semibold">RESULTADO / OBSERVACIONES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFEEEE]">
                  <tr className="bg-white">
                    <td className="py-2.5 px-3.5 font-medium text-[#0D2626]">
                      Test de Adams <span className="italic font-normal text-[#4C6868]">(Gibosidad / Escoliosis)</span>
                    </td>
                    <td className="py-1.5 px-2.5">
                      <input
                        type="text"
                        aria-label="Resultado Test de Adams"
                        value={activeEval.adamsTestResult}
                        placeholder="Negativo / observación..."
                        onChange={(e) =>
                          updateActiveEval((ev) => ({ ...ev, adamsTestResult: e.target.value }))
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                      />
                    </td>
                  </tr>

                  {activeEval.extraTests.map((extra, idx) => (
                    <tr key={extra.id} className={idx % 2 === 0 ? 'bg-[#F5FAFA]' : 'bg-white'}>
                      <td className="py-1.5 px-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#0F4C4C] whitespace-nowrap">
                            {extra.label}
                          </span>
                          <input
                            type="text"
                            aria-label={`${extra.label} nombre del test`}
                            value={extra.testName}
                            placeholder="Nombre del test o foco de trabajo..."
                            onChange={(e) =>
                              updateActiveEval((ev) => ({
                                ...ev,
                                extraTests: ev.extraTests.map((t, i) =>
                                  i === idx ? { ...t, testName: e.target.value } : t
                                ),
                              }))
                            }
                            className="w-full h-8 px-2 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                          />
                        </div>
                      </td>
                      <td className="py-1.5 px-2.5">
                        <input
                          type="text"
                          aria-label={`${extra.label} resultado`}
                          value={extra.result}
                          placeholder="Resultado / observaciones..."
                          onChange={(e) =>
                            updateActiveEval((ev) => ({
                              ...ev,
                              extraTests: ev.extraTests.map((t, i) =>
                                i === idx ? { ...t, result: e.target.value } : t
                              ),
                            }))
                          }
                          className="w-full h-8 px-2.5 rounded-lg bg-[#F0F7F7] border border-transparent hover:border-[#BBD6D6] focus:border-[#0F4C4C] focus:bg-white focus:outline-none text-xs text-[#0D2626]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {contactInfo?.includeInPlans && (contactItems.length > 0 || contactInfo.footerNote) && (
            <footer className="bg-[#EAF3F3] border border-[#BBD6D6] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#2E5252]">
              <div className="space-y-0.5">
                {contactInfo.footerNote && (
                  <p className="text-[#0B3B3B] font-semibold">{contactInfo.footerNote}</p>
                )}
                {contactItems.length > 0 && (
                  <p className="tabular-nums">{contactItems.join(' · ')}</p>
                )}
              </div>
              <span className="font-display font-bold text-[#0F4C4C] whitespace-nowrap">
                {coachName}
              </span>
            </footer>
          )}
        </div>
      )}
      {showReminderModal && (
        <FeeReminderModal
          client={client}
          contactInfo={contactInfo}
          onUpdateClient={onUpdateClient}
          onClose={() => setShowReminderModal(false)}
        />
      )}
    </div>
  );
}
