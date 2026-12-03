"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '../../context/LanguageContext';

function getApiUrl() {
  if (typeof window !== 'undefined' && window.location.port === '3000') {
    return 'http://127.0.0.1:8081/api/constancias.php';
  }
  return '/api/constancias.php';
}

function formatFechaLegible(fechaStr, lang) {
  if (!fechaStr) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaStr.trim());
  if (match) {
    const [, year, month, day] = match;
    const localDate = new Date(Number(year), Number(month) - 1, Number(day));
    return localDate.toLocaleDateString(lang === 'es' ? 'es-PE' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  const safeIso = fechaStr.includes('T') ? fechaStr : fechaStr.replace(' ', 'T');
  const d = new Date(safeIso);
  if (isNaN(d.getTime())) return fechaStr;
  return d.toLocaleDateString(lang === 'es' ? 'es-PE' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function ConstanciasContent() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const eventoParam = searchParams.get('evento');

  const [eventos, setEventos] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(eventoParam || '');
  const [loadingEventos, setLoadingEventos] = useState(true);
  const [apiError, setApiError] = useState('');

  const [email, setEmail] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadEventos = async () => {
      try {
        const res = await fetch(`${getApiUrl()}?action=list`);
        if (!res.ok) throw new Error('Error al cargar eventos');
        const data = await res.json();
        if (!mounted) return;
        const lista = Array.isArray(data.eventos) ? data.eventos : [];
        setEventos(lista);

        if (eventoParam && lista.some((e) => e.slug === eventoParam)) {
          setSelectedSlug(eventoParam);
        } else if (lista.length > 0) {
          const primeroActivo = lista.find((e) => e.vigente) || lista[0];
          setSelectedSlug(primeroActivo.slug);
        }
      } catch (err) {
        if (mounted) {
          setApiError(
            lang === 'es'
              ? 'No se pudo conectar con el servicio de constancias.'
              : 'Could not connect to the certificate service.'
          );
        }
      } finally {
        if (mounted) setLoadingEventos(false);
      }
    };
    loadEventos();
    return () => {
      mounted = false;
    };
  }, [eventoParam, lang]);

  const selectedEvent = eventos.find((e) => e.slug === selectedSlug) || null;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedSlug || !email.trim()) return;

    setSearching(true);
    setResult(null);
    setShowPreview(false);

    try {
      const res = await fetch(getApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'search',
          evento: selectedSlug,
          email: email.trim(),
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({
        success: false,
        found: false,
        error:
          lang === 'es'
            ? 'Ocurrió un error al consultar tu constancia. Intenta nuevamente.'
            : 'An error occurred while searching for your certificate. Please try again.',
      });
    } finally {
      setSearching(false);
    }
  };

  const buildPdfUrl = (mode) => {
    if (!result?.token || !selectedSlug) return '#';
    return `${getApiUrl()}?action=download&evento=${encodeURIComponent(selectedSlug)}&token=${encodeURIComponent(result.token)}&mode=${mode}`;
  };

  return (
    <main className="w-full bg-[#f8fafc] min-h-[calc(100vh-80px)] py-10 sm:py-14 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Cabecera institucional */}
        <section className="pb-6 border-b-2 border-[#003B49]/15 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#087E8B]/10 text-[#087E8B] text-xs font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">workspace_premium</span>
            <span>{lang === 'es' ? 'Portal Oficial de Constancias' : 'Official Certificate Portal'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#003B49] tracking-tight">
            {lang === 'es'
              ? 'Consulta y Descarga de Constancias'
              : 'Certificate Lookup and Download'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {lang === 'es'
              ? 'Ingresa el correo electrónico con el que te registraste en la actividad para descargar tu constancia personalizada en formato PDF.'
              : 'Enter the email address you used to register for the activity to download your personalized PDF certificate.'}
          </p>
        </section>

        {/* Estado de carga o error */}
        {loadingEventos ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 shadow-sm">
            <span className="material-symbols-outlined text-4xl text-[#087E8B] animate-spin">progress_activity</span>
            <p className="mt-3 text-sm font-medium">
              {lang === 'es' ? 'Cargando actividades disponibles...' : 'Loading available activities...'}
            </p>
          </div>
        ) : apiError ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-sm flex items-start gap-3">
            <span className="material-symbols-outlined text-xl shrink-0">error</span>
            <div>
              <p className="font-bold">{apiError}</p>
              <p className="mt-1 text-xs">
                {lang === 'es'
                  ? 'Para consultas directas escribe a redhtlv@oficinas-upch.pe.'
                  : 'For direct inquiries, write to redhtlv@oficinas-upch.pe.'}
              </p>
            </div>
          </div>
        ) : eventos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600 shadow-sm">
            <span className="material-symbols-outlined text-4xl text-slate-400">event_busy</span>
            <p className="mt-3 font-semibold">
              {lang === 'es'
                ? 'No hay actividades publicadas en este momento.'
                : 'There are no published activities at this time.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Tarjeta principal del evento activo */}
            {selectedEvent && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Banner superior de informacion del evento */}
                <div className="bg-[#003B49] text-white p-6 sm:p-8 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#E5A400]">
                      {lang === 'es' ? 'Actividad Académica' : 'Academic Activity'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <span className="material-symbols-outlined text-sm text-white/90">
                        {selectedEvent.vigente ? 'schedule' : 'lock_clock'}
                      </span>
                      {selectedEvent.vigente
                        ? lang === 'es'
                          ? `Disponible hasta el ${formatFechaLegible(selectedEvent.expira_en, lang)}`
                          : `Available until ${formatFechaLegible(selectedEvent.expira_en, lang)}`
                        : lang === 'es'
                        ? 'Periodo de descarga finalizado (30 días)'
                        : 'Download period ended (30 days)'}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    {lang === 'es' ? selectedEvent.titulo_es : selectedEvent.titulo_en}
                  </h2>

                  <p className="text-xs sm:text-sm text-white/80 flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-[#E5A400]">calendar_month</span>
                    <span>
                      {lang === 'es' ? 'Fecha del evento: ' : 'Event date: '}
                      {formatFechaLegible(selectedEvent.fecha_evento, lang)}
                    </span>
                  </p>
                </div>

                {/* Cuerpo de consulta o mensaje de expiracion */}
                <div className="p-6 sm:p-8 space-y-6">
                  {!selectedEvent.vigente ? (
                    <div className="p-6 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-4">
                      <span className="material-symbols-outlined text-3xl text-amber-700 shrink-0">event_busy</span>
                      <div className="space-y-2">
                        <h3 className="font-bold text-amber-900 text-base">
                          {lang === 'es'
                            ? 'El periodo de disponibilidad ha finalizado'
                            : 'The availability period has ended'}
                        </h3>
                        <p className="text-sm text-amber-800 leading-relaxed">
                          {lang === 'es'
                            ? `Las constancias de esta actividad estuvieron disponibles por un plazo de un mes (hasta el ${formatFechaLegible(selectedEvent.expira_en, lang)}). Si requieres asistencia adicional, por favor escríbenos a `
                            : `Certificates for this activity were available for one month (until ${formatFechaLegible(selectedEvent.expira_en, lang)}). If you need further assistance, please contact `}
                          <a href="mailto:redhtlv@oficinas-upch.pe" className="font-bold underline text-[#003B49]">
                            redhtlv@oficinas-upch.pe
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <form onSubmit={handleSearch} className="space-y-4">
                        <div>
                          <label htmlFor="email-constancia" className="block text-sm font-bold text-[#003B49] mb-1.5">
                            {lang === 'es'
                              ? 'Correo electrónico de registro'
                              : 'Registered email address'}
                          </label>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                              <span className="material-symbols-outlined text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xl">
                                mail
                              </span>
                              <input
                                id="email-constancia"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ejemplo@correo.com"
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#087E8B] focus:border-transparent transition"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={searching}
                              className="bg-[#003B49] hover:bg-[#087E8B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] text-white font-bold px-7 py-3 rounded-xl text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
                            >
                              <span className="material-symbols-outlined text-lg">search</span>
                              <span>
                                {searching
                                  ? lang === 'es'
                                    ? 'Buscando...'
                                    : 'Searching...'
                                  : lang === 'es'
                                  ? 'Consultar Constancia'
                                  : 'Check Certificate'}
                              </span>
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 mt-2">
                            {lang === 'es'
                              ? 'Nota: Esta constancia estará disponible en el portal únicamente durante 30 días desde su publicación.'
                              : 'Note: This certificate will remain available on the portal for 30 days from publication.'}
                          </p>
                        </div>
                      </form>

                      {/* Resultado de la busqueda */}
                      {result && result.expired && (
                        <div className="p-5 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900 flex items-start gap-3">
                          <span className="material-symbols-outlined text-xl shrink-0">lock_clock</span>
                          <p>{result.message}</p>
                        </div>
                      )}

                      {result && !result.expired && !result.found && result.incompleteName && (
                        <div className="p-5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3.5 animate-fadeIn">
                          <span className="material-symbols-outlined text-2xl text-amber-700 shrink-0 mt-0.5">
                            badge
                          </span>
                          <div className="space-y-1">
                            <h3 className="font-bold text-amber-900 text-sm sm:text-base">
                              {lang === 'es'
                                ? 'Asistencia registrada con nombre incompleto'
                                : 'Attendance recorded with incomplete name'}
                            </h3>
                            <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                              {lang === 'es'
                                ? `Tu asistencia al webinar quedó registrada, pero no se pudo generar la constancia porque figurabas en la sala únicamente como "${result.nombreRegistrado}". Escríbenos con tu nombre completo a `
                                : `Your attendance was recorded, but a certificate could not be generated because your Zoom display name was incomplete ("${result.nombreRegistrado}"). Please send your full name to `}
                              <a href="mailto:redhtlv@oficinas-upch.pe" className="font-bold underline text-[#003B49]">
                                redhtlv@oficinas-upch.pe
                              </a>
                              .
                            </p>
                          </div>
                        </div>
                      )}

                      {result && !result.expired && !result.found && !result.incompleteName && (
                        <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3.5 animate-fadeIn">
                          <span className="material-symbols-outlined text-2xl text-[#A10D3A] shrink-0 mt-0.5">
                            person_search
                          </span>
                          <div className="space-y-1">
                            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                              {lang === 'es'
                                ? 'No se encontró una constancia asociada a ese correo'
                                : 'No certificate was found associated with that email'}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {lang === 'es'
                                ? 'Verifica que hayas ingresado exactamente el mismo correo electrónico utilizado en tu inscripción (sin espacios adicionales). Si el problema persiste, escríbenos a '
                                : 'Please verify that you entered the exact email address used during registration. If the issue persists, write to '}
                              <a href="mailto:redhtlv@oficinas-upch.pe" className="font-semibold text-[#087E8B] hover:underline">
                                redhtlv@oficinas-upch.pe
                              </a>
                              .
                            </p>
                          </div>
                        </div>
                      )}

                      {result && result.found && (
                        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-5 animate-fadeIn">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-[#087E8B]">
                                {lang === 'es' ? 'Constancia Encontrada' : 'Certificate Found'}
                              </span>
                              <h3 className="text-lg sm:text-xl font-extrabold text-[#003B49]">
                                {result.participante?.nombre}
                              </h3>
                              <p className="text-xs text-slate-600 mt-0.5">
                                {result.participante?.correo}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setShowPreview((prev) => !prev)}
                                className="px-4 py-2.5 rounded-xl border border-[#003B49]/25 bg-white text-[#003B49] hover:bg-slate-50 font-semibold text-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-lg">
                                  {showPreview ? 'visibility_off' : 'visibility'}
                                </span>
                                <span>
                                  {showPreview
                                    ? lang === 'es'
                                      ? 'Ocultar vista previa'
                                      : 'Hide preview'
                                    : lang === 'es'
                                    ? 'Vista previa'
                                    : 'Preview'}
                                </span>
                              </button>

                              <a
                                href={buildPdfUrl('attachment')}
                                className="px-5 py-2.5 rounded-xl bg-[#A10D3A] hover:bg-[#850a2f] text-white font-bold text-sm transition-colors shadow-sm inline-flex items-center gap-2"
                              >
                                <span className="material-symbols-outlined text-lg">download</span>
                                <span>{lang === 'es' ? 'Descargar PDF' : 'Download PDF'}</span>
                              </a>
                            </div>
                          </div>

                          {showPreview && (
                            <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-inner">
                              <iframe
                                src={buildPdfUrl('inline')}
                                title="Vista previa de constancia"
                                className="w-full h-[460px] sm:h-[540px]"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function ConstanciasPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] py-20 text-center font-bold text-[#003B49]">
          Cargando portal de constancias...
        </div>
      }
    >
      <ConstanciasContent />
    </Suspense>
  );
}
