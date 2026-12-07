import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  LogOut,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  clearCachedWorkspaceToken,
  getWorkspaceAccessToken,
  initGoogleAuth,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
} from '../services/googleWorkspaceAuth';
import {
  buildNotificationEmailContent,
  buildWorkspaceAlerts,
  sendCoachNotificationEmail,
  syncAlertsToGoogleCalendar,
  WorkspaceAuthError,
} from '../services/workspaceNotifications';
import { CoachContactInfo, GymClient, GymPlan } from '../types/gym';

interface GoogleWorkspaceSyncModalProps {
  clients: GymClient[];
  plans: GymPlan[];
  contactInfo: CoachContactInfo;
  onClose: () => void;
}

type PendingAction = 'calendar' | 'email' | null;

export function GoogleWorkspaceSyncModal({
  clients,
  plans,
  contactInfo,
  onClose,
}: GoogleWorkspaceSyncModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getWorkspaceAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const alerts = useMemo(() => buildWorkspaceAlerts(clients, plans), [clients, plans]);
  const defaultEmail = useMemo(
    () => buildNotificationEmailContent(alerts, contactInfo),
    [alerts, contactInfo]
  );

  const [toEmail, setToEmail] = useState(
    contactInfo.email?.trim() || 'martiadaro4@gmail.com'
  );
  const [subject, setSubject] = useState(defaultEmail.subject);
  const [body, setBody] = useState(defaultEmail.body);

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setAccessToken(token);
        if (!contactInfo.email?.trim() && authedUser.email) {
          setToEmail(authedUser.email);
        }
      },
      () => {
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, [contactInfo.email]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setFeedback(null);
    try {
      const result = await signInWithGoogleWorkspace();
      setUser(result.user);
      setAccessToken(result.accessToken);
      if (!toEmail.trim() && result.user.email) {
        setToEmail(result.user.email);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con Google.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleWorkspace();
    setUser(null);
    setAccessToken(null);
    setPendingAction(null);
    setFeedback(null);
  };

  const handleConfirmedAction = async () => {
    if (!accessToken || !pendingAction) return;
    setFeedback(null);

    if (pendingAction === 'calendar') {
      setIsSyncingCalendar(true);
      try {
        const res = await syncAlertsToGoogleCalendar(accessToken, alerts);
        setPendingAction(null);
        setFeedback({
          type: 'success',
          message: `Google Calendar actualizado: ${res.created} evento(s) nuevo(s) y ${res.updated} actualizado(s), con aviso por mail 24 h y 1 h antes.`,
        });
      } catch (err) {
        if (err instanceof WorkspaceAuthError) {
          clearCachedWorkspaceToken();
          setAccessToken(null);
          setPendingAction(null);
        }
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Ocurrió un error al agendar en Google Calendar.',
        });
      } finally {
        setIsSyncingCalendar(false);
      }
      return;
    }

    if (pendingAction === 'email') {
      setIsSendingEmail(true);
      try {
        await sendCoachNotificationEmail({
          accessToken,
          toEmail: toEmail.trim(),
          subject: subject.trim(),
          body,
        });
        setPendingAction(null);
        setFeedback({
          type: 'success',
          message: `Resumen enviado por Gmail a ${toEmail.trim()}.`,
        });
      } catch (err) {
        if (err instanceof WorkspaceAuthError) {
          clearCachedWorkspaceToken();
          setAccessToken(null);
          setPendingAction(null);
        }
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'No se pudo enviar el correo por Gmail.',
        });
      } finally {
        setIsSendingEmail(false);
      }
    }
  };

  const planAlertsCount = alerts.filter((a) => a.kind === 'plan').length;
  const feeAlertsCount = alerts.filter((a) => a.kind === 'cuota').length;
  const isBusy = isSyncingCalendar || isSendingEmail;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#061F1F]/65 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#DCEAEA] text-[#0D2626] overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 bg-[#0B3B3B] text-white">
          <div>
            <h2 className="font-display text-base font-bold">
              Notificaciones en Google Calendar y Gmail
            </h2>
            <p className="text-xs text-[#B6D9D9] mt-0.5">
              Agendá vencimientos de planes y cuotas en tu calendario y recibí el resumen en tu mail
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-lg text-[#CBE4E4] hover:bg-[#144E4E] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Google Account Connection State */}
          {!user || !accessToken ? (
            <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0D2626]">
                  Conectá tu cuenta de Google
                </p>
                <p className="text-xs text-[#496666] mt-1 leading-relaxed">
                  Iniciá sesión con tu cuenta para agendar los recordatorios en Google Calendar y enviar el resumen por Gmail.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button shrink-0"
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isLoggingIn ? 'Conectando...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-[#E7F2F2] border border-[#BBD6D6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="h-4 w-4 text-[#0F4C4C] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0B3B3B] truncate">
                    Conectada como {user.displayName || user.email}
                  </p>
                  <p className="text-[11px] text-[#355E5E] truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="h-8 px-3 rounded-lg bg-white border border-[#BBD6D6] hover:bg-[#F5FAFA] text-xs font-medium text-[#0F4C4C] inline-flex items-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Cambiar cuenta</span>
              </button>
            </div>
          )}

          {/* Feedback banner */}
          {feedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-[#EAF5EE] border-[#B6DEC3] text-[#14532D]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Explicit Confirmation Dialog before Calendar/Gmail write */}
          {pendingAction && (
            <div className="rounded-xl bg-[#FFFBEB] border border-[#F59E0B] p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                <div className="text-xs text-[#78350F] space-y-1">
                  <p className="font-semibold text-[#451A03]">
                    {pendingAction === 'calendar'
                      ? `¿Confirmás agendar ${alerts.length} evento(s) en tu Google Calendar?`
                      : `¿Confirmás enviar este mail desde tu cuenta de Gmail?`}
                  </p>
                  {pendingAction === 'calendar' ? (
                    <p>
                      Se crearán o actualizarán los recordatorios de {feeAlertsCount} cuota(s) y{' '}
                      {planAlertsCount} vencimiento(s) de plan a las 09:00 hs, con aviso por correo 24 h y 1 h antes.
                    </p>
                  ) : (
                    <p>
                      Destinatario: <strong>{toEmail.trim()}</strong> · Asunto:{' '}
                      <strong>{subject.trim()}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setPendingAction(null)}
                  className="h-8 px-3 rounded-lg bg-white border border-[#E5C98B] text-xs font-medium text-[#78350F] hover:bg-[#FEF3C7]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleConfirmedAction}
                  className="h-8 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {pendingAction === 'calendar' ? (
                    <>
                      <CalendarCheck className="h-3.5 w-3.5" />
                      <span>
                        {isSyncingCalendar ? 'Agendando...' : 'Confirmar y agendar'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>{isSendingEmail ? 'Enviando...' : 'Confirmar y enviar'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Section 1: Calendar alerts list */}
          <div className="rounded-xl border border-[#DCEAEA] overflow-hidden">
            <div className="px-4 py-3 bg-[#F4F9F9] border-b border-[#DCEAEA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#0F4C4C]" />
                <div>
                  <h3 className="text-xs font-semibold text-[#0D2626]">
                    Vencimientos detectados ({alerts.length})
                  </h3>
                  <p className="text-[11px] text-[#5E7878] tabular-nums">
                    {feeAlertsCount} cuotas pendientes · {planAlertsCount} vencimientos de planes
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!accessToken || alerts.length === 0 || isBusy}
                onClick={() => setPendingAction('calendar')}
                className="h-8 px-3.5 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] disabled:bg-[#9CB6B6] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                <span>Agendar en Google Calendar</span>
              </button>
            </div>

            {alerts.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#5E7878]">
                No tenés cuotas pendientes ni planes con fecha de vencimiento cargada.
              </div>
            ) : (
              <div className="divide-y divide-[#EDF4F4] max-h-48 overflow-y-auto">
                {alerts.map((item) => (
                  <div
                    key={item.key}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#0D2626] truncate">
                        {item.kind === 'cuota' ? 'Cuota del mes' : 'Vencimiento de plan'} ·{' '}
                        {item.clientName}
                      </p>
                      <p className="text-[11px] text-[#5E7878] truncate">{item.urgencyLabel}</p>
                    </div>
                    <span className="font-mono text-[11px] text-[#0F4C4C] font-medium tabular-nums shrink-0">
                      {item.date} · 09:00
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Gmail digest */}
          <div className="rounded-xl border border-[#DCEAEA] overflow-hidden">
            <div className="px-4 py-3 bg-[#F4F9F9] border-b border-[#DCEAEA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0F4C4C]" />
                <div>
                  <h3 className="text-xs font-semibold text-[#0D2626]">
                    Enviar resumen a tu mail (Gmail)
                  </h3>
                  <p className="text-[11px] text-[#5E7878]">
                    Recibí el detalle completo de vencimientos en tu casilla
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!accessToken || !toEmail.trim() || !subject.trim() || isBusy}
                onClick={() => setPendingAction('email')}
                className="h-8 px-3.5 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] disabled:bg-[#9CB6B6] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Enviar resumen por Gmail</span>
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ws-to-email" className="block text-[11px] font-medium text-[#476464] mb-1">
                    Tu mail destinatario
                  </label>
                  <input
                    id="ws-to-email"
                    type="email"
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                  />
                </div>
                <div>
                  <label htmlFor="ws-subject" className="block text-[11px] font-medium text-[#476464] mb-1">
                    Asunto
                  </label>
                  <input
                    id="ws-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ws-body" className="block text-[11px] font-medium text-[#476464] mb-1">
                  Contenido del correo
                </label>
                <textarea
                  id="ws-body"
                  rows={5}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#F5F8F8] border border-[#DCEAEA] font-mono text-[11px] text-[#0D2626] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
