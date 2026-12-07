import {
  CoachContactInfo,
  GymClient,
  GymPlan,
  MuscleGroup,
  PlanExercise,
  WorkoutBlock,
  WorkoutDay,
} from '../types/gym';

export interface ResolvedDayBlock extends WorkoutBlock {
  exercises: PlanExercise[];
}

export function getResolvedDayBlocks(day: WorkoutDay): ResolvedDayBlock[] {
  const blocks =
    day.blocks && day.blocks.length > 0
      ? day.blocks
      : [{ id: 'block-1', title: 'Bloque principal' }];

  const validIds = new Set(blocks.map((b) => b.id));
  const firstId = blocks[0].id;

  const grouped: Record<string, PlanExercise[]> = {};
  blocks.forEach((b) => {
    grouped[b.id] = [];
  });

  day.exercises.forEach((ex) => {
    const targetId = ex.blockId && validIds.has(ex.blockId) ? ex.blockId : firstId;
    grouped[targetId].push(ex);
  });

  return blocks.map((b) => ({
    ...b,
    exercises: grouped[b.id] ?? [],
  }));
}

export function hasNamedBlocks(day: WorkoutDay): boolean {
  const resolved = getResolvedDayBlocks(day);
  if (resolved.length > 1) return true;
  const first = resolved[0];
  if (!first) return false;
  return Boolean(first.notes?.trim() || (first.title && first.title !== 'Bloque principal'));
}

export function getDayMetrics(day: WorkoutDay) {
  const totalExercises = day.exercises.length;
  const totalSets = day.exercises.reduce((acc, ex) => acc + (Number(ex.sets) || 0), 0);
  // Estimate ~45s work per set + rest time + ~90s transition per exercise
  const totalSeconds = day.exercises.reduce((acc, ex) => {
    const sets = Number(ex.sets) || 0;
    const rest = Number(ex.restSec) || 60;
    return acc + sets * (45 + rest) + 90;
  }, 0);
  const estimatedMinutes = totalExercises === 0 ? 0 : Math.max(15, Math.round(totalSeconds / 60));

  return { totalExercises, totalSets, estimatedMinutes };
}

export function getWeeklyMuscleVolume(plan: GymPlan): { muscle: MuscleGroup; sets: number }[] {
  const muscles: MuscleGroup[] = ['Pecho', 'Espalda', 'Piernas', 'Hombros', 'Brazos', 'Core'];
  const counts: Record<MuscleGroup, number> = {
    Pecho: 0,
    Espalda: 0,
    Piernas: 0,
    Hombros: 0,
    Brazos: 0,
    Core: 0,
  };

  for (const day of plan.days) {
    for (const ex of day.exercises) {
      counts[ex.muscle] = (counts[ex.muscle] || 0) + (Number(ex.sets) || 0);
    }
  }

  return muscles.map((muscle) => ({ muscle, sets: counts[muscle] }));
}

export function getContactItems(contact?: CoachContactInfo): string[] {
  if (!contact || !contact.includeInPlans) return [];
  const items: string[] = [];
  if (contact.phone) items.push(`WhatsApp: ${contact.phone}`);
  if (contact.instagram) items.push(`IG: ${contact.instagram}`);
  if (contact.email) items.push(contact.email);
  if (contact.location) items.push(contact.location);
  return items;
}

export function calculateAge(birthDate?: string): number | null {
  if (!birthDate) return null;
  const parsed = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age >= 0 && age < 120 ? age : null;
}

export function formatClientBiometrics(client: {
  weightKg?: string;
  heightCm?: string;
  birthDate?: string;
}): string {
  const parts: string[] = [];
  if (client.weightKg) parts.push(`${client.weightKg} kg`);
  if (client.heightCm) parts.push(`${client.heightCm} cm`);
  const age = calculateAge(client.birthDate);
  if (age !== null) parts.push(`${age} años`);
  return parts.join(' · ');
}

const SPANISH_SHORT_MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sept',
  'oct',
  'nov',
  'dic',
];

export function formatSlashDate(isoDate?: string): string {
  const date = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) return isoDate ?? '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatEditorialDate(isoDate?: string): string {
  const date = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) return isoDate ?? '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mon = SPANISH_SHORT_MONTHS[date.getMonth()] ?? '';
  const yyyy = date.getFullYear();
  return `${dd} de ${mon} de ${yyyy}`;
}

export function formatPlanForWhatsApp(
  plan: GymPlan,
  clientName?: string,
  contact?: CoachContactInfo
): string {
  const lines: string[] = [];
  const brandTitle = contact?.displayName?.trim()
    ? `${contact.displayName.toUpperCase()} — ENTRENAMIENTO PERSONALIZADO`
    : 'MARTINA ADARO — ENTRENAMIENTO PERSONALIZADO';
  lines.push(`*${brandTitle}*`);
  lines.push(`*${plan.name.toUpperCase()}*`);
  lines.push(`Objetivo: ${plan.goal} · Nivel: ${plan.level} · Duración: ${plan.weeks} semanas`);
  if (clientName) {
    lines.push(`Alumno: ${clientName}`);
  }
  lines.push('');

  plan.days.forEach((day) => {
    lines.push(`*${day.label} — ${day.focus}*`);
    if (day.exercises.length === 0) {
      lines.push('  (Sin ejercicios asignados)');
    } else {
      const blocks = getResolvedDayBlocks(day);
      const showBlockTitles = hasNamedBlocks(day);

      blocks.forEach((block) => {
        if (block.exercises.length === 0 && !showBlockTitles) return;
        if (showBlockTitles) {
          lines.push(`_${block.title}${block.notes ? ` (${block.notes})` : ''}_`);
        }
        if (block.exercises.length === 0) {
          lines.push('  (Sin ejercicios en este bloque)');
        } else {
          block.exercises.forEach((ex, idx) => {
            const restLabel =
              ex.restSec >= 60 ? `${Math.round((ex.restSec / 60) * 10) / 10} min` : `${ex.restSec} seg`;
            const loadPart = ex.load ? ` · ${ex.load}` : '';
            lines.push(`${idx + 1}. ${ex.name} — ${ex.sets}x${ex.reps}${loadPart} (Desc: ${restLabel})`);
            if (ex.notes?.trim()) {
              lines.push(`   Nota: ${ex.notes.trim()}`);
            }
          });
        }
      });
    }
    lines.push('');
  });

  if (contact?.includeInPlans) {
    const items = getContactItems(contact);
    if (items.length > 0 || contact.footerNote) {
      lines.push('—');
      if (items.length > 0) {
        lines.push(`Contacto: ${items.join(' · ')}`);
      }
      if (contact.footerNote) {
        lines.push(contact.footerNote);
      }
    }
  }

  return lines.join('\n').trim();
}

