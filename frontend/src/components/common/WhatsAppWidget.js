"use client";

import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

// Número institucional de WhatsApp (configurable vía NEXT_PUBLIC_WHATSAPP_NUMBER)
// Confirmar con la oficina de la Red HTLV el número oficial antes de desplegar a producción.
export const INSTITUTIONAL_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5113190000';

export const INSTITUTIONAL_WHATSAPP_DISPLAY =
  process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || '+51 (01) 319-0000 (por confirmar con oficina)';

export default function WhatsAppWidget() {
  const { lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const presetMessages = [
    {
      id: 'info-red',
      label: lang === 'es'
        ? 'Deseo información sobre la Red HTLV'
        : 'I would like information about the International HTLV Research & Innovation Network',
      text: lang === 'es'
        ? 'Deseo información sobre la Red HTLV'
        : 'I would like information about the International HTLV Research & Innovation Network'
    },
    {
      id: 'orientacion-htlv',
      label: lang === 'es'
        ? 'Deseo orientación sobre HTLV'
        : 'I would like general guidance about HTLV',
      text: lang === 'es'
        ? 'Deseo orientación sobre HTLV'
        : 'I would like general guidance about HTLV'
    }
  ];

  const buildWaLink = (message) => {
    const cleanNumber = INSTITUTIONAL_WHATSAPP_NUMBER.replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 print:hidden">
      {isOpen && (
        <div
          role="dialog"
          aria-label={lang === 'es' ? 'Conversa con nosotros por WhatsApp' : 'Chat with us on WhatsApp'}
          className="w-80 sm:w-[340px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn"
        >
          {/* Cabecera verde WhatsApp */}
          <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0 shadow-xs">
                <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.88 11.88 0 0 0 5.8 1.48h.01c6.59 0 11.93-5.35 11.93-11.94 0-3.19-1.24-6.19-3.48-8.42ZM12.06 21.82h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.85 9.85 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm leading-tight truncate">
                  {lang === 'es' ? 'Conversa con nosotros' : 'Chat with us'}
                </h3>
                <p className="text-[11px] text-white/80 truncate">
                  {lang === 'es' ? 'Red HTLV • Orientación general' : 'International HTLV Research & Innovation Network'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/90 hover:text-white transition-colors cursor-pointer shrink-0 font-bold text-sm"
              aria-label={lang === 'es' ? 'Cerrar cuadro de WhatsApp' : 'Close WhatsApp widget'}
            >
              ✕
            </button>
          </div>

          {/* Cuerpo con 2 mensajes predeterminados y aviso Ley N° 29733 */}
          <div className="p-4 space-y-3 bg-slate-50">
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'es'
                ? 'Selecciona una opción para iniciar un chat de orientación e información general:'
                : 'Select an option to start a general information and guidance chat:'}
            </p>

            <div className="space-y-2">
              {presetMessages.map((msg) => (
                <a
                  key={msg.id}
                  href={buildWaLink(msg.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 w-full bg-white hover:bg-[#E7F8EE] border border-slate-200 hover:border-[#25D366] text-[#003B49] px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-2xs group"
                >
                  <span className="leading-snug">{msg.label}</span>
                  <span className="material-symbols-outlined text-base text-[#128C7E] group-hover:translate-x-0.5 transition-transform shrink-0">
                    send
                  </span>
                </a>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-500 leading-snug">
              <p>
                <strong className="text-slate-700">
                  {lang === 'es' ? 'Horario de atención:' : 'Office hours:'}
                </strong>{' '}
                {lang === 'es'
                  ? 'Lunes a viernes, 9:00 a. m. – 5:00 p. m. (hora de Perú).'
                  : 'Monday to Friday, 9:00 AM – 5:00 PM (Peru time).'}
              </p>
              <p>
                {lang === 'es'
                  ? 'Canal solo para orientación general. Por tu privacidad (Ley N° 29733), no envíes datos clínicos ni documentos por chat.'
                  : 'General guidance channel only. For your privacy (Law N° 29733), do not share clinical data or personal documents via chat.'}
              </p>
              <p>
                {lang === 'es' ? 'Correo alterno: ' : 'Alternative email: '}
                <a
                  href="mailto:redhtlv@oficinas-upch.pe"
                  className="text-[#087E8B] font-semibold hover:underline"
                >
                  redhtlv@oficinas-upch.pe
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Botón verde flotante */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={lang === 'es' ? 'Conversa con nosotros por WhatsApp' : 'Chat with us on WhatsApp'}
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white shadow-xl hover:shadow-2xl flex items-center justify-center transition-all transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
      >
        {isOpen ? (
          <span className="material-symbols-outlined text-2xl">close</span>
        ) : (
          <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.88 11.88 0 0 0 5.8 1.48h.01c6.59 0 11.93-5.35 11.93-11.94 0-3.19-1.24-6.19-3.48-8.42ZM12.06 21.82h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.85 9.85 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
