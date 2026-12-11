"use client";

import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';

export default function TerminosPage() {
  const { lang } = useLanguage();

  return (
    <main className="w-full bg-[#f8fafc] min-h-[calc(100vh-80px)] py-10 sm:py-14 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="pb-6 border-b-2 border-[#003B49]/15 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#087E8B]">
            {lang === 'es' ? 'Condiciones del Sitio Web' : 'Website Terms'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#003B49] tracking-tight">
            {lang === 'es' ? 'Términos de Uso' : 'Terms of Use'}
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '1. Naturaleza Informativa y Educativa' : '1. Informational & Educational Nature'}
            </h2>
            <p>
              {lang === 'es'
                ? 'El portal de la Red Internacional de Investigación e Innovación en HTLV (htlvnetwork.org) tiene fines exclusivamente científicos, académicos, informativos y educativos. Su contenido no constituye diagnóstico médico, prescripción terapéutica ni sustituye la atención de un profesional o establecimiento de salud.'
                : 'The International HTLV Research & Innovation Network portal (htlvnetwork.org) is provided solely for scientific, academic, informational, and educational purposes. Its content does not constitute medical diagnosis or treatment and does not replace care from a qualified health professional.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '2. Uso Adecuado de Canales de Contacto' : '2. Proper Use of Contact Channels'}
            </h2>
            <p>
              {lang === 'es'
                ? 'Los usuarios se comprometen a utilizar los formularios y canales de contacto de manera respetuosa y veraz, absteniéndose de remitir información clínica confidencial de terceros, documentos de identidad o solicitudes de atención médica de emergencia.'
                : 'Users agree to use contact forms and channels respectfully and truthfully, and to refrain from submitting confidential third-party clinical records, identification documents, or emergency medical requests.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '3. Propiedad Intelectual y Enlaces Externos' : '3. Intellectual Property & External Links'}
            </h2>
            <p>
              {lang === 'es'
                ? 'Los textos, materiales de difusión y compilaciones bibliográficas pertenecen a la Red HTLV o a sus respectivos autores y editoriales citadas. Los enlaces hacia revistas científicas o sitios de instituciones miembros se ofrecen como referencia académica.'
                : 'Texts, outreach materials, and bibliographic compilations belong to the Network or their respective cited authors and publishers. Links to scientific journals or member institution websites are provided as academic references.'}
            </p>
          </section>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs">
            <Link href="/privacidad" className="text-[#087E8B] font-bold hover:underline">
              {lang === 'es' ? 'Ver Política de Privacidad (Ley N° 29733)' : 'View Privacy Policy (Law N° 29733)'}
            </Link>
            <Link href="/" className="text-[#003B49] font-bold hover:underline">
              {lang === 'es' ? 'Volver al Inicio' : 'Back to Home'}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