const SPANISH_FULL_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function getCurrentMonthKey(refDate = new Date()): string {
  const yyyy = refDate.getFullYear();
  const mm = String(refDate.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}`;
}

export function getCurrentMonthLabel(refDate = new Date()): string {
  const monthName = SPANISH_FULL_MONTHS[refDate.getMonth()] ?? '';
  return `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} ${refDate.getFullYear()}`;
}

export type ClientFeeState = 'paid' | 'overdue' | 'due_soon' | 'upcoming' | 'unset';

export interface ClientFeeStatus {
  state: ClientFeeState;
  label: string;
  detail: string;
  currentMonthKey: string;
  needsReminder: boolean;
}

export function getClientFeeStatus(client: GymClient, refDate = new Date()): ClientFeeStatus {
  const currentMonthKey = getCurrentMonthKey(refDate);
  const dueDay = client.paymentDueDay;

  if (client.lastPaidMonth && client.lastPaidMonth >= currentMonthKey) {
    return {
      state: 'paid',
      label: 'Al día',
      detail: dueDay ? `Paga (${getCurrentMonthLabel(refDate)}) · Vence día ${dueDay}` : `Paga (${getCurrentMonthLabel(refDate)})`,
      currentMonthKey,
      needsReminder: false,
    };
  }

  if (!dueDay || dueDay < 1 || dueDay > 31) {
    return {
      state: 'unset',
      label: 'Sin vencimiento',
      detail: 'Configurar día de cobro',
      currentMonthKey,
      needsReminder: false,
    };
  }

  const todayDay = refDate.getDate();
  if (todayDay > dueDay) {
    const daysLate = todayDay - dueDay;
    return {
      state: 'overdue',
      label: 'Vencida',
      detail: `Venció el día ${dueDay} (hace ${daysLate} ${daysLate === 1 ? 'día' : 'días'})`,
      currentMonthKey,
      needsReminder: true,
    };
  }

  const daysLeft = dueDay - todayDay;
  if (daysLeft <= 3) {
    return {
      state: 'due_soon',
      label: daysLeft === 0 ? 'Vence hoy' : 'Por vencer',
      detail: daysLeft === 0 ? `Vence hoy (día ${dueDay})` : `Vence el día ${dueDay} (en ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'})`,
      currentMonthKey,
      needsReminder: true,
    };
  }

  return {
    state: 'upcoming',
    label: 'Pendiente',
    detail: `Vence el día ${dueDay}`,
    currentMonthKey,
    needsReminder: false,
  };
}

export function formatFeeReminderMessage(
  client: GymClient,
  contact?: CoachContactInfo,
  refDate = new Date()
): string {
  const firstName = client.name.trim().split(/\s+/)[0] || client.name;
  const coachName = contact?.displayName?.trim() || 'Martina Adaro';
  const monthLabel = getCurrentMonthLabel(refDate).toLowerCase();
  const feeStatus = getClientFeeStatus(client, refDate);
  const dueDay = client.paymentDueDay;

  const lines: string[] = [];
  lines.push(`¡Hola ${firstName}! ¿Cómo estás?`);

  if (feeStatus.state === 'overdue' && dueDay) {
    lines.push(
      `Te escribo para recordarte con cariño que la cuota de ${monthLabel} venció el día ${dueDay}.`
    );
  } else if (dueDay) {
    const todayDay = refDate.getDate();
    if (todayDay === dueDay) {
      lines.push(`Te recuerdo que hoy (día ${dueDay}) vence la cuota del mes de ${monthLabel}.`);
    } else {
      lines.push(
        `Te recuerdo que el día ${dueDay} vence la cuota del mes de ${monthLabel} para mantener tu planificación activa.`
      );
    }
  } else {
    lines.push(`Te escribo para recordarte el pago de la cuota de ${monthLabel}.`);
  }

  if (client.monthlyFee?.trim()) {
    const rawFee = client.monthlyFee.trim();
    const formattedFee = rawFee.startsWith('$') ? rawFee : `$${rawFee}`;
    lines.push(`Monto del mes: ${formattedFee}.`);
  }

  lines.push('Cuando realices la transferencia o pago, avisame por acá así te lo registro.');

  if (contact?.includeInPlans) {
    const contactLine = getContactItems(contact);
    if (contactLine.length > 0) {
      lines.push('');
      lines.push(`Ante cualquier consulta: ${contactLine.join(' · ')}`);
    }
  }

  lines.push(`¡Gracias! — ${coachName}`);
  return lines.join('\n');
}

export function getWhatsAppUrl(phone?: string, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return null;
  const textParam = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${textParam}`;
}
