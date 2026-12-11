"use client";

import { useLanguage } from '../../context/LanguageContext';

export default function InstitutionsCarousel() {
  const { lang } = useLanguage();

  const memberLogos = [
    {
      src: "/logos/cayetano_heredia_logo.png",
      alt: "Universidad Peruana Cayetano Heredia"
    },
    {
      src: "/logos/unsaac_logo.png",
      alt: "Universidad Nacional de San Antonio Abad del Cusco"
    },
    {
      src: "/logos/unu_logo.png",
      alt: "Universidad Nacional de Ucayali"
    },
    {
      src: "/logos/uw_logo.png",
      alt: "University of Washington"
    },
    {
      src: "/logos/imperial_college_logo.png",
      alt: "Imperial College London"
    },
    {
      src: "/logos/st_marianna_logo.png",
      alt: "St. Marianna University School of Medicine"
    }
  ];

  // Duplicados visuales para animación infinita; las copias se ocultan a lectores de pantalla
  const copies = [0, 1, 2, 3];

  return (
    <section className="w-full bg-slate-50 border-t border-slate-200/80 pt-7 pb-6 sm:pt-9 sm:pb-8 overflow-hidden select-none">
      {/* 1. Instituciones Miembros (exclusivamente las 6 instituciones miembro) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 sm:mb-4 text-center">
        <h3 className="text-sm sm:text-base md:text-lg font-bold uppercase tracking-wide text-[#003B49]">
          {lang === 'es' 
            ? 'MIEMBROS DE LA RED INTERNACIONAL DE INVESTIGACIÓN E INNOVACIÓN EN HTLV' 
            : 'MEMBERS OF THE INTERNATIONAL HTLV RESEARCH & INNOVATION NETWORK'}
        </h3>
      </div>

      <div className="relative w-full overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_60px,_black_calc(100%-60px),transparent_100%)]">
        <div className="animate-marquee flex items-center gap-14 sm:gap-20 md:gap-24 py-3">
          {copies.map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex > 0 ? "true" : undefined}
              className="flex items-center gap-14 sm:gap-20 md:gap-24 shrink-0"
            >
              {memberLogos.map((item, idx) => (
                <div
                  key={`${copyIndex}-${idx}`}
                  className="flex items-center justify-center shrink-0 px-3"
                >
                  <img
                    src={item.src}
                    alt={copyIndex === 0 ? item.alt : ""}
                    className="h-14 sm:h-16 md:h-20 w-auto max-w-[200px] sm:max-w-[260px] object-contain"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Bloque separado de financiamiento */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600">
          {lang === 'es' ? 'Con el financiamiento de:' : 'Funded by:'}
        </span>
        <img
          src="/logos/concytec_prociencia.png"
          alt="CONCYTEC - PROCIENCIA - SINACTI II"
          className="h-11 sm:h-14 w-auto object-contain"
        />
      </div>
    </section>
  );
}
