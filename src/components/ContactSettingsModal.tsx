import { Check, Instagram, Mail, MapPin, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { CoachContactInfo } from '../types/gym';

interface ContactSettingsModalProps {
  contact: CoachContactInfo;
  onSave: (updated: CoachContactInfo) => void;
  onClose: () => void;
}

export function ContactSettingsModal({
  contact,
  onSave,
  onClose,
}: ContactSettingsModalProps) {
  const [form, setForm] = useState<CoachContactInfo>(contact);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      displayName: form.displayName.trim() || 'Martina Adaro',
      phone: form.phone.trim(),
      email: form.email.trim(),
      instagram: form.instagram.trim(),
      location: form.location.trim(),
      footerNote: form.footerNote.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2626]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="bg-white border border-[#DCEAEA] rounded-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0F0]">
          <div>
            <h2
              id="contact-modal-title"
              className="font-display text-base font-semibold text-[#0D2626]"
            >
              Datos de contacto en tus planes
            </h2>
            <p className="text-xs text-[#5D7878] mt-0.5">
              Se incluirán al imprimir en PDF o al copiar rutinas para WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-2 rounded-lg text-[#5D7878] hover:bg-[#EFF5F5] hover:text-[#0D2626] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F5F8F8] border border-[#DCEAEA] cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2626]">
                Incluir mis datos en los planes
              </p>
              <p className="text-[11px] text-[#5E7878] mt-0.5">
                Muestra tu contacto al pie de cada planilla y mensaje exportado
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.includeInPlans}
              onChange={(e) => setForm({ ...form, includeInPlans: e.target.checked })}
              className="h-4 w-4 accent-[#0F4C4C] rounded cursor-pointer"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#476464] mb-1">
                Nombre profesional
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder="Martina Adaro"
                className="w-full h-9 px-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-xs font-medium text-[#476464] mb-1">
                WhatsApp / Teléfono
              </label>
              <div className="relative">
                <Phone className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="contact-phone"
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+54 9 11 0000-0000"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs font-mono text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-instagram" className="block text-xs font-medium text-[#476464] mb-1">
                Instagram
              </label>
              <div className="relative">
                <Instagram className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="contact-instagram"
                  type="text"
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  placeholder="@martinaadaro.fit"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#476464] mb-1">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="martiadaro4@gmail.com"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-location" className="block text-xs font-medium text-[#476464] mb-1">
                Gimnasio / Modalidad
              </label>
              <div className="relative">
                <MapPin className="h-3.5 w-3.5 text-[#6E8888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="contact-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Presencial y Online"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-note" className="block text-xs font-medium text-[#476464] mb-1">
                Mensaje breve al pie del plan (opcional)
              </label>
              <input
                id="contact-note"
                type="text"
                value={form.footerNote}
                onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
                placeholder="Ej: Ante cualquier molestia o duda técnica, escribime antes de entrenar."
                className="w-full h-9 px-3 rounded-lg bg-[#F8FBFB] border border-[#DCEAEA] text-xs text-[#0D2626] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[#DCEAEA] text-xs font-medium text-[#355252] hover:bg-[#F2F7F7] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Guardar contacto</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
