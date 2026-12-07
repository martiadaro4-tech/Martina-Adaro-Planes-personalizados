import { Pencil, Printer, X } from 'lucide-react';
import { Fragment } from 'react';
import { CoachContactInfo, GymClient, GymPlan } from '../types/gym';
import {
  formatClientBiometrics,
  getContactItems,
  getDayMetrics,
  getResolvedDayBlocks,
  hasNamedBlocks,
} from '../utils/planFormatting';

interface PrintPlanModalProps {
  plan: GymPlan;
  client?: GymClient;
  contactInfo?: CoachContactInfo;
  onEditContact?: () => void;
  onClose: () => void;
}

export function PrintPlanModal({
  plan,
  client,
  contactInfo,
  onEditContact,
  onClose,
}: PrintPlanModalProps) {
  const coachName = contactInfo?.displayName?.trim() || 'Martina Adaro';
  const contactItems = getContactItems(contactInfo);
  const showContactFooter = Boolean(
    contactInfo?.includeInPlans && (contactItems.length > 0 || contactInfo.footerNote)
  );
  const clientBiometrics = client ? formatClientBiometrics(client) : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082424]/50 backdrop-blur-[2px] p-4 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
    >
      <div className="bg-white border border-[#BFD9D9] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden print:border-0 print:rounded-none print:max-h-none print:w-full">
        {/* Modal controls (hidden on print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-[#F2F8F8] border-b border-[#CFE3E3]">
          <div>
            <h2 id="print-modal-title" className="font-display text-base font-semibold text-[#0B3B3B]">
              Vista previa de planilla
            </h2>
            <p className="text-xs text-[#3F6363] mt-0.5">
              Lista para imprimir o guardar como PDF desde tu navegador
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onEditContact && (
              <button
                type="button"
                onClick={onEditContact}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#BBD6D6] bg-white hover:bg-[#E7F2F2] text-[#0F4C4C] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Editar contacto</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista previa"
              className="p-2 rounded-lg text-[#3F6363] hover:bg-[#DFEEEE] hover:text-[#0B3B3B] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6 print:overflow-visible print:p-0">
          {/* Petrol-Green Branded Header Banner */}
          <header className="bg-[#0F4C4C] text-white rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-lg px-3 py-2 shrink-0">
                <img
                  src="/assets/aistudio/Logo_entrenamiento_personalizado_380bbf6f.png"
                  alt="Martina Adaro Entrenamiento Personalizado"
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-[#BFE0E0]">
                  {coachName} · Entrenamiento Personalizado
                </p>
                <h1 className="font-display text-2xl font-bold text-white mt-0.5">{plan.name}</h1>
              </div>
            </div>
            <div className="text-right text-xs text-[#D6ECEC] space-y-1 tabular-nums ml-auto">
              <p>
                {plan.goal} · Nivel {plan.level} · {plan.weeks} semanas
              </p>
              {client && (
                <p className="font-semibold text-white">
                  Alumno: {client.name}
                  {clientBiometrics ? ` · ${clientBiometrics}` : ''}
                </p>
              )}
            </div>
          </header>

          <div className="space-y-6">
            {plan.days.map((day) => {
              const metrics = getDayMetrics(day);
              const blocks = getResolvedDayBlocks(day);
              const showBlocks = hasNamedBlocks(day);

              return (
                <section key={day.id} className="break-inside-avoid">
                  <div className="bg-[#E3F0F0] border border-[#BBD6D6] border-b-0 rounded-t-xl px-4 py-2.5 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#0B3B3B]">
                      {day.label} — {day.focus}
                    </h3>
                    <span className="font-mono text-xs font-medium text-[#0F4C4C] tabular-nums">
                      {metrics.totalExercises} ejercicios · {metrics.totalSets} series · ~{metrics.estimatedMinutes} min
                    </span>
                  </div>

                  <div className="border border-[#BBD6D6] rounded-b-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#0F4C4C] text-white">
                          <th className="py-2 px-3 font-semibold w-8">#</th>
                          <th className="py-2 px-3 font-semibold">Ejercicio</th>
                          <th className="py-2 px-3 font-semibold text-right">Series</th>
                          <th className="py-2 px-3 font-semibold text-right">Reps</th>
                          <th className="py-2 px-3 font-semibold text-right">Carga / RPE</th>
                          <th className="py-2 px-3 font-semibold text-right">Descanso</th>
                        </tr>
                      </thead>
                      <tbody>
                        {day.exercises.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-4 px-3 text-center text-[#5D7878]">
                              Sin ejercicios asignados en este día.
                            </td>
                          </tr>
                        ) : (
                          blocks.map((block) => {
                            if (block.exercises.length === 0 && !showBlocks) return null;
                            return (
                              <Fragment key={block.id}>
                                {showBlocks && (
                                  <tr className="bg-[#D4E8E8] border-b border-[#BBD6D6]">
                                    <td colSpan={6} className="py-1.5 px-3 font-semibold text-[#0B3B3B]">
                                      <span>{block.title}</span>
                                      {block.notes && (
                                        <span className="font-normal text-[#2B5252] ml-2">
                                          · {block.notes}
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                )}
                                {block.exercises.map((ex, i) => (
                                  <tr
                                    key={ex.uid}
                                    className={`border-b border-[#DFEEEE] last:border-b-0 ${
                                      i % 2 === 1 ? 'bg-[#F4FAFA]' : 'bg-white'
                                    }`}
                                  >
                                    <td className="py-2 px-3 font-mono font-medium text-[#0F4C4C] tabular-nums">
                                      {i + 1}
                                    </td>
                                    <td className="py-2 px-3">
                                      <p className="font-medium text-[#0D2626]">{ex.name}</p>
                                      {ex.notes && (
                                        <p className="text-[11px] text-[#4C6868] mt-0.5">{ex.notes}</p>
                                      )}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#0F4C4C]">
                                      {ex.sets}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#0F4C4C]">
                                      {ex.reps}
                                    </td>
                                    <td className="py-2 px-3 text-right text-[#264646]">{ex.load || '—'}</td>
                                    <td className="py-2 px-3 text-right font-mono tabular-nums text-[#355252]">
                                      {ex.restSec}s
                                    </td>
                                  </tr>
                                ))}
                              </Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })}
          </div>

          {showContactFooter && (
            <footer className="bg-[#EAF3F3] border border-[#BBD6D6] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#2E5252]">
              <div className="space-y-0.5">
                {contactInfo?.footerNote && (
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
      </div>
    </div>
  );
}
