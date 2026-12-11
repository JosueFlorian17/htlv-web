"use client";

import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { PREMIOS_DATA } from '../data/premiosData';

export default function Home() {
  const { lang } = useLanguage();
  const latestAwards = [...PREMIOS_DATA]
    .sort((a, b) => (b.year || 0) - (a.year || 0))
    .slice(0, 3);

  return (
    <main className="w-full bg-white text-slate-900">
      
      {/* 1. SECCIÓN SUPERIOR HERO CON FOTO DE FONDO */}
      <section className="w-full relative min-h-[480px] md:min-h-[540px] flex items-center py-14 md:py-20 px-6 sm:px-10 md:px-14 lg:px-20 xl:px-24 text-white overflow-hidden">
        {/* Imagen de fondo */}
        <img 
          src="/hero-bg.jpg" 
          alt="Red Internacional de Investigación e Innovación en HTLV"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Capa de contraste con degradado sutil para legibilidad impecable (orientado hacia la derecha donde está el texto) */}
        <div className="absolute inset-0 bg-gradient-to-l from-[#001D2C]/95 via-[#002538]/85 to-[#003B49]/40"></div>

        <div className="max-w-7xl w-full mx-auto relative z-10 flex justify-end">
          <div className="max-w-xl lg:max-w-2xl space-y-5 sm:space-y-6 flex flex-col items-end text-right">
            
            {/* Logo dinámico por idioma (Español / Inglés) sin recuadro */}
            <img 
              src={lang === 'es' ? "/logos/hero_logo_es.png" : "/logos/hero_logo_en.png"}
              alt={lang === 'es' ? "Logo Red HTLV" : "International HTLV Research & Innovation Network Logo"}
              className="h-24 sm:h-[7.2rem] md:h-[8.4rem] lg:h-[9.6rem] w-auto object-contain drop-shadow-md"
            />

            {/* Titular en blanco (la fuente y negrita son administradas globalmente) */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight font-extrabold text-white drop-shadow-md">
              {lang === 'es'
                ? 'Red Internacional de Investigación e Innovación en HTLV'
                : 'International HTLV Research & Innovation Network'}
            </h1>

            {/* Botón Mostaza */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center justify-center bg-[#E5A400] hover:bg-[#CCA300] text-[#002538] font-bold px-7 py-3.5 rounded-lg text-sm sm:text-base transition-colors shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] focus-visible:ring-offset-2"
              >
                {lang === 'es' ? 'Conoce más' : 'Learn more'}
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* 2. SECCIÓN INFERIOR: IMAGEN REPRESENTATIVA + TEXTO CORTO CON BULLETS */}
      <section className="w-full py-12 md:py-16 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Columna Izquierda: Imagen Representativa */}
            <div className="lg:col-span-6">
              <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 relative bg-slate-900">
                <img
                  src="/images/quienes-somos.jpg"
                  alt={lang === 'es' ? "Virus HTLV-1" : "HTLV-1 Virus"}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Columna Derecha: Texto Corto con los Bullets y Botón */}
            <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003B49] leading-tight">
                  {lang === 'es' ? '¿Qué es la Red HTLV?' : 'What is the International HTLV Research & Innovation Network?'}
                </h2>
                <p className="text-base text-slate-700 leading-relaxed mt-3">
                  {lang === 'es'
                    ? 'La Red Internacional de Investigación e Innovación en HTLV es una plataforma de colaboración científica entre seis instituciones de Perú, Japón, Reino Unido y Estados Unidos, que busca generar evidencia para mejorar la prevención, el diagnóstico y la atención integral del HTLV.'
                    : 'The International HTLV Research & Innovation Network is a scientific collaborative platform among six institutions from Peru, Japan, the United Kingdom, and the United States, aimed at generating evidence to improve the prevention, diagnosis, and comprehensive care of HTLV.'}
                </p>
              </div>

              {/* Bullets */}
              <div className="space-y-3.5 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#A10D3A] text-xl shrink-0 mt-0.5">
                    hub
                  </span>
                  <p className="leading-relaxed">
                    {lang === 'es' ? (
                      <>
                        <strong className="font-semibold text-slate-900">Instituciones miembros:</strong> Universidad Peruana Cayetano Heredia (UPCH), Universidad Nacional de Ucayali (UNU), Universidad Nacional de San Antonio Abad del Cusco (UNSAAC), St. Marianna University School of Medicine, Imperial College London y University of Washington.
                      </>
                    ) : (
                      <>
                        <strong className="font-semibold text-slate-900">Member institutions:</strong> Universidad Peruana Cayetano Heredia (UPCH), Universidad Nacional de Ucayali (UNU), Universidad Nacional de San Antonio Abad del Cusco (UNSAAC), St. Marianna University School of Medicine, Imperial College London, and University of Washington.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#087E8B] text-xl shrink-0 mt-0.5">
                    biotech
                  </span>
                  <p className="leading-relaxed">
                    {lang === 'es' ? (
                      <>
                        <strong className="font-semibold text-slate-900">Investigación e innovación:</strong> promueve estudios sobre epidemiología, transmisión, diagnóstico, manifestaciones clínicas y tratamiento del HTLV.
                      </>
                    ) : (
                      <>
                        <strong className="font-semibold text-slate-900">Research and innovation:</strong> promotes studies on HTLV epidemiology, transmission, diagnosis, clinical manifestations, and treatment.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#E5A400] text-xl shrink-0 mt-0.5">
                    groups
                  </span>
                  <p className="leading-relaxed">
                    {lang === 'es' ? (
                      <>
                        <strong className="font-semibold text-slate-900">Formación y colaboración:</strong> impulsa pasantías, cursos especializados y mentorías, además de fortalecer el trabajo conjunto con autoridades sanitarias y comunidades.
                      </>
                    ) : (
                      <>
                        <strong className="font-semibold text-slate-900">Training and collaboration:</strong> drives internships, specialized courses, and mentorships, and strengthens collaborative work with health authorities and communities.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Botón que lleva a Conoce más */}
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 bg-[#003B49] hover:bg-[#002B36] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] focus-visible:ring-offset-2"
                >
                  <span>{lang === 'es' ? 'Conoce más sobre la Red' : 'Learn more about the Network'}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 3. PREMIOS Y RECONOCIMIENTOS RECIENTES */}
      <section className="w-full py-10 md:py-12 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#A10D3A]">
                {lang === 'es' ? 'Logros de la Red' : 'Network Achievements'}
              </span>
              <h2 className="text-2xl font-extrabold text-[#003B49] mt-1">
                {lang === 'es' ? 'Premios y reconocimientos recientes' : 'Recent Awards & Recognitions'}
              </h2>
            </div>
            <Link
              href="/proyectos/premios"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#087E8B] hover:text-[#003B49] transition-colors shrink-0"
            >
              <span>{lang === 'es' ? 'Ver sección completa' : 'View all awards'}</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>

          {latestAwards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestAwards.map((award) => (
                <article
                  key={award.id}
                  className="bg-slate-50 rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-3 shadow-2xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E5A400]/20 text-[#002538]">
                        {award.year}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 truncate">
                        {lang === 'es' ? award.grantingEntity_es : award.grantingEntity_en}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#003B49] leading-snug">
                      {lang === 'es' ? award.title_es : award.title_en}
                    </h3>
                    <p className="text-xs text-slate-700">
                      <strong className="font-semibold text-slate-900">
                        {lang === 'es' ? 'Reconocimiento a:' : 'Awarded to:'}
                      </strong>{' '}
                      {lang === 'es' ? award.recipient_es : award.recipient_en}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="font-semibold text-slate-900">
                        {lang === 'es' ? 'Línea / Proyecto:' : 'Project / Line:'}
                      </strong>{' '}
                      {lang === 'es' ? award.associatedLine_es : award.associatedLine_en}
                    </p>
                  </div>
                  {award.sourceUrl && (
                    <a
                      href={award.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#087E8B] hover:underline pt-2 border-t border-slate-200"
                    >
                      <span>{lang === 'es' ? (award.sourceLabel_es || 'Ver fuente') : (award.sourceLabel_en || 'View source')}</span>
                      <span className="material-symbols-outlined text-sm">open_in_new</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#E5A400] text-2xl shrink-0 mt-0.5">emoji_events</span>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#003B49]">
                    {lang === 'es'
                      ? 'Sección de Premios y reconocimientos en validación científica'
                      : 'Awards & Recognitions section under scientific validation'}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'es'
                      ? 'Próximamente se mostrarán aquí los últimos reconocimientos otorgados a investigadores, equipos e instituciones de la Red, ordenados del más reciente al más antiguo.'
                      : 'Recent awards granted to researchers, teams, and member institutions of the Network will soon be featured here, ordered from most recent to oldest.'}
                  </p>
                </div>
              </div>
              <Link
                href="/proyectos/premios"
                className="inline-flex items-center gap-1.5 bg-[#003B49] hover:bg-[#087E8B] text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors shrink-0"
              >
                <span>{lang === 'es' ? 'Ir a la sección' : 'Go to section'}</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          )}
        </div>
      </section>

    </main>
  );
}