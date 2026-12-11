"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';

export default function ContactPage() {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    message: '',
    termsAccepted: false
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.termsAccepted) {
      alert(lang === 'es' ? "Por favor, autorice el tratamiento de contacto." : "Please accept contact authorization.");
      return;
    }
    setLoading(true);

    try {
      await fetch('/api/guardar_consulta.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'Contacto Institucional',
          nombre: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          mensaje: formData.message,
          terminosAceptados: formData.termsAccepted ? 'Sí' : 'No'
        })
      });
    } catch (err) {
      console.error('Error al registrar contacto:', err);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  return (
    <main className="w-full bg-[#f8fafc] min-h-[calc(100vh-80px)] py-8 sm:py-12 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Cabecera Limpia e Integrada (Sin tarjetas flotantes) */}
        <section className="pb-6 border-b-2 border-[#003B49]/15 mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#003B49] tracking-tight">
                {lang === 'es' ? 'Contacto' : 'Contact'}
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                {lang === 'es'
                  ? 'Canal oficial para colaboraciones científicas, acreditación de proyectos y vinculación institucional con la Red HTLV.'
                  : 'Official channel for scientific collaborations, project endorsements, and institutional liaisons with the International HTLV Research & Innovation Network.'}
              </p>
            </div>
          </div>
        </section>

        {/* Estructura Integrada y Unificada */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Columna Izquierda: Formulario Directo */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-xl font-bold text-[#003B49]">
              {lang === 'es' ? 'Envíanos un mensaje institucional' : 'Send an institutional message'}
            </h2>

            {submitted ? (
              <div className="p-8 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-4 animate-fadeIn">
                <span className="material-symbols-outlined text-[#087E8B] text-5xl">check_circle</span>
                <h3 className="font-bold text-xl text-[#003B49]">
                  {lang === 'es' ? 'Solicitud Registrada Exitosamente' : 'Inquiry Successfully Submitted'}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {lang === 'es'
                    ? 'Gracias por comunicarse con la Red HTLV. La coordinación general en la Universidad Peruana Cayetano Heredia responderá a su correo a la brevedad.'
                    : 'Thank you for contacting the International HTLV Research & Innovation Network. The general coordination at Universidad Peruana Cayetano Heredia will respond shortly.'}
                </p>
                <button 
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-[#003B49] text-white rounded-lg text-sm font-semibold hover:bg-[#087E8B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] transition-colors cursor-pointer"
                >
                  {lang === 'es' ? 'Enviar otra solicitud' : 'Submit another inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-[#003B49]">{lang === 'es' ? 'Nombre' : 'First Name'}</label>
                    <input 
                      name="firstName" 
                      value={formData.firstName} 
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent text-sm text-slate-900 transition" 
                      type="text" 
                      required 
                      placeholder="Ej. Carlos"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-[#003B49]">{lang === 'es' ? 'Apellidos' : 'Last Name'}</label>
                    <input 
                      name="lastName" 
                      value={formData.lastName} 
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent text-sm text-slate-900 transition" 
                      type="text" 
                      required 
                      placeholder="Ej. Mendoza"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-[#003B49]">{lang === 'es' ? 'Correo Electrónico' : 'Email'}</label>
                  <input 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent text-sm text-slate-900 transition" 
                    type="email" 
                    required 
                    placeholder="nombre@ejemplo.com"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-[#003B49]">{lang === 'es' ? 'Mensaje' : 'Message'}</label>
                  <textarea 
                    name="message" 
                    value={formData.message} 
                    onChange={handleChange}
                    rows="4" 
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent text-sm text-slate-900 resize-none transition" 
                    required
                    placeholder={lang === 'es' ? "Describa su consulta o mensaje..." : "Describe your request or message..."}
                  ></textarea>
                </div>

                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      name="termsAccepted"
                      checked={formData.termsAccepted}
                      onChange={handleChange}
                      required
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#003B49] focus:ring-[#087E8B] cursor-pointer"
                    />
                    <span className="text-xs text-slate-600 leading-normal">
                      {lang === 'es' ? (
                        <>
                          He leído y acepto la{' '}
                          <Link href="/privacidad" className="text-[#087E8B] font-semibold underline hover:text-[#003B49]">
                            Política de Privacidad (Ley N° 29733)
                          </Link>{' '}
                          y autorizo el tratamiento de mis datos de contacto para atender mi solicitud institucional.
                        </>
                      ) : (
                        <>
                          I have read and accept the{' '}
                          <Link href="/privacidad" className="text-[#087E8B] font-semibold underline hover:text-[#003B49]">
                            Privacy Policy (Law N° 29733)
                          </Link>{' '}
                          and authorize processing of my contact data to respond to my institutional request.
                        </>
                      )}
                    </span>
                  </label>
                </div>

                <button 
                  disabled={loading}
                  className="bg-[#003B49] hover:bg-[#087E8B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] text-white font-semibold py-2.5 px-8 rounded-lg transition-colors shadow-sm text-sm cursor-pointer disabled:opacity-50" 
                  type="submit"
                >
                  {loading ? '...' : (lang === 'es' ? 'Enviar mensaje' : 'Send message')}
                </button>
              </form>
            )}
          </div>

          {/* Columna Derecha: Información Integrada en Lista Limpia */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-10 space-y-6 pt-8 lg:pt-0">
            
            {/* Sede Central en formato de lista institucional */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#003B49]">
                {lang === 'es' ? 'Recuerda que puedes encontrarnos en' : 'You can find us at'}
              </h3>
              
              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#087E8B] text-xl mt-0.5">location_on</span>
                  <div>
                    <strong className="block text-[#003B49]">Universidad Peruana Cayetano Heredia</strong>
                    <span>Av. Honorio Delgado 430, San Martín de Porres, Lima, Perú</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#087E8B] text-xl mt-0.5">mail</span>
                  <div>
                    <strong className="block text-[#003B49]">{lang === 'es' ? 'Correo Electrónico' : 'Email'}</strong>
                    <a href="mailto:redhtlv@oficinas-upch.pe" className="text-[#087E8B] hover:underline font-medium">
                      redhtlv@oficinas-upch.pe
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Sección accesible de Orientación para Pacientes y Familiares debajo del contacto institucional */}
        <section className="mt-12 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A10D3A]/10 text-[#A10D3A] text-xs font-bold uppercase tracking-wide">
              <span className="material-symbols-outlined text-sm">support_agent</span>
              <span>{lang === 'es' ? 'Pacientes y Familiares' : 'Patients & Families'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#003B49]">
              {lang === 'es'
                ? 'Orientación e información sobre HTLV (IMTAvH – UPCH)'
                : 'HTLV Information & Guidance (IMTAvH – UPCH)'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'es'
                ? 'Si eres paciente o familiar y tienes dudas generales sobre el HTLV, utiliza nuestro canal de orientación informativa atendido por el equipo de la Red en el IMTAvH – UPCH (plazo estimado: 3 a 5 días hábiles). Este espacio no es una consulta médica ni atiende emergencias; por favor no envíes DNI, resultados de laboratorio ni historia clínica.'
                : 'If you are a patient or family member with general questions about HTLV, use our informational guidance channel staffed by the Network team at IMTAvH – UPCH (estimated response: 3 to 5 business days). This service is not a medical consultation and does not handle emergencies; please do not send ID numbers, lab results, or medical records.'}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/pacientes/orientacion"
              className="inline-flex items-center gap-2 bg-[#A10D3A] hover:bg-[#850a2f] text-white font-bold px-6 py-3 rounded-lg text-sm transition-colors shadow-sm"
            >
              <span>{lang === 'es' ? 'Ir a Orientación sobre HTLV' : 'Go to HTLV Guidance'}</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>
        </section>

      </div>
    </main>
  );
}