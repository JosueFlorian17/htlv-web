"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.message) return;
    try {
      await fetch('/api/guardar_consulta.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'Contacto desde Footer',
          nombre: formData.name || 'No especificado',
          email: formData.email,
          mensaje: formData.message
        })
      });
    } catch (err) {
      console.error('Error al enviar mensaje desde footer:', err);
    }
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setFormData({ name: '', email: '', message: '' });
    }, 3500);
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full relative mt-0 font-sans">
      
      {/* 1. FRANJA SUPERIOR BLANCA (Exacta a IRVA: fondo blanco con Contact y Our Location a la derecha) */}
      <div className="w-full bg-white border-t border-b border-slate-200 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-end items-start md:items-center gap-6 md:gap-12">
          
          {/* Bloque Contact */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg border-2 border-[#1E9CD7] flex items-center justify-center text-[#1E9CD7] bg-white shadow-xs">
              <span className="material-symbols-outlined text-2xl">mail</span>
            </div>
            <div className="text-left">
              <span className="block font-bold text-[#002538] text-sm leading-tight">
                {lang === 'es' ? 'Contacto' : 'Contact'}
              </span>
              <Link href="/contact" className="text-xs text-slate-500 hover:text-[#1E9CD7] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                {lang === 'es' ? 'Formulario oficial de contacto' : 'Use our Contact form'}
              </Link>
            </div>
          </div>

          {/* Separador diagonal sutil */}
          <div className="h-8 w-px bg-slate-300 rotate-12 hidden md:block"></div>

          {/* Bloque Our Location */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg border-2 border-[#1E9CD7] flex items-center justify-center text-[#1E9CD7] bg-white shadow-xs">
              <span className="material-symbols-outlined text-2xl">location_on</span>
            </div>
            <div className="text-left">
              <span className="block font-bold text-[#002538] text-sm leading-tight">
                {lang === 'es' ? 'Nuestra Sede' : 'Our Location'}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Av. Honorio Delgado 430, Universidad Peruana Cayetano Heredia, Lima, Perú
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. CUERPO AZUL NOCHE DEL FOOTER (Con la tarjeta Contact Us sobresaliendo hacia arriba) */}
      <div className="w-full bg-[#002538] text-white pt-6 pb-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* TARJETA CONTACT US CELESTE (Forma exacta: esquina sup-der curvada, esquinas rectas en el resto) */}
            <div className="lg:col-span-4 relative z-20 mt-2 lg:-mt-24">
              <div className="bg-[#1E9CD7] text-white p-6 sm:p-7 rounded-tl-none rounded-tr-[58px] rounded-bl-none rounded-br-none shadow-2xl space-y-4">
                
                {/* Ícono de sobre blanco idéntico a IRVA */}
                <div className="w-12 h-9 bg-white rounded-md flex items-center justify-center text-[#1E9CD7] shadow-sm">
                  <span className="material-symbols-outlined text-2xl">mail</span>
                </div>

                <h3 className="text-2xl font-bold tracking-tight text-white">
                  {lang === 'es' ? 'Contáctanos' : 'Contact Us'}
                </h3>

                {sent ? (
                  <div className="p-6 bg-white/20 text-center space-y-2 animate-fadeIn rounded-lg">
                    <span className="material-symbols-outlined text-4xl text-white">check_circle</span>
                    <p className="font-bold text-sm">
                      {lang === 'es' ? 'Mensaje enviado a la secretaría.' : 'Message sent to the secretariat.'}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                    <input
                      type="text"
                      placeholder={lang === 'es' ? "Nombre" : "Name"}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-none bg-[#EAEAEA] text-[#191c1e] text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/80"
                    />
                    <input
                      type="email"
                      required
                      placeholder={lang === 'es' ? "Correo Electrónico" : "Email Address"}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-none bg-[#EAEAEA] text-[#191c1e] text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/80"
                    />
                    <textarea
                      required
                      rows="4"
                      placeholder={lang === 'es' ? "Mensaje" : "Message"}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-none bg-[#EAEAEA] text-[#191c1e] text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/80 resize-none"
                    ></textarea>
                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="bg-[#0B3456] hover:bg-[#07253D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white text-white px-6 py-2 rounded-none text-sm font-bold transition-colors shadow-md cursor-pointer"
                      >
                        {lang === 'es' ? 'Enviar Mensaje' : 'Send Message'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* 3 COLUMNAS DE ENLACES */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm pt-4 lg:pt-2">
              
              {/* Columna 1: About Red HTLV */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-white tracking-tight">
                  {lang === 'es' ? 'Acerca de la Red' : 'About the Network'}
                </h4>
                <p className="text-white/80 leading-relaxed text-xs">
                  {lang === 'es'
                    ? 'La Red Internacional de Investigación e Innovación en HTLV reúne a instituciones peruanas e internacionales para fortalecer la investigación, la formación de capacidades y la innovación, contribuyendo a mejorar la prevención, el diagnóstico, el tratamiento y la atención del HTLV.'
                    : 'The International Research and Innovation Network on HTLV brings together Peruvian and international institutions to strengthen research, capacity building, and innovation, contributing to improved prevention, diagnosis, treatment, and care of HTLV.'}
                </p>
              </div>

              {/* Columna 2: Proyectos e Investigación */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-white tracking-tight">
                  {lang === 'es' ? 'Proyectos e Investigación' : 'Projects and Research'}
                </h4>
                <ul className="space-y-2.5 font-medium text-sm">
                  <li>
                    <Link href="/proyectos?tab=investigacion" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Proyectos de investigación' : 'Research projects'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/proyectos?tab=avances" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Resultados y avances' : 'Results and breakthroughs'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/proyectos?tab=tesistas" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Oportunidades' : 'Opportunities'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/publicaciones" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Publicaciones' : 'Publications'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/profesionales?tab=webinars" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Webinars' : 'Webinars'}</span>
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Columna 3: Red HTLV Institucional */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-white tracking-tight">
                  {lang === 'es' ? 'Red HTLV' : 'HTLV Network'}
                </h4>
                <ul className="space-y-2.5 font-medium text-sm">
                  <li>
                    <Link href="/about?tab=quienes-somos" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? '¿Quiénes somos?' : 'Who are we?'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/about?tab=objetivos" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Objetivos' : 'Objectives'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/about?tab=estructura" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Estructura y gobernanza' : 'Structure and governance'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/about?tab=miembros" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Instituciones miembros' : 'Member institutions'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/about?tab=financiamiento" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Financiamiento' : 'Funding'}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:text-[#1E9CD7] transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E9CD7] rounded-sm">
                      <span className="material-symbols-outlined text-base text-white/90">arrow_circle_right</span>
                      <span>{lang === 'es' ? 'Contacto' : 'Contact'}</span>
                    </Link>
                  </li>
                </ul>
              </div>

            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}