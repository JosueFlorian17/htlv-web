"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '../../context/LanguageContext';

export default function Header() {
    const pathname = usePathname();
    const { lang, setLang } = useLanguage();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Cerrar menú móvil al cambiar de ruta
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    const isActive = (path) => {
        return pathname === path || pathname.startsWith(path + '/');
    };

    // Estructura de navegación depurada (sin secciones vacías "Estamos trabajando en esto")
    const menuStructure = [
        {
            title: lang === 'es' ? 'Acerca de la Red' : 'About the Network',
            href: '/about',
            basePath: '/about',
            items: [
                { label: lang === 'es' ? '¿Quiénes somos?' : 'Who we are', href: '/about' },
                { label: lang === 'es' ? 'Objetivos' : 'Objectives', href: '/about/objetivos' },
                { label: lang === 'es' ? 'Estructura y gobernanza' : 'Structure and governance', href: '/about/estructura' },
                { label: lang === 'es' ? 'Instituciones miembros' : 'Member institutions', href: '/about/miembros' },
                { label: lang === 'es' ? 'Financiamiento' : 'Funding', href: '/about/financiamiento' }
            ]
        },
        {
            title: 'HTLV',
            href: '/htlv',
            basePath: '/htlv',
            items: [
                { label: lang === 'es' ? '¿Qué es el HTLV?' : 'What is HTLV?', href: '/htlv' },
                { label: lang === 'es' ? 'Preguntas frecuentes' : 'Frequently Asked Questions', href: '/htlv/preguntas-frecuentes' }
            ]
        },
        {
            title: lang === 'es' ? 'Proyectos' : 'Projects',
            href: '/proyectos',
            basePath: '/proyectos',
            items: [
                { label: lang === 'es' ? 'Proyectos de investigación' : 'Research projects', href: '/proyectos' },
                { label: lang === 'es' ? 'Premios y reconocimientos' : 'Awards and recognitions', href: '/proyectos/premios' },
                { label: lang === 'es' ? 'Proyectos de Tesis' : 'Thesis Projects', href: '/proyectos/tesis' }
            ]
        },
        {
            title: lang === 'es' ? 'Profesionales de la salud' : 'Health Professionals',
            href: '/profesionales',
            basePath: '/profesionales',
            items: [
                { label: lang === 'es' ? 'Presentaciones y difusión' : 'Presentations & Outreach', href: '/profesionales' }
            ]
        },
        {
            title: lang === 'es' ? 'Pacientes' : 'Patients',
            href: '/pacientes',
            basePath: '/pacientes',
            items: [
                { label: lang === 'es' ? 'Preguntas frecuentes' : 'Frequently Asked Questions', href: '/pacientes' },
                { label: lang === 'es' ? 'Haz tu pregunta' : 'Ask your question', href: '/pacientes/orientacion' }
            ]
        },
        {
            title: lang === 'es' ? 'Publicaciones' : 'Publications',
            href: '/publicaciones',
            basePath: '/publicaciones',
            items: null
        },
        {
            title: lang === 'es' ? 'Contacto' : 'Contact',
            href: '/contact',
            basePath: '/contact',
            items: null
        }
    ];

    return (
        <header className={`fixed top-0 left-0 right-0 h-20 sm:h-24 w-full z-50 transition-all duration-200 ${
            isScrolled 
                ? 'bg-[#001D2C] shadow-xl border-b border-white/10' 
                : 'bg-[#002538] border-b border-white/10'
        }`}>
            <div className="w-full h-full flex items-center justify-between gap-2">
                
                {/* Logo Principal Oficial: ancho acotado para evitar solapamiento en 1280px–1536px */}
                <Link 
                    href="/" 
                    className="h-full bg-white px-2 sm:px-3 flex items-center justify-center shrink-0 border-r border-[#CBD5E1] shadow-xs hover:bg-slate-50 transition-colors py-1 max-w-[180px] sm:max-w-[215px] min-[1200px]:max-w-[230px] min-[1440px]:max-w-[265px] overflow-hidden" 
                    title={lang === 'es' ? "Ir al Inicio" : "Go to Home"}
                >
                    <img 
                        src={lang === 'es' ? "/logos/LogoRedHTLV_PNG_ES.png" : "/logos/LogoHTLVNetwork_PNG_EN.png"}
                        alt={lang === 'es' ? "Logo Oficial Red HTLV" : "Official International HTLV Research & Innovation Network Logo"}
                        className="h-[88%] w-auto max-w-full object-contain"
                    />
                </Link>

                {/* Contenedor de Navegación e Idioma a la derecha */}
                <div className="flex items-center justify-end gap-2 lg:gap-3 px-2 sm:px-4 min-[1200px]:px-5 flex-1 min-w-0">
                    
                    {/* Menú de Escritorio (visible desde 1200px sin colisionar con el logo) */}
                    <nav className="hidden min-[1200px]:flex items-center gap-0.5 min-[1440px]:gap-1 min-w-0">
                        {menuStructure.map((menu, idx) => {
                            const active = isActive(menu.basePath);
                            const hasItems = menu.items && menu.items.length > 0;

                            return (
                                <div 
                                    key={idx}
                                    className="relative group py-4 shrink-0"
                                >
                                    {hasItems ? (
                                        <button
                                            type="button"
                                            className={`px-1.5 min-[1360px]:px-2 min-[1440px]:px-2.5 py-2 rounded-lg text-[12.5px] min-[1360px]:text-[13.5px] min-[1440px]:text-[14.5px] font-semibold transition-colors flex items-center gap-0.5 cursor-default whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] ${
                                                active 
                                                    ? 'text-[#E5A400] bg-white/10' 
                                                    : 'text-white/90 hover:text-[#E5A400] hover:bg-white/5'
                                            }`}
                                        >
                                            <span className="whitespace-nowrap">{menu.title}</span>
                                            <span className="material-symbols-outlined text-[15px] transition-transform duration-150 group-hover:rotate-180 text-white/50 group-hover:text-[#E5A400]">
                                                expand_more
                                            </span>
                                        </button>
                                    ) : (
                                        <Link
                                            href={menu.href}
                                            className={`px-1.5 min-[1360px]:px-2 min-[1440px]:px-2.5 py-2 rounded-lg text-[12.5px] min-[1360px]:text-[13.5px] min-[1440px]:text-[14.5px] font-semibold transition-colors flex items-center gap-0.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] ${
                                                active 
                                                    ? 'text-[#E5A400] bg-white/10' 
                                                    : 'text-white/90 hover:text-[#E5A400] hover:bg-white/5'
                                            }`}
                                        >
                                            <span className="whitespace-nowrap">{menu.title}</span>
                                        </Link>
                                    )}

                                    {/* Desplegable al hacer Hover: sin título redundante repetido */}
                                    {hasItems && (
                                        <div className="absolute top-[84%] left-0 pt-2 hidden group-hover:block z-50">
                                            <div className="bg-[#001D2C] rounded-xl shadow-xl border border-white/10 py-1.5 min-w-[260px] animate-fadeIn">
                                                {menu.items.map((subItem, sIdx) => (
                                                    <Link
                                                        key={sIdx}
                                                        href={subItem.href}
                                                        className="block px-4 py-2 text-[14px] font-medium text-white/85 hover:bg-white/10 hover:text-[#E5A400] transition-colors focus-visible:outline-none focus-visible:bg-white/10"
                                                    >
                                                        {subItem.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    {/* Selector de Idiomas (ES / EN) */}
                    <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-white/20 rounded-full p-0.5 bg-white/5">
                            <button 
                                onClick={() => setLang('es')}
                                className={`px-2.5 py-1 rounded-full text-[12px] sm:text-[13px] font-bold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] ${
                                    lang === 'es' ? 'bg-[#E5A400] text-[#002538]' : 'text-white/70 hover:text-white'
                                }`}
                                aria-label="Español"
                            >
                                ES
                            </button>
                            <button 
                                onClick={() => setLang('en')}
                                className={`px-2.5 py-1 rounded-full text-[12px] sm:text-[13px] font-bold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400] ${
                                    lang === 'en' ? 'bg-[#E5A400] text-[#002538]' : 'text-white/70 hover:text-white'
                                }`}
                                aria-label="English"
                            >
                                EN
                            </button>
                        </div>

                        {/* Botón Móvil Hamburguesa */}
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="min-[1200px]:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A400]"
                            aria-label="Menú"
                        >
                            <span className="material-symbols-outlined text-2xl">
                                {isMobileMenuOpen ? 'close' : 'menu'}
                            </span>
                        </button>
                    </div>

                </div>

            </div>

            {/* Menú Desplegable Móvil y Tablets */}
            {isMobileMenuOpen && (
                <div className="min-[1200px]:hidden fixed inset-x-0 top-20 sm:top-24 bg-[#002538] border-b border-white/15 shadow-2xl py-6 px-6 z-50 max-h-[calc(100vh-88px)] overflow-y-auto">
                    <nav className="space-y-4">
                        {menuStructure.map((menu, idx) => (
                            <div key={idx} className="space-y-1">
                                {menu.items ? (
                                    <div className="font-bold text-base text-white py-1.5 border-b border-white/10 flex items-center justify-between">
                                        <span>{menu.title}</span>
                                        <span className="material-symbols-outlined text-sm text-[#E5A400]">expand_more</span>
                                    </div>
                                ) : (
                                    <Link
                                        href={menu.href}
                                        className="block font-bold text-base text-white hover:text-[#E5A400] py-1.5 border-b border-white/10"
                                    >
                                        {menu.title}
                                    </Link>
                                )}
                                {menu.items && (
                                    <div className="pl-3 space-y-1 pt-1">
                                        {menu.items.map((sub, sIdx) => (
                                             <Link
                                                 key={sIdx}
                                                 href={sub.href}
                                                 className="block text-sm font-medium text-white/80 hover:text-[#E5A400] py-1"
                                             >
                                                 • {sub.label}
                                             </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    );
}
