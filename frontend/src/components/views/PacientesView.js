"use client";

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLanguage } from '../../context/LanguageContext';
import FaqSection from '../../components/faqs/FaqSection';
import WorkInProgressView from '../../components/common/WorkInProgressView';

function PacientesContent({ defaultTab = 'faqs' }) {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabFromUrl = searchParams.get('tab');

  // Pestañas acordadas: 1. preguntas frecuentes, 2. recursos, 3. haz tu pregunta
  const [activeTab, setActiveTab] = useState(
    tabFromUrl && ['faqs', 'recursos', 'haz-tu-pregunta'].includes(tabFromUrl) ? tabFromUrl : defaultTab
  );

  useEffect(() => {
    if (tabFromUrl && ['faqs', 'recursos', 'haz-tu-pregunta'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  useEffect(() => {
    const titles = {
      faqs: lang === 'es' ? 'Preguntas Frecuentes para Pacientes | Red HTLV' : 'Patient Frequently Asked Questions | International HTLV Research & Innovation Network',
      'haz-tu-pregunta': lang === 'es' ? 'Orientación e Información sobre HTLV | Red HTLV' : 'HTLV Information & Guidance | International HTLV Research & Innovation Network',
      recursos: lang === 'es' ? 'Recursos de Apoyo | Red HTLV' : 'Support Resources | International HTLV Research & Innovation Network',
    };
    if (typeof document !== 'undefined' && titles[activeTab]) {
      document.title = titles[activeTab];
    }
  }, [activeTab, lang]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    router.push(`/pacientes?tab=${tabId}`, { scroll: false });
  };

  // FAQs colapsables
  const [openFaqs, setOpenFaqs] = useState({ 1: true });
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [showPatientFaqWip, setShowPatientFaqWip] = useState(false);
  const toggleFaq = (id) => {
    setOpenFaqs((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Modal para visualización de folletos superpuesto a la pantalla
  const [selectedBrochure, setSelectedBrochure] = useState(null);

  // Descarga limpia sin popups invasivos
  const handleDownloadDoc = (title) => {
    const link = document.createElement('a');
    link.href = '#';
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Formulario Haz tu pregunta (Orientación e información sobre HTLV)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    pais: '',
    tema: 'diagnostico',
    pregunta: '',
    privacyAccepted: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.pregunta || !formData.privacyAccepted) return;
    setLoading(true);

    try {
      await fetch('/api/guardar_consulta.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'Orientación e información sobre HTLV',
          nombre: formData.nombre || 'No especificado',
          email: formData.email,
          pregunta: formData.pregunta,
          consentimientoLey29733: formData.privacyAccepted ? 'Sí' : 'No'
        })
      });
    } catch (err) {
      console.error('Error al guardar consulta:', err);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  return (
    <main className="w-full bg-slate-50 min-h-[calc(100vh-80px)] py-8 sm:py-12 text-slate-900 flex flex-col justify-between">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Cabecera de Página */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#003B49] tracking-tight">
              {activeTab === 'faqs' && (lang === 'es' ? 'Preguntas Frecuentes' : 'Frequently Asked Questions')}
              {activeTab === 'recursos' && (lang === 'es' ? 'Recursos de apoyo' : 'Support Resources')}
              {activeTab === 'haz-tu-pregunta' && (lang === 'es' ? 'Orientación e información sobre HTLV' : 'HTLV Information & Guidance')}
            </h1>
          </div>
        </div>

        {/* 1. PESTAÑA: PREGUNTAS FRECUENTES (Buscador semántico integrado y 15 secciones oficiales) */}
        {activeTab === 'faqs' && <FaqSection lang={lang} />}

                {/* 2. PESTAÑA: RECURSOS DE APOYO */}
        {activeTab === 'recursos' && (
          <div className="py-6 animate-fadeIn">
            <WorkInProgressView />
          </div>
        )}

{/* 3. PESTAÑA: HAZ TU PREGUNTA */}
        {activeTab === 'haz-tu-pregunta' && (
          <div className="animate-fadeIn max-w-5xl mx-auto py-2">
            <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-xl border border-slate-200 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Columna Izquierda: Información de Orientación y Protección de Datos */}
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-[#003B49] leading-tight">
                    {lang === 'es' ? 'Orientación e información sobre HTLV' : 'HTLV Information & Guidance'}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {lang === 'es'
                      ? 'Envía tus dudas generales sobre el HTLV y recibirás información y orientación. Este servicio no es una consulta médica: no brinda diagnóstico ni tratamiento y no atiende emergencias. Para atención clínica, acude a tu médico o establecimiento de salud. Por favor, no envíes DNI, resultados de laboratorio ni historia clínica.'
                      : 'Send your general questions about HTLV and you will receive information and guidance. This service is not a medical consultation: it does not provide diagnosis or treatment and does not handle emergencies. For clinical care, consult your physician or health facility. Please do not send national ID numbers, laboratory results, or medical records.'}
                  </p>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2 font-bold text-[#087E8B] text-sm">
                      <span className="material-symbols-outlined text-lg">info</span>
                      <span>{lang === 'es' ? 'Quién responde y plazo estimado' : 'Who responds & estimated timeframe'}</span>
                    </div>
                    <p>
                      {lang === 'es'
                        ? 'Las dudas son atendidas por el equipo de coordinación e investigadores de la Red HTLV (IMTAvH – UPCH). El plazo estimado de respuesta al correo indicado es de 3 a 5 días hábiles.'
                        : 'Inquiries are answered by the coordination and research team of the International HTLV Research & Innovation Network (IMTAvH – UPCH). Estimated response time is 3 to 5 business days.'}
                    </p>
                  </div>
                </div>

                {/* Columna Derecha: Formulario Horizontal */}
                <div className="lg:col-span-7 bg-slate-50 p-6 sm:p-8 rounded-xl border border-slate-200">
                  {submitted ? (
                    <div className="py-8 text-center space-y-3 animate-fadeIn">
                      <span className="material-symbols-outlined text-5xl text-[#087E8B]">check_circle</span>
                      <h4 className="text-xl font-bold text-[#003B49]">
                        {lang === 'es' ? '¡Tu consulta fue enviada!' : 'Your inquiry was sent!'}
                      </h4>
                      <p className="text-sm text-slate-600 max-w-md mx-auto">
                        {lang === 'es' 
                          ? `Responderemos con información general al correo (${formData.email}) en un plazo estimado de 3 a 5 días hábiles.` 
                          : `We will reply with general information to your email (${formData.email}) within 3 to 5 business days.`}
                      </p>
                      <button
                        onClick={() => {
                          setSubmitted(false);
                          setFormData({ nombre: '', email: '', pais: '', tema: 'diagnostico', pregunta: '', privacyAccepted: false });
                        }}
                        className="mt-3 bg-[#003B49] text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#087E8B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] cursor-pointer"
                      >
                        {lang === 'es' ? 'Enviar otra consulta' : 'Send another inquiry'}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-[#003B49] mb-1">
                            {lang === 'es' ? 'Nombre o Pseudónimo' : 'Name or Nickname'}
                          </label>
                          <input
                            type="text"
                            placeholder={lang === 'es' ? "Opcional" : "Optional"}
                            value={formData.nombre}
                            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent transition"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[#003B49] mb-1">
                            {lang === 'es' ? 'Correo Electrónico *' : 'Email Address *'}
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="tucorreo@ejemplo.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent transition"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-[#003B49] mb-1">
                          {lang === 'es' ? 'Tu pregunta general sobre HTLV *' : 'Your general question about HTLV *'}
                        </label>
                        <textarea
                          required
                          rows="3"
                          placeholder={lang === 'es' ? "Escribe tu consulta general (sin incluir DNI, resultados de laboratorio ni historia clínica)..." : "Write your general question (do not include ID numbers, lab results, or medical records)..."}
                          value={formData.pregunta}
                          onChange={(e) => setFormData({ ...formData, pregunta: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent resize-none transition"
                        ></textarea>
                      </div>

                      <div className="pt-1">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            required
                            checked={formData.privacyAccepted}
                            onChange={(e) => setFormData({ ...formData, privacyAccepted: e.target.checked })}
                            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#003B49] focus:ring-[#087E8B] cursor-pointer"
                          />
                          <span className="text-xs text-slate-600 leading-normal">
                            {lang === 'es' ? (
                              <>
                                He leído y acepto la{' '}
                                <Link href="/privacidad" className="text-[#087E8B] font-semibold underline hover:text-[#003B49]">
                                  Política de Privacidad (Ley N° 29733)
                                </Link>{' '}
                                y autorizo el tratamiento de mi correo y consulta únicamente para recibir orientación e información general sobre HTLV.
                              </>
                            ) : (
                              <>
                                I have read and accept the{' '}
                                <Link href="/privacidad" className="text-[#087E8B] font-semibold underline hover:text-[#003B49]">
                                  Privacy Policy (Law N° 29733)
                                </Link>{' '}
                                and authorize the processing of my email and inquiry solely to receive general HTLV guidance and information.
                              </>
                            )}
                          </span>
                        </label>
                      </div>

                      <div className="flex items-center justify-end pt-1">
                        <button
                          type="submit"
                          disabled={loading}
                          className="bg-[#A10D3A] hover:bg-[#850a2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition-all shadow-sm cursor-pointer disabled:opacity-50"
                        >
                          {loading ? '...' : (lang === 'es' ? 'Enviar pregunta' : 'Submit question')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

export default function PacientesPageView({ defaultTab = 'faqs' }) {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center font-bold text-[#003B49]">Cargando...</div>}>
      <PacientesContent defaultTab={defaultTab} />
    </Suspense>
  );
}
