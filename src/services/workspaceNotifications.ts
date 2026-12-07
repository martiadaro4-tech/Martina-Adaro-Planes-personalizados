import { CoachContactInfo, GymClient, GymPlan } from '../types/gym';
import { getClientFeeStatus, getCurrentMonthKey } from '../utils/planFormatting';

export interface WorkspaceAlertItem {
  key: string;
  kind: 'plan' | 'cuota';
  clientId: string;
  clientName: string;
  title: string;
  date: string; // YYYY-MM-DD
  description: string;
  urgencyLabel: string;
}

function getEffectiveFeeDueDate(dueDay: number, refDate = new Date()): string {
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const clampedDay = Math.min(Math.max(1, dueDay), lastDayOfMonth);
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(clampedDay).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function buildWorkspaceAlerts(
  clients: GymClient[],
  plans: GymPlan[],
  refDate = new Date()
): WorkspaceAlertItem[] {
  const items: WorkspaceAlertItem[] = [];
  const currentMonthKey = getCurrentMonthKey(refDate);
  const todayIso = refDate.toISOString().slice(0, 10);

  clients.forEach((client) => {
    // 1. Plan expiration alerts
    if (client.renewalDate && /^\d{4}-\d{2}-\d{2}$/.test(client.renewalDate)) {
      const assignedPlan = plans.find((p) => p.id === client.activePlanId);
      const isPast = client.renewalDate < todayIso;
      items.push({
        key: `plan-${client.id}-${client.renewalDate}`,
        kind: 'plan',
        clientId: client.id,
        clientName: client.name,
        title: `[Martina Adaro] Vence plan: ${client.name}`,
        date: client.renewalDate,
        urgencyLabel: isPast ? 'Plan vencido' : client.status === 'Por vencer' ? 'Por vencer' : 'Próximo vencimiento',
        description: [
          `Alumno: ${client.name}`,
          `Plan: ${assignedPlan ? assignedPlan.name : 'Sin plan asignado'}`,
          `Objetivo: ${client.goal} · Nivel ${client.level}`,
          client.phone ? `WhatsApp alumno: ${client.phone}` : '',
          client.notes ? `Notas: ${client.notes}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      });
    }

    // 2. Monthly fee alerts (only unpaid for the current month)
    if (client.paymentDueDay && client.paymentDueDay >= 1 && client.paymentDueDay <= 31) {
      const feeStatus = getClientFeeStatus(client, refDate);
      if (feeStatus.state !== 'paid') {
        const dueDate = getEffectiveFeeDueDate(client.paymentDueDay, refDate);
        const amountText = client.monthlyFee?.trim()
          ? client.monthlyFee.trim().startsWith('$')
            ? client.monthlyFee.trim()
            : `$${client.monthlyFee.trim()}`
          : 'Sin monto definido';

        items.push({
          key: `cuota-${client.id}-${currentMonthKey}`,
          kind: 'cuota',
          clientId: client.id,
          clientName: client.name,
          title: `[Martina Adaro] Cobrar cuota: ${client.name}`,
          date: dueDate,
          urgencyLabel: feeStatus.label,
          description: [
            `Alumno: ${client.name}`,
            `Estado cuota: ${feeStatus.detail}`,
            `Monto: ${amountText}`,
            client.phone ? `WhatsApp alumno: ${client.phone}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        });
      }
    }
  });

  return items.sort((a, b) => a.date.localeCompare(b.date));
}

export function buildNotificationEmailContent(
  alerts: WorkspaceAlertItem[],
  contactInfo?: CoachContactInfo
): { subject: string; body: string } {
  const coachName = contactInfo?.displayName?.trim() || 'Martina Adaro';
  const planAlerts = alerts.filter((a) => a.kind === 'plan');
  const feeAlerts = alerts.filter((a) => a.kind === 'cuota');
  const todayIso = new Date().toISOString().slice(0, 10);

  const subject = `[Martina Adaro] Recordatorio de vencimientos (${feeAlerts.length} cuotas · ${planAlerts.length} planes)`;

  const lines: string[] = [];
  lines.push(`Hola ${coachName},`);
  lines.push('');
  lines.push(`Este es tu resumen de vencimientos de planes y cuotas generado el ${todayIso}:`);
  lines.push('');

  lines.push(`--- CUOTAS DEL MES (${feeAlerts.length}) ---`);
  if (feeAlerts.length === 0) {
    lines.push('No hay cuotas pendientes este mes.');
  } else {
    feeAlerts.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.clientName} — Vence: ${item.date} (${item.urgencyLabel})`);
      lines.push(`   ${item.description.replace(/\n/g, ' | ')}`);
    });
  }
  lines.push('');

  lines.push(`--- VENCIMIENTO DE PLANES (${planAlerts.length}) ---`);
  if (planAlerts.length === 0) {
    lines.push('No hay planes con fecha de vencimiento registrada.');
  } else {
    planAlerts.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.clientName} — Vence: ${item.date} (${item.urgencyLabel})`);
      lines.push(`   ${item.description.replace(/\n/g, ' | ')}`);
    });
  }

  lines.push('');
  lines.push('—');
  lines.push('Martina Adaro · Entrenamiento Personalizado');

  return {
    subject,
    body: lines.join('\n'),
  };
}

