import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { CoachContactInfo, GymClient } from '../types/gym';
import {
  formatFeeReminderMessage,
  getClientFeeStatus,
  getCurrentMonthKey,
  getCurrentMonthLabel,
  getWhatsAppUrl,
} from '../utils/planFormatting';

interface FeeReminderModalProps {
  client: GymClient;
  contactInfo?: CoachContactInfo;
  onUpdateClient: (updated: GymClient) => void;
  onClose: () => void;
}

export function FeeReminderModal({
  client,
  contactInfo,
  onUpdateClient,
  onClose,
}: FeeReminderModalProps) {
  const [message, setMessage] = useState(() => formatFeeReminderMessage(client, contactInfo));
  const [copied, setCopied] = useState(false);

  const feeStatus = getClientFeeStatus(client);
  const currentMonthKey = getCurrentMonthKey();
  const currentMonthLabel = getCurrentMonthLabel();
  const isPaid = feeStatus.state === 'paid';
  const whatsappUrl = getWhatsAppUrl(client.phone, message);

  const handleFieldChange = (patch: Partial<GymClient>) => {
    const nextClient: GymClient = { ...client, ...patch };
    onUpdateClient(nextClient);
    setMessage(formatFeeReminderMessage(nextClient, contactInfo));
  };

  const markReminderSent = () => {
    const today = new Date().toISOString().slice(0, 10);
    onUpdateClient({
      ...client,
      lastReminderSentAt: today,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      markReminderSent();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleTogglePaid = () => {
    onUpdateClient({
      ...client,
      lastPaidMonth: isPaid ? undefined : currentMonthKey,
    });
  };

  const statusTone =
    feeStatus.state === 'paid'
      ? 'text-[#15803D]'
      : feeStatus.state === 'overdue'
      ? 'text-[#B91C1C]'
      : feeStatus.state === 'due_soon'
      ? 'text-[#B45309]'
      : 'text-[#4C6868]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082424]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fee-reminder-title"
    >
      <div className="bg-white border border-[#BBD6D6] rounded-2xl w-full max-w-lg overflow-hidden">
        {/* Petrol-Green Header */}
        <div className="bg-[#0F4C4C] text-white px-6 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="fee-reminder-title" className="font-display text-base font-semibold truncate">
              Recordatorio de cuota · {client.name}
            </h2>
            <p className="text-xs text-[#C7E4E4] mt-0.5 tabular-nums">
              {currentMonthLabel} · {feeStatus.detail}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar recordatorio"
            className="p-1.5 rounded-lg text-[#C7E4E4] hover:bg-[#166060] hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Quick status & payment controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5F0F0]">
            <div className="text-xs">
              <span className="text-[#5E7878]">Estado del mes: </span>
              <span className={`font-semibold ${statusTone}`}>{feeStatus.label}</span>
              {client.lastReminderSentAt && (
                <span className="text-[#6B8585] ml-2 font-mono tabular-nums">
                  · Último aviso: {client.lastReminderSentAt}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleTogglePaid}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isPaid
                  ? 'border border-[#BBD6D6] bg-[#F2F8F8] text-[#0F4C4C] hover:bg-[#E4F0F0]'
                  : 'bg-[#0F4C4C] hover:bg-[#146363] text-white'
              }`}
            >
              {isPaid ? 'Cuota paga ✓ (Desmarcar)' : 'Marcar cuota paga'}
            </button>
          </div>

          {/* Editable billing fields for this student */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="rem-phone" className="block text-[11px] font-medium text-[#476464] mb-1">
                WhatsApp alumno
              </label>
              <input
                id="rem-phone"
                type="tel"
                value={client.phone ?? ''}
                onChange={(e) => handleFieldChange({ phone: e.target.value })}
                placeholder="Ej: 5493541..."
                className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>

            <div>
              <label htmlFor="rem-due-day" className="block text-[11px] font-medium text-[#476464] mb-1">
                Día de cobro (1-31)
              </label>
              <input
                id="rem-due-day"
                type="number"
                min={1}
                max={31}
                value={client.paymentDueDay ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Math.min(31, Math.max(1, Number(e.target.value))) : undefined;
                  handleFieldChange({ paymentDueDay: val });
                }}
                placeholder="Ej: 10"
                className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>

            <div>
              <label htmlFor="rem-fee" className="block text-[11px] font-medium text-[#476464] mb-1">
                Valor cuota ($)
              </label>
              <input
                id="rem-fee"
                type="text"
                value={client.monthlyFee ?? ''}
                onChange={(e) => handleFieldChange({ monthlyFee: e.target.value })}
                placeholder="Ej: 35.000"
                className="w-full h-9 px-2.5 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-xs tabular-nums text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
              />
            </div>
          </div>

          {/* Message Editor */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="rem-message" className="text-[11px] font-medium text-[#476464]">
                Mensaje personalizado para enviar
              </label>
              <button
                type="button"
                onClick={() => setMessage(formatFeeReminderMessage(client, contactInfo))}
                className="text-[11px] font-medium text-[#0F4C4C] hover:underline"
              >
                Restablecer sugerencia
              </button>
            </div>
            <textarea
              id="rem-message"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#BBD6D6] bg-white hover:bg-[#EFF6F6] text-xs font-medium text-[#0F4C4C] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                  <span className="text-[#15803D] font-semibold">Mensaje copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar mensaje</span>
                </>
              )}
            </button>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={markReminderSent}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Enviar por WhatsApp</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            ) : (
              <span className="text-[11px] text-[#6B8585]">
                Agregá el WhatsApp del alumno para abrir el chat directo
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
