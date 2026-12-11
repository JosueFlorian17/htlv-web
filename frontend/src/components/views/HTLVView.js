"use client";

import { useState, useEffect, Suspense, memo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { useLanguage } from '../../context/LanguageContext';
import FaqSection from '../../components/faqs/FaqSection';
import worldGeo from '../../../public/world-110m.json';

// Clasificación de países por niveles de prevalencia según la evidencia epidemiológica
function getCountryColorAndInfo(countryName, lang) {
  // 1. Japón (hiperendémico en el suroeste: Kyushu, Okinawa)
  if (countryName === 'Japan') {
    return {
      fill: '#520B1F', // Vino muy oscuro
      badge: lang === 'es' ? 'Prevalencia muy alta (Suroeste)' : 'Very high prevalence (Southwest)',
      isEndemic: true,
    };
  }

  // 2. América del Sur - Cuenca amazónica, área andina y Brasil (alta prevalencia)
  if (['Peru', 'Brazil', 'Colombia', 'Bolivia', 'Guyana', 'Suriname'].includes(countryName)) {
    return {
      fill: '#681028', // Vino profundo
      badge: lang === 'es' ? 'Alta prevalencia' : 'High prevalence',
      isEndemic: true,
    };
  }

  // 3. América del Sur - Cono Sur y otras zonas con prevalencia moderada
  if (['Ecuador', 'Venezuela', 'Paraguay', 'Argentina', 'Chile', 'Uruguay'].includes(countryName)) {
    return {
      fill: '#C2829F', // Rosa / malva suave
      badge: lang === 'es' ? 'Prevalencia moderada / focal' : 'Moderate / focal prevalence',
      isEndemic: true,
    };
  }

  // 4. El Caribe (islas caribeñas de alta prevalencia)
  if (['Cuba', 'Dominican Rep.', 'Haiti', 'Jamaica', 'Trinidad and Tobago', 'Puerto Rico', 'Bahamas'].includes(countryName)) {
    return {
      fill: '#8A2748', // Vino rojizo intermedio
      badge: lang === 'es' ? 'Alta prevalencia' : 'High prevalence',
      isEndemic: true,
    };
  }

  // 5. África subsahariana y ecuatorial
  if ([
    'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cameroon', 'Central African Rep.', 'Chad', 'Congo', "Côte d'Ivoire",
    'Dem. Rep. Congo', 'Eq. Guinea', 'Eritrea', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya',
    'Lesotho', 'Liberia', 'Madagascar', 'Malawi', 'Mali', 'Mauritania', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda',
    'S. Sudan', 'Senegal', 'Sierra Leone', 'Somalia', 'South Africa', 'Sudan', 'Tanzania', 'Togo', 'Uganda', 'Zambia', 'Zimbabwe', 'eSwatini'
  ].includes(countryName)) {
    return {
      fill: '#9E4D6E', // Vino rosado medio
      badge: lang === 'es' ? 'Alta prevalencia' : 'High prevalence',
      isEndemic: true,
    };
  }

  // 6. Australia (alta prevalencia focal en comunidades indígenas de la región central)
  if (countryName === 'Australia') {
    return {
      fill: '#A35375', // Malva / rosa medio
      badge: lang === 'es' ? 'Alta prevalencia focal (Centro)' : 'High focal prevalence (Central)',
      isEndemic: true,
    };
  }

  // 7. Irán (foco endémico en la provincia de Jorasán / Mashhad)
  if (countryName === 'Iran') {
    return {
      fill: '#B56586', // Malva rosado
      badge: lang === 'es' ? 'Foco endémico regional (Norte/Noreste)' : 'Regional endemic focus (North/Northeast)',
      isEndemic: true,
    };
  }

  // Países de muy baja prevalencia / no endémicos
  return {
    fill: '#E2E8F0', // Gris suave
    badge: null,
    isEndemic: false,
  };
}

const WorldMapComponent = memo(function WorldMapComponent({ lang }) {
  const [position, setPosition] = useState({ coordinates: [10, 0], zoom: 1 });
  const [tooltip, setTooltip] = useState(null);

  const handleZoomIn = () => {
    if (position.zoom >= 4) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom * 1.5 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition((pos) => ({ ...pos, zoom: Math.max(1, pos.zoom / 1.5) }));
  };

  const handleReset = () => {
    setPosition({ coordinates: [10, 0], zoom: 1 });
  };

  const handleMoveEnd = (newPosition) => {
    setPosition(newPosition);
  };

  return (
    <div className="relative w-full select-none">
      <div className="w-full bg-[#E8F4FA] rounded-xl overflow-hidden border border-slate-200">
        <ComposableMap
          projection="geoEqualEarth"
          projectionConfig={{
            scale: 155,
            center: [10, 0],
          }}
          width={800}
          height={420}
          className="w-full h-auto block"
        >
          <ZoomableGroup
            zoom={position.zoom}
            center={position.coordinates}
            onMoveEnd={handleMoveEnd}
            minZoom={1}
            maxZoom={4.5}
          >
            <Geographies geography={worldGeo}>
              {({ geographies }) =>
                geographies
                  .filter((geo) => geo.properties.name !== 'Antarctica')
                  .map((geo) => {
                    const countryName = geo.properties.name;
                    const { fill, badge, isEndemic } = getCountryColorAndInfo(countryName, lang);

                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={fill}
                        stroke="#FFFFFF"
                        strokeWidth={0.5}
                        className="transition-opacity hover:opacity-80 focus:outline-none cursor-pointer"
                        style={{
                          fill: fill,
                          outline: 'none',
                        }}
                        onMouseEnter={() => {
                          setTooltip({ name: countryName, badge, isEndemic });
                        }}
                        onMouseLeave={() => {
                          setTooltip(null);
                        }}
                      />
                    );
                  })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Controles de Zoom interactivo (+, -, Reset) */}
      <div className="absolute bottom-3 right-3 flex flex-col bg-white/95 backdrop-blur-xs rounded-lg shadow-md border border-slate-200 overflow-hidden z-10">
        <button
          type="button"
          onClick={handleZoomIn}
          title={lang === 'es' ? 'Acercar mapa' : 'Zoom in'}
          className="p-1.5 hover:bg-slate-100 text-slate-700 transition-colors border-b border-slate-200 flex items-center justify-center cursor-pointer"
          aria-label={lang === 'es' ? 'Acercar mapa' : 'Zoom in'}
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title={lang === 'es' ? 'Alejar mapa' : 'Zoom out'}
          className="p-1.5 hover:bg-slate-100 text-slate-700 transition-colors border-b border-slate-200 flex items-center justify-center cursor-pointer"
          aria-label={lang === 'es' ? 'Alejar mapa' : 'Zoom out'}
        >
          <span className="material-symbols-outlined text-[18px]">remove</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          title={lang === 'es' ? 'Restablecer vista' : 'Reset view'}
          className="p-1.5 hover:bg-slate-100 text-slate-700 transition-colors flex items-center justify-center cursor-pointer text-xs font-bold"
          aria-label={lang === 'es' ? 'Restablecer vista' : 'Reset view'}
        >
          <span className="material-symbols-outlined text-[16px]">restart_alt</span>
        </button>
      </div>

      {/* Indicador de ayuda para zoom/arrastre */}
      <div className="absolute bottom-3 left-3 bg-[#001D2C]/80 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded shadow-xs pointer-events-none">
        {lang === 'es' ? 'Arrastra o usa +/- para zoom' : 'Drag or use +/- to zoom'}
      </div>

      {/* Tooltip con nombre de país y nivel de prevalencia */}
      {tooltip && (
        <div className="absolute top-2 left-2 bg-[#001D2C]/95 text-white text-[11px] font-medium px-2.5 py-1.5 rounded shadow-lg pointer-events-none transition-opacity z-20 max-w-xs">
          <div className="font-bold text-white">{tooltip.name}</div>
          {tooltip.badge && (
            <div className="text-[#E5A400] text-[10px] font-semibold mt-0.5">
              {tooltip.badge}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

function HTLVContent({ defaultTab = 'que-es' }) {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabFromUrl = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(
    tabFromUrl && ['que-es', 'faqs'].includes(tabFromUrl) ? tabFromUrl : defaultTab
  );

  useEffect(() => {
    if (tabFromUrl && ['que-es', 'faqs'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = activeTab === 'faqs'
        ? (lang === 'es' ? 'Preguntas Frecuentes sobre HTLV-1 | Red HTLV' : 'HTLV-1 Frequently Asked Questions | International HTLV Research & Innovation Network')
        : (lang === 'es' ? 'Conoce el HTLV-1 | Red HTLV' : 'Learn about HTLV-1 | International HTLV Research & Innovation Network');
    }
  }, [activeTab, lang]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const scrollToInfo = () => {
    const el = document.getElementById('info-que-es');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="w-full bg-slate-50 min-h-[calc(100vh-80px)] text-slate-900 flex flex-col justify-between">

      {/* 1. PESTAÑA: ¿QUÉ ES EL HTLV-1? */}
      {activeTab === 'que-es' && (
        <div className="animate-fadeIn text-slate-800">

          {/* ═══════════════════════════════════════════════════════════
              HERO BANNER — fondo oscuro, virus derecha, título HTLV-1
          ════════════════════════════════════════════════════════════ */}
          <section className="relative w-full overflow-hidden bg-gradient-to-r from-[#001D2C] via-[#02323c] to-[#001a24] text-white min-h-[200px] sm:min-h-[240px] flex items-center px-8 sm:px-12 md:px-16 py-10">
            {/* Virus 3D background — right side */}
            <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden pointer-events-none">
              <img
                src="/htlv_hero_virus.jpg"
                alt="HTLV-1 3D Virion"
                className="h-full w-full object-cover object-left"
              />
            </div>
            {/* Left-to-right gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#001D2C] via-[#001D2C]/85 to-transparent pointer-events-none" />

            {/* Content */}
            <div className="relative z-10 max-w-lg space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                {lang === 'es' ? 'Conoce el HTLV-1' : 'Learn about HTLV-1'}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {lang === 'es'
                  ? 'Un retrovirus que puede causar cáncer y enfermedades neurológicas en las personas infectadas.'
                  : 'A retrovirus that can cause cancer and neurological diseases in infected individuals.'}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={scrollToInfo}
                  className="inline-flex items-center gap-2 bg-[#A10D3A] hover:bg-[#850A2F] text-white text-sm font-bold px-5 py-2.5 rounded-full shadow-md transition-colors cursor-pointer"
                >
                  <span>{lang === 'es' ? 'Conoce más sobre el HTLV-1' : 'Learn more about HTLV-1'}</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>

          <div id="info-que-es" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">

            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 1: ¿QUÉ ES EL HTLV-1?
                Layout: 2 columnas — texto descriptivo | 2 tarjetas flotantes
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6 lg:gap-8 items-center">

                  {/* Col 1: Título con barra amarilla + Texto */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1 h-7 bg-[#E5A400] rounded-sm shrink-0" />
                      <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                        {lang === 'es' ? '¿Qué es el HTLV-1?' : 'What is HTLV-1?'}
                      </h2>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {lang === 'es'
                        ? 'El virus linfotrópico de células T humanas tipo 1 (HTLV-1) es un retrovirus que incorpora su material genético al ADN de las células del organismo y puede causar diversas enfermedades, incluyendo cáncer y afecciones neurológicas.'
                        : 'Human T-cell lymphotropic virus type 1 (HTLV-1) is a retrovirus that integrates its genetic material into the DNA of the host organism\'s cells and can cause various diseases, including cancer and neurological disorders.'}
                    </p>
                  </div>

                  {/* Col 2: Dos tarjetas flotantes — Retrovirus y Células T */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tarjeta Retrovirus */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center text-center space-y-2.5 shadow-sm">
                      <span className="material-symbols-outlined text-[#087E8B] text-4xl">biotech</span>
                      <h4 className="font-bold text-[#003B49] text-sm">
                        {lang === 'es' ? 'Retrovirus' : 'Retrovirus'}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {lang === 'es'
                          ? 'Incorpora su material genético al ADN de las células del organismo.'
                          : 'Integrates its genetic material into the DNA of the host cells.'}
                      </p>
                    </div>

                    {/* Tarjeta Células T */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center text-center space-y-2.5 shadow-sm">
                      <span className="material-symbols-outlined text-[#A10D3A] text-4xl">bubble_chart</span>
                      <h4 className="font-bold text-[#003B49] text-sm">
                        {lang === 'es' ? 'Células T' : 'T Cells'}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {lang === 'es'
                          ? 'Infecta principalmente a las células T, un tipo de célula del sistema inmunitario.'
                          : 'Primarily infects T cells, a key component of the immune system.'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 2: ¿QUÉ TAN FRECUENTE ES EL HTLV-1?
                Layout: fondo azul-gris claro, izq=texto+stats, der=mapa SVG detallado+leyenda
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-[#EDF4F7] rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 lg:gap-8 items-center">

                {/* Columna izquierda: título + párrafo + métricas */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-1 h-7 bg-[#A10D3A] rounded-sm shrink-0" />
                    <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                      {lang === 'es' ? '¿Qué tan frecuente es el HTLV-1?' : 'How common is HTLV-1?'}
                    </h2>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {lang === 'es'
                      ? 'El HTLV-1 está presente en diversas regiones del mundo. Se estima que entre 5 y 20 millones de personas viven con esta infección, aunque su frecuencia varía considerablemente entre las distintas poblaciones.'
                      : 'HTLV-1 is present in diverse regions worldwide. An estimated 5 to 20 million people live with this infection, although frequency varies considerably among different populations.'}
                  </p>

                  <p className="text-sm text-slate-700 leading-relaxed font-normal">
                    {lang === 'es'
                      ? 'Por ejemplo, en América del Norte la prevalencia en la población general es menor al 1 %. En cambio, en determinadas áreas focales o comunidades de Japón, África, América del Sur (incluido el Perú), Australia, Irán y el Caribe el HTLV-1 es endémico y presenta tasas mayores; sin embargo, su distribución no es uniforme dentro de cada país ni supera el 30 % de manera generalizada.'
                      : 'For example, in North America, prevalence in the general population is less than 1%. In contrast, in specific focal areas or communities of Japan, Africa, South America (including Peru), Australia, Iran, and the Caribbean, HTLV-1 is endemic with higher rates; however, distribution is not uniform within any country and high local rates are not generalized across entire regions.'}
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {/* Stat 1 */}
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-[#A10D3A] text-3xl shrink-0">group</span>
                      <div>
                        <div className="font-extrabold text-[#003B49] text-base leading-tight">
                          5 – 20 {lang === 'es' ? 'millones' : 'million'}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                          {lang === 'es'
                            ? 'Personas que viven con HTLV-1 en el mundo.'
                            : 'People living with HTLV-1 worldwide.'}
                        </div>
                      </div>
                    </div>

                    {/* Stat 2 */}
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-[#A10D3A] text-3xl shrink-0">bar_chart</span>
                      <div>
                        <div className="font-extrabold text-[#003B49] text-base leading-tight">
                          &lt; 1 %
                        </div>
                        <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                          {lang === 'es'
                            ? 'Prevalencia en la población general de América del Norte.'
                            : 'Prevalence in the general North American population.'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna derecha: Mapa Mundial Detallado (react-simple-maps) con zoom + Leyenda con colores exactos */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                    
                    {/* Mapa mundial detallado interactivo */}
                    <div className="flex-1 w-full min-w-0">
                      <WorldMapComponent lang={lang} />
                    </div>

                    {/* Leyenda con colores específicos para cada región */}
                    <div className="shrink-0 w-full sm:w-44 space-y-2">
                      <h4 className="font-bold text-xs text-[#003B49] leading-snug">
                        {lang === 'es'
                          ? 'Principales regiones con mayor prevalencia'
                          : 'Main regions with higher prevalence'}
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {[
                          { name: lang === 'es' ? 'Japón' : 'Japan', color: '#520B1F' },
                          { name: lang === 'es' ? 'África' : 'Africa', color: '#9E4D6E' },
                          { name: lang === 'es' ? 'América del Sur' : 'South America', color: '#681028' },
                          { name: lang === 'es' ? 'El Caribe' : 'The Caribbean', color: '#8A2748' },
                          { name: lang === 'es' ? 'Australia' : 'Australia', color: '#A35375' },
                          { name: lang === 'es' ? 'Irán' : 'Iran', color: '#B56586' },
                        ].map(({ name, color }) => (
                          <li key={name} className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                              style={{ backgroundColor: color }}
                            />
                            <span>{name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Nota aclaratoria */}
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 leading-relaxed italic">
                    {lang === 'es'
                      ? 'La prevalencia de HTLV-1 no es uniforme dentro de un mismo país o región. Algunas localidades pueden presentar tasas de infección muy elevadas, mientras que otras zonas del mismo territorio pueden tener una prevalencia considerablemente menor.'
                      : 'HTLV-1 prevalence is not uniform within a single country or region. Certain localities can present very elevated infection rates, while other areas may have considerably lower prevalence.'}
                  </p>
                </div>

              </div>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 3: SÍNTOMAS Y MANIFESTACIONES CLÍNICAS
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-7 bg-[#087E8B] rounded-sm shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                  {lang === 'es' ? 'Síntomas y manifestaciones clínicas' : 'Symptoms and Clinical Manifestations'}
                </h2>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === 'es'
                  ? 'La mayoría de las personas infectadas por HTLV-1 no presenta síntomas. Sin embargo, algunas pueden desarrollar enfermedades asociadas al virus varias décadas después de la infección, principalmente leucemia/linfoma de células T del adulto (ATL/ATLL) y mielopatía asociada al HTLV-1/paraparesia espástica tropical (HAM/TSP).'
                  : 'Most people infected with HTLV-1 do not develop symptoms. However, some individuals may develop virus-associated diseases several decades after infection, primarily adult T-cell leukemia/lymphoma (ATL/ATLL) and HTLV-1-associated myelopathy/tropical spastic paraparesis (HAM/TSP).'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta ATL */}
                <div className="bg-[#FAF7F8] p-5 rounded-xl border border-rose-100 space-y-4">
                  <div>
                    <span className="px-3 py-1.5 rounded-full bg-[#FCE7F3] text-[#A10D3A] font-bold text-xs uppercase tracking-wide inline-block">
                      {lang === 'es' ? 'Síntomas de ATL / ATLL' : 'Symptoms of ATL / ATLL'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                    {[
                      lang === 'es' ? 'Fatiga' : 'Fatigue',
                      lang === 'es' ? 'Erupciones cutáneas' : 'Skin rashes',
                      lang === 'es' ? 'Ganglios inflamados' : 'Swollen lymph nodes',
                      lang === 'es' ? 'Estreñimiento' : 'Constipation',
                      lang === 'es' ? 'Confusión' : 'Confusion',
                      lang === 'es' ? 'Dolor óseo' : 'Bone pain',
                    ].map((s) => (
                      <div key={s} className="bg-white p-2.5 rounded-lg border border-slate-200/60 shadow-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#A10D3A] text-sm">check_circle</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tarjeta HAM/TSP */}
                <div className="bg-[#FAF8F5] p-5 rounded-xl border border-amber-100 space-y-4">
                  <div>
                    <span className="px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-bold text-xs uppercase tracking-wide inline-block">
                      {lang === 'es' ? 'Síntomas de HAM / TSP' : 'Symptoms of HAM / TSP'}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-700">
                    {[
                      lang === 'es' ? 'Debilidad o rigidez progresiva en piernas' : 'Progressive leg weakness or stiffness',
                      lang === 'es' ? 'Dolor de espalda' : 'Back pain',
                      lang === 'es' ? 'Incontinencia urinaria' : 'Urinary incontinence',
                      lang === 'es' ? 'Entumecimiento u hormigueo (neuropatía)' : 'Numbness or tingling (neuropathy)',
                    ].map((s) => (
                      <div key={s} className="bg-white p-2.5 rounded-lg border border-slate-200/60 shadow-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#B45309] text-sm shrink-0">check_circle</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 4: ENFERMEDADES ASOCIADAS (3 grupos según Gotuzzo et al., 2010)
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-7 bg-[#003B49] rounded-sm shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                  {lang === 'es' ? '¿Qué enfermedades están asociadas al HTLV-1?' : 'What diseases are associated with HTLV-1?'}
                </h2>
              </div>

              <div className="p-4 rounded-xl bg-[#EAF4F7] border border-[#D5E8EE] flex items-center gap-3">
                <span className="material-symbols-outlined text-[#087E8B] text-2xl shrink-0">info</span>
                <p className="text-sm text-slate-800 leading-relaxed font-medium">
                  {lang === 'es'
                    ? 'Aunque la mayoría de personas portadoras permanece asintomática, las complicaciones clínicas asociadas al HTLV-1 se dividen en tres grandes grupos: neoplasias, complicaciones inflamatorias y complicaciones infecciosas.'
                    : 'Although most carriers remain asymptomatic, clinical conditions associated with HTLV-1 are grouped into three main categories: neoplasms, inflammatory complications, and infectious complications.'}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Grupo 1: Neoplasias */}
                <div className="bg-[#FAF7F8] p-5 rounded-xl border border-rose-200/80 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#FCE7F3] text-[#A10D3A] font-bold text-[11px] uppercase tracking-wide">
                        {lang === 'es' ? '1. Neoplasias' : '1. Neoplasms'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#003B49] leading-snug">
                      {lang === 'es'
                        ? 'Leucemia/linfoma de células T del adulto (ATL/ATLL)'
                        : 'Adult T-cell leukemia/lymphoma (ATL/ATLL)'}
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {lang === 'es'
                        ? 'Neoplasia maligna de los linfocitos T maduros asociada a la infección por HTLV-1 (aproximadamente 5 % de riesgo a lo largo de la vida). Presenta cuatro subtipos clínicos:'
                        : 'Malignancy of mature T lymphocytes associated with HTLV-1 infection (approx. 5% lifetime risk). It is classified into four clinical subtypes:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        lang === 'es' ? 'Agudo' : 'Acute',
                        lang === 'es' ? 'Linfomatoso' : 'Lymphomatous',
                        lang === 'es' ? 'Crónico' : 'Chronic',
                        lang === 'es' ? 'Latente (Smoldering)' : 'Smoldering',
                      ].map((t) => (
                        <span key={t} className="px-2.5 py-1 rounded-md bg-white border border-rose-200 text-xs font-bold text-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Grupo 2: Complicaciones inflamatorias */}
                <div className="bg-[#FAF8F5] p-5 rounded-xl border border-amber-200/80 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] font-bold text-[11px] uppercase tracking-wide">
                        {lang === 'es' ? '2. Complicaciones inflamatorias' : '2. Inflammatory complications'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#003B49] leading-snug">
                      {lang === 'es'
                        ? 'HAM/TSP, uveítis y otras entidades inflamatorias'
                        : 'HAM/TSP, uveitis, and other inflammatory entities'}
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {lang === 'es'
                        ? 'Enfermedades mediadas por la respuesta inmunitaria crónica frente al virus:'
                        : 'Conditions mediated by chronic immune-inflammatory responses to the virus:'}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {[
                        lang === 'es' ? 'Mielopatía asociada al HTLV-1 / Paraparesia Espástica Tropical (HAM/TSP)' : 'HTLV-1-associated myelopathy / Tropical Spastic Paraparesis (HAM/TSP)',
                        lang === 'es' ? 'Uveítis asociada al HTLV-1 (HU/HAU)' : 'HTLV-1-associated uveitis (HU/HAU)',
                        lang === 'es' ? 'Dermatitis infectiva' : 'Infective dermatitis',
                        lang === 'es' ? 'Síndrome de Sjögren, polimiositis y artropatías' : 'Sjögren\'s syndrome, polymyositis, and arthropathies',
                        lang === 'es' ? 'Neumopatía inflamatoria / bronquiectasias' : 'Inflammatory lung disease / bronchiectasis',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[#B45309] text-sm shrink-0 mt-0.5">arrow_right</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Grupo 3: Complicaciones infecciosas */}
                <div className="bg-[#F4F9FB] p-5 rounded-xl border border-cyan-200/80 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] font-bold text-[11px] uppercase tracking-wide">
                        {lang === 'es' ? '3. Complicaciones infecciosas' : '3. Infectious complications'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#003B49] leading-snug">
                      {lang === 'es'
                        ? 'Coinfecciones e infecciones oportunistas o severas'
                        : 'Coinfections and severe or opportunistic infections'}
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {lang === 'es'
                        ? 'Alteraciones de la inmunidad celular asociadas a mayor frecuencia o severidad de infecciones:'
                        : 'Cell-mediated immune dysregulation linked to increased frequency or severity of infections:'}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {[
                        lang === 'es' ? 'Estrongiloidiasis severa / hiperinfección por Strongyloides stercoralis' : 'Severe strongyloidiasis / Strongyloides stercoralis hyperinfection',
                        lang === 'es' ? 'Sarna costrosa (sarna noruega)' : 'Crusted (Norwegian) scabies',
                        lang === 'es' ? 'Tuberculosis (mayor susceptibilidad y formas severas)' : 'Tuberculosis (increased susceptibility and severe forms)',
                        lang === 'es' ? 'Paracoccidioidomicosis y micosis cutáneas (onicomicosis)' : 'Paracoccidioidomycosis and cutaneous mycoses (onychomycosis)',
                        lang === 'es' ? 'Herpes zóster' : 'Herpes zoster',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[#087E8B] text-sm shrink-0 mt-0.5">arrow_right</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Referencia bibliográfica sugerida */}
              <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                <strong className="font-semibold text-slate-700">
                  {lang === 'es' ? 'Referencia: ' : 'Reference: '}
                </strong>
                Gotuzzo Herencia E, González Lagos E, Verdonck Bosteels K, Mayer Arispe E, Ita Nagy F, Clark Leza D. Veinte años de investigación sobre HTLV-1 y sus complicaciones médicas en el Perú: perspectivas generales. Acta Med Peru. 2010;27(3):196-203.
              </p>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 5: ¿CÓMO CAUSA ENFERMEDADES EL HTLV-1?
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-7 bg-[#E5A400] rounded-sm shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                  {lang === 'es' ? '¿Cómo causa enfermedades el HTLV-1?' : 'How does HTLV-1 cause diseases?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    step: 1,
                    icon: 'coronavirus',
                    color: '#087E8B',
                    title: lang === 'es' ? 'Ingreso celular' : 'Cellular entry',
                    text: lang === 'es'
                      ? 'Infecta principalmente los linfocitos T CD4+ del sistema inmunitario.'
                      : 'Primarily enters and infects CD4+ T lymphocytes of the immune system.',
                  },
                  {
                    step: 2,
                    icon: 'change_circle',
                    color: '#087E8B',
                    title: lang === 'es' ? 'Transcripción inversa' : 'Reverse transcription',
                    text: lang === 'es'
                      ? 'Transforma su ARN viral en ADN dentro de la célula infectada.'
                      : 'Converts its viral genomic RNA into DNA within the host cell.',
                  },
                  {
                    step: 3,
                    icon: 'dna',
                    color: '#087E8B',
                    title: lang === 'es' ? 'Integración proviral' : 'Proviral integration',
                    text: lang === 'es'
                      ? 'Incorpora el ADN viral (provirus) de manera permanente al ADN celular.'
                      : 'Integrates viral DNA (provirus) permanently into host cell chromosomes.',
                  },
                  {
                    step: 4,
                    icon: 'warning',
                    color: '#A10D3A',
                    title: lang === 'es' ? 'Proliferación o daño' : 'Proliferation or injury',
                    text: lang === 'es'
                      ? 'Tras décadas, puede inducir proliferación anormal (ATL) o daño nervioso (HAM/TSP).'
                      : 'After decades, can cause abnormal proliferation (ATL) or neuroinflammation (HAM/TSP).',
                  },
                ].map(({ step, icon, color, title, text }) => (
                  <div key={step} className="bg-[#EAF4F7] p-5 rounded-xl border border-[#D5E8EE] flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="w-7 h-7 rounded-full text-white font-black text-xs flex items-center justify-center"
                        style={{ backgroundColor: color }}
                      >
                        {step}
                      </span>
                      <span className="material-symbols-outlined text-xl" style={{ color }}>
                        {icon}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#003B49]">{title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 6: ¿CÓMO SE TRANSMITE EL HTLV-1? (Vertical y Horizontal)
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-7 bg-[#A10D3A] rounded-sm shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                  {lang === 'es' ? '¿Cómo se transmite el HTLV-1?' : 'How is HTLV-1 transmitted?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Grupo 1: Transmisión Vertical */}
                <div className="bg-[#FAF7F8] p-5 sm:p-6 rounded-xl border border-rose-200/80 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-rose-200/60 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#A10D3A] text-2xl">child_care</span>
                      <h3 className="text-base font-bold text-[#003B49]">
                        {lang === 'es' ? 'Transmisión vertical (madre a hijo)' : 'Vertical transmission (mother-to-child)'}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        icon: 'breastfeeding',
                        badge: lang === 'es' ? 'Vía principal' : 'Primary route',
                        badgeClass: 'bg-[#A10D3A] text-white',
                        title: lang === 'es' ? 'Lactancia materna' : 'Breastfeeding',
                        text: lang === 'es'
                          ? 'Es la vía más importante de transmisión vertical. La leche materna contiene células infectadas y el riesgo aumenta cuanto mayor es la duración de la lactancia.'
                          : 'The most important route of vertical transmission. Breast milk contains infected cells, and transmission risk increases with longer breastfeeding duration.',
                      },
                      {
                        icon: 'pregnant_woman',
                        badge: lang === 'es' ? 'Establecida' : 'Established',
                        badgeClass: 'bg-white text-[#003B49] border border-slate-300',
                        title: lang === 'es' ? 'Transmisión transplacentaria (intrauterina)' : 'Transplacental (in utero) transmission',
                        text: lang === 'es'
                          ? 'Está establecida como posible durante el embarazo, aunque es mucho menos frecuente que la transmisión por lactancia materna.'
                          : 'Established as a possible route during pregnancy, although much less frequent than transmission through breastfeeding.',
                      },
                      {
                        icon: 'medical_services',
                        badge: lang === 'es' ? 'En debate' : 'Under debate',
                        badgeClass: 'bg-amber-100 text-[#92400E]',
                        title: lang === 'es' ? 'Durante el parto' : 'During childbirth (perinatal)',
                        text: lang === 'es'
                          ? 'La magnitud y mecanismos de la transmisión intraparto continúan en debate científico.'
                          : 'The magnitude and exact mechanisms of intrapartum transmission remain under scientific debate.',
                      },
                    ].map(({ icon, badge, badgeClass, title, text }) => (
                      <div key={title} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#A10D3A] text-xl">{icon}</span>
                            <h4 className="font-bold text-sm text-[#003B49]">{title}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0 ${badgeClass}`}>
                            {badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grupo 2: Transmisión Horizontal */}
                <div className="bg-[#FAF8F5] p-5 sm:p-6 rounded-xl border border-amber-200/80 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#B45309] text-2xl">people</span>
                      <h3 className="text-base font-bold text-[#003B49]">
                        {lang === 'es' ? 'Transmisión horizontal' : 'Horizontal transmission'}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        icon: 'favorite',
                        title: lang === 'es' ? 'Transmisión sexual' : 'Sexual transmission',
                        text: lang === 'es'
                          ? 'Mediante relaciones sexuales vaginales, anales u orales sin preservativo.'
                          : 'Through unprotected vaginal, anal, or oral sexual relations.',
                      },
                      {
                        icon: 'vaccines',
                        title: lang === 'es' ? 'Agujas o jeringas contaminadas' : 'Contaminated needles or syringes',
                        text: lang === 'es'
                          ? 'Por compartir agujas, jeringas u otros objetos punzocortantes con restos de sangre infectada.'
                          : 'By sharing contaminated needles, syringes, or sharp objects with traces of infected blood.',
                      },
                      {
                        icon: 'local_hospital',
                        title: lang === 'es' ? 'Transfusiones sanguíneas y trasplantes' : 'Blood transfusions and transplants',
                        text: lang === 'es'
                          ? 'Al recibir sangre o tejidos con células infectadas. En el Perú se realiza tamizaje obligatorio de HTLV-1/2 en donadores de sangre desde 1997, lo cual reduce significativamente este riesgo; sin embargo, no en todos los países se realiza este tamizaje.'
                          : 'Through blood or tissue containing infected cells. In Peru, mandatory HTLV-1/2 screening of blood donors has been performed since 1997, significantly reducing this risk; however, universal blood screening is not yet implemented in all countries.',
                      },
                    ].map(({ icon, title, text }) => (
                      <div key={title} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#B45309] text-xl">{icon}</span>
                          <h4 className="font-bold text-sm text-[#003B49]">{title}</h4>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>


            {/* ═══════════════════════════════════════════════════════════
                SECCIÓN 7: FACTORES DE RIESGO
            ════════════════════════════════════════════════════════════ */}
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-7 bg-[#087E8B] rounded-sm shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[#003B49]">
                  {lang === 'es' ? '¿Cuáles son los factores de riesgo?' : 'What are the risk factors?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: lang === 'es' ? 'Lactancia materna prolongada' : 'Prolonged breastfeeding',
                    text: lang === 'es'
                      ? 'Haber recibido leche materna de forma prolongada de una madre portadora de HTLV-1.'
                      : 'Having been breastfed for a prolonged period by a mother carrying HTLV-1.',
                  },
                  {
                    title: lang === 'es' ? 'Relaciones sexuales sin protección' : 'Unprotected sexual intercourse',
                    text: lang === 'es'
                      ? 'Mantener relaciones sexuales sin uso de preservativo con una persona portadora del virus.'
                      : 'Having condomless sexual intercourse with a person carrying the virus.',
                  },
                  {
                    title: lang === 'es' ? 'Tener un familiar con HTLV-1' : 'Having a family member with HTLV-1',
                    text: lang === 'es'
                      ? 'Contar con madre, pareja o familiar cercano con diagnóstico confirmado de HTLV-1.'
                      : 'Having a mother, partner, or close family member with a confirmed HTLV-1 diagnosis.',
                  },
                  {
                    title: lang === 'es' ? 'Uso de drogas inyectables' : 'Injection drug use',
                    text: lang === 'es'
                      ? 'El uso de drogas inyectables y el intercambio de agujas o jeringas contaminadas.'
                      : 'Use of injection drugs and sharing needles or contaminated equipment.',
                  },
                  {
                    title: lang === 'es' ? 'Origen o residencia en zona endémica' : 'Endemic origin or residence',
                    text: lang === 'es'
                      ? 'Haber nacido o vivir en una región donde la prevalencia de HTLV-1 es elevada.'
                      : 'Being born or residing in a geographical area with elevated HTLV-1 prevalence.',
                  },
                ].map(({ title, text }) => (
                  <div key={title} className="bg-[#EAF4F7] p-5 rounded-xl border border-[#D5E8EE] flex items-start gap-3.5">
                    <span className="material-symbols-outlined text-[#087E8B] text-2xl shrink-0 mt-0.5">check_box</span>
                    <div>
                      <h4 className="font-bold text-sm text-[#003B49]">{title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>
      )}

      {/* 2. PESTAÑA: PREGUNTAS FRECUENTES */}
      {activeTab === 'faqs' && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <FaqSection lang={lang} />
        </div>
      )}

    </main>
  );
}

export default function HTLVPageView({ defaultTab = 'que-es' }) {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center font-bold text-[#003B49]">Cargando...</div>}>
      <HTLVContent defaultTab={defaultTab} />
    </Suspense>
  );
}
