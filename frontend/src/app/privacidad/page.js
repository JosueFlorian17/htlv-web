"use client";

import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';

export default function PrivacidadPage() {
  const { lang } = useLanguage();

  return (
    <main className="w-full bg-[#f8fafc] min-h-[calc(100vh-80px)] py-10 sm:py-14 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="pb-6 border-b-2 border-[#003B49]/15 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#087E8B]">
            {lang === 'es' ? 'Marco Legal y Protección de Datos' : 'Legal Framework & Data Protection'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#003B49] tracking-tight">
            {lang === 'es'
              ? 'Política de Privacidad y Aviso de Tratamiento de Datos Personales'
              : 'Privacy Policy & Personal Data Processing Notice'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {lang === 'es'
              ? 'Conforme a la Ley N° 29733, Ley de Protección de Datos Personales del Perú, y su Reglamento (D.S. N° 003-2013-JUS).'
              : 'In compliance with Peruvian Personal Data Protection Law No. 29733 and its Regulations (D.S. No. 003-2013-JUS).'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '1. Titular del Banco de Datos Personales' : '1. Data Controller'}
            </h2>
            <p>
              {lang === 'es'
                ? 'La Red Internacional de Investigación e Innovación en HTLV (Red HTLV), coordinada a través de la Universidad Peruana Cayetano Heredia (UPCH) — Instituto de Medicina Tropical Alexander von Humboldt (IMTAvH), con domicilio en Av. Honorio Delgado 430, San Martín de Porres, Lima, Perú, es responsable del tratamiento de los datos personales recopilados a través de los formularios de este sitio web.'
                : 'The International HTLV Research & Innovation Network, coordinated through Universidad Peruana Cayetano Heredia (UPCH) — Alexander von Humboldt Institute of Tropical Medicine (IMTAvH), located at Av. Honorio Delgado 430, San Martín de Porres, Lima, Peru, is responsible for processing personal data collected through this website.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '2. Datos Recopilados y Finalidad del Tratamiento' : '2. Collected Data & Purpose'}
            </h2>
            <p>
              {lang === 'es'
                ? 'Únicamente recopilamos los datos de contacto y consulta que usted proporciona voluntariamente en el formulario de Contacto (/contact/) y en la sección de Orientación e información sobre HTLV (/pacientes?tab=haz-tu-pregunta), tales como nombre o seudónimo, apellidos, correo electrónico y el texto de su mensaje. Estos datos se utilizan exclusivamente para:'
                : 'We only collect the contact and inquiry data you voluntarily submit via the Contact form (/contact/) and the HTLV Information & Guidance form (/pacientes?tab=haz-tu-pregunta), such as name or nickname, last name, email address, and message text. Such data is processed exclusively to:'}
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                {lang === 'es'
                  ? 'Atender solicitudes de coordinación institucional, colaboración científica o información sobre proyectos.'
                  : 'Respond to institutional coordination, scientific collaboration, or project information inquiries.'}
              </li>
              <li>
                {lang === 'es'
                  ? 'Brindar orientación e información general educativa sobre el HTLV.'
                  : 'Provide general educational information and guidance on HTLV.'}
              </li>
            </ul>
          </section>

          <section className="space-y-2 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <h2 className="text-base font-bold text-[#92400E]">
              {lang === 'es' ? '3. No Solicitud de Datos Clínicos Sensibles' : '3. No Collection of Sensitive Clinical Data'}
            </h2>
            <p className="text-xs sm:text-sm text-amber-950">
              {lang === 'es'
                ? 'La Red HTLV no es un establecimiento de salud y este portal no ofrece consulta, diagnóstico ni tratamiento médico. Se solicita a los usuarios no enviar DNI, resultados de laboratorio, informes médicos ni historias clínicas a través de los formularios o canales de mensajería.'
                : 'The International HTLV Research & Innovation Network is not a healthcare facility and this portal does not provide medical consultations, diagnosis, or treatment. Users are strictly requested not to submit national ID numbers, lab results, or medical records.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '4. Conservación, Confidencialidad y Terceros' : '4. Retention, Confidentiality & Third Parties'}
            </h2>
            <p>
              {lang === 'es'
                ? 'Sus datos se conservan únicamente durante el tiempo necesario para gestionar y responder su consulta, o mientras usted no solicite su cancelación. No vendemos, cedemos ni transferimos sus datos personales a terceros con fines comerciales.'
                : 'Your data is retained only as long as necessary to manage and reply to your inquiry, or until you request deletion. We do not sell, share, or transfer your personal data to third parties for commercial purposes.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#003B49]">
              {lang === 'es' ? '5. Derechos ARCO (Acceso, Rectificación, Cancelación y Oposición)' : '5. ARCO Rights (Access, Rectification, Cancellation & Opposition)'}
            </h2>
            <p>
              {lang === 'es'
                ? 'En cualquier momento puede ejercer sus derechos de acceso, rectificación, cancelación y oposición (ARCO), así como revocar su consentimiento, enviando una solicitud al correo electrónico oficial: '
                : 'At any time, you may exercise your rights of access, rectification, cancellation, and opposition (ARCO), or withdraw your consent, by writing to: '}
              <a href="mailto:redhtlv@oficinas-upch.pe" className="text-[#087E8B] font-bold hover:underline">
                redhtlv@oficinas-upch.pe
              </a>
              .
            </p>
          </section>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs">
            <Link href="/terminos" className="text-[#087E8B] font-bold hover:underline">
              {lang === 'es' ? 'Ver Términos de Uso' : 'View Terms of Use'}
            </Link>
            <Link href="/contact" className="text-[#003B49] font-bold hover:underline">
              {lang === 'es' ? 'Ir a Contacto' : 'Go to Contact'}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