export class WorkspaceAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

export async function syncAlertsToGoogleCalendar(
  accessToken: string,
  alerts: WorkspaceAlertItem[]
): Promise<{ created: number; updated: number }> {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Argentina/Buenos_Aires';
  let created = 0;
  let updated = 0;

  for (const alert of alerts) {
    const startDateTime = `${alert.date}T09:00:00`;
    const endDateTime = `${alert.date}T09:30:00`;

    // Check if an event with this unique martinaAlertKey already exists to prevent duplicates
    const searchUrl = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    searchUrl.searchParams.set('privateExtendedProperty', `martinaAlertKey=${alert.key}`);
    searchUrl.searchParams.set('maxResults', '1');

    const searchRes = await fetch(searchUrl.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (searchRes.status === 401) {
      throw new WorkspaceAuthError('Tu sesión de Google expiró. Volvé a iniciar sesión.');
    }
    if (!searchRes.ok) {
      const errText = await searchRes.text();
      throw new Error(`Error al consultar Google Calendar: ${errText}`);
    }

    const searchJson = (await searchRes.json()) as { items?: { id: string }[] };
    const existingEventId = searchJson.items?.[0]?.id;

    const eventBody = {
      summary: alert.title,
      description: alert.description,
      start: {
        dateTime: startDateTime,
        timeZone,
      },
      end: {
        dateTime: endDateTime,
        timeZone,
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 1440 }, // 24h before via email
          { method: 'email', minutes: 60 },   // 1h before via email
          { method: 'popup', minutes: 30 },   // 30m before popup
        ],
      },
      extendedProperties: {
        private: {
          martinaAlertKey: alert.key,
          alertKind: alert.kind,
        },
      },
    };

    const targetUrl = existingEventId
      ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(existingEventId)}`
      : 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

    const saveRes = await fetch(targetUrl, {
      method: existingEventId ? 'PATCH' : 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventBody),
    });

    if (saveRes.status === 401) {
      throw new WorkspaceAuthError('Tu sesión de Google expiró. Volvé a iniciar sesión.');
    }
    if (!saveRes.ok) {
      const errText = await saveRes.text();
      throw new Error(`No se pudo guardar el evento en Google Calendar: ${errText}`);
    }

    if (existingEventId) {
      updated += 1;
    } else {
      created += 1;
    }
  }

  return { created, updated };
}

function encodeBase64UrlUtf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodeMimeHeaderUtf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

export async function sendCoachNotificationEmail(params: {
  accessToken: string;
  toEmail: string;
  subject: string;
  body: string;
}): Promise<{ id?: string }> {
  const { accessToken, toEmail, subject, body } = params;
  const rawMessage = [
    `To: ${toEmail}`,
    `Subject: ${encodeMimeHeaderUtf8(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    body,
  ].join('\r\n');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: encodeBase64UrlUtf8(rawMessage),
    }),
  });

  if (res.status === 401) {
    throw new WorkspaceAuthError('Tu sesión de Google expiró. Volvé a iniciar sesión.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`No se pudo enviar el mail por Gmail: ${errText}`);
  }

  return (await res.json()) as { id?: string };
}
