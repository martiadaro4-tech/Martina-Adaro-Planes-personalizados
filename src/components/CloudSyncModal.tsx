import { User } from 'firebase/auth';
import { CheckCircle2, Cloud, CloudUpload, LogOut, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { signInWithGoogleCloud, signOutGoogleWorkspace } from '../services/googleWorkspaceAuth';

interface CloudSyncModalProps {
  user: User | null;
  cloudWorkspaceExists: boolean | null;
  plansCount: number;
  clientsCount: number;
  customExercisesCount: number;
  isSyncing: boolean;
  syncError: string | null;
  onActivateAndUpload: () => Promise<void>;
  onClose: () => void;
}

export function CloudSyncModal({
  user,
  cloudWorkspaceExists,
  plansCount,
  clientsCount,
  customExercisesCount,
  isSyncing,
  syncError,
  onActivateAndUpload,
  onClose,
}: CloudSyncModalProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadDone, setUploadDone] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLocalError(null);
    try {
      await signInWithGoogleCloud();
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con Google.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleUpload = async () => {
    setLocalError(null);
    setUploadDone(false);
    try {
      await onActivateAndUpload();
      setUploadDone(true);
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'No se pudieron subir los datos a la nube.'
      );
    }
  };

  const handleSignOut = async () => {
    setLocalError(null);
    setUploadDone(false);
    await signOutGoogleWorkspace();
  };

  const displayError = localError || syncError;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#061F1F]/65 p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#DCEAEA] text-[#0D2626] overflow-hidden my-auto">
        <div className="flex items-start justify-between gap-4 px-6 py-4 bg-[#0B3B3B] text-white">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-5 w-5 text-[#9AD4D4] shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold">
                Sincronización en la nube
              </h2>
              <p className="text-xs text-[#B6D9D9] mt-0.5">
                Usá los mismos planes, alumnos y cuotas en tu compu y celular
              </p>
            </div>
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

        <div className="p-6 space-y-4">
          {!user ? (
            <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#0D2626]">
                  Iniciá sesión con tu cuenta de Google
                </p>
                <p className="text-xs text-[#496666] leading-relaxed">
                  Al ingresar con la misma cuenta en tu computadora y en tu celular, todos tus cambios se guardan y actualizan automáticamente en ambos dispositivos.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button"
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
            <>
              <div className="rounded-xl bg-[#E7F2F2] border border-[#BBD6D6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="h-4 w-4 text-[#0F4C4C] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0B3B3B] truncate">
                      Cuenta conectada: {user.displayName || user.email}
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
                  <span>Cerrar sesión</span>
                </button>
              </div>

              {cloudWorkspaceExists === false ? (
                <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-4 space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#0D2626]">
                      Primer respaldo en la nube
                    </p>
                    <p className="text-xs text-[#496666] leading-relaxed tabular-nums">
                      Todavía no hay datos guardados en la nube para esta cuenta. Subí tus{' '}
                      <strong>{plansCount} planes</strong>, <strong>{clientsCount} alumnos</strong>
                      {customExercisesCount > 0
                        ? ` y ${customExercisesCount} ejercicios propios`
                        : ''}{' '}
                      para verlos también en tus otros dispositivos.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={handleUpload}
                    className="h-9 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>
                      {isSyncing ? 'Subiendo datos...' : 'Activar nube y subir mis datos'}
                    </span>
                  </button>
                </div>
              ) : cloudWorkspaceExists === true ? (
                <div className="rounded-xl bg-[#EAF5EE] border border-[#B6DEC3] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
                    <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>Sincronización activa en tiempo real</span>
                  </div>
                  <p className="text-xs text-[#1E5E36] leading-relaxed tabular-nums">
                    Tu cuenta ya está vinculada ({plansCount} planes · {clientsCount} alumnos).
                    Cada cambio que hagas aquí se reflejará automáticamente en cualquier dispositivo donde ingreses con {user.email}.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-4 text-xs text-[#496666]">
                  Verificando datos en la nube...
                </div>
              )}

              {uploadDone && (
                <div className="rounded-xl bg-[#EAF5EE] border border-[#B6DEC3] px-4 py-2.5 text-xs font-medium text-[#14532D]">
                  Tus datos locales ya quedaron guardados y sincronizados en la nube.
                </div>
              )}
            </>
          )}

          {displayError && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs text-[#991B1B]">
              {displayError}
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-[#DCEAEA] bg-white hover:bg-[#F2F7F7] text-xs font-medium text-[#355252]"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
