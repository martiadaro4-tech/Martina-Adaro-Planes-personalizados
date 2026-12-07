import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'compact';
}

export function PWAInstallButton({ variant = 'sidebar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border border-[#236A6A] bg-[#124D4D] hover:bg-[#175F5F] text-xs font-medium text-white transition-colors whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 shrink-0 text-[#9AD4D4]" />
          <span>{isInstallable ? 'Instalar app en PC/Cel' : 'Usar como app'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicación"
          className="h-8 px-2.5 rounded-lg border border-[#236A6A] bg-[#124D4D] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-[#9AD4D4]" />
          <span>Instalar</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061F1F]/65 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#DCEAEA] p-6 text-[#0D2626]">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-[#E7F2F2] text-[#0F4C4C] flex items-center justify-center shrink-0">
                  <Smartphone className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0D2626]">
                    Instalar en tu compu o celular
                  </h3>
                  <p className="text-xs text-[#5E7878]">
                    Funciona como aplicación propia y sin barra de navegador
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones"
                className="p-1.5 rounded-lg text-[#5E7878] hover:bg-[#F2F7F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-4 space-y-2 text-xs text-[#2E4A4A] leading-relaxed">
                <p className="font-semibold text-[#0B3B3B]">En iPhone o iPad (Safari):</p>
                <p>1. Abrí el enlace publicado de la app en <strong>Safari</strong>.</p>
                <p>2. Tocá el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba).</p>
                <p>3. Bajá y elegí <strong>Agregar a inicio</strong> (Add to Home Screen).</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-[#2E4A4A] leading-relaxed">
                <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#0B3B3B]">En computadora (Chrome o Edge):</p>
                  <p>
                    Abrí el enlace publicado (no el editor) y hacé clic en el ícono de{' '}
                    <strong>Instalar</strong> en la barra de direcciones, o en el menú{' '}
                    <strong>⋮ → Guardar y compartir → Instalar página como app</strong>.
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F9F9] border border-[#DCEAEA] p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#0B3B3B]">En celular (Android / iPhone):</p>
                  <p>
                    En <strong>Android (Chrome)</strong>: menú <strong>⋮ → Instalar aplicación</strong> o{' '}
                    <strong>Agregar a pantalla principal</strong>.
                  </p>
                  <p>
                    En <strong>iPhone (Safari)</strong>: botón <strong>Compartir → Agregar a inicio</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full h-9 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
