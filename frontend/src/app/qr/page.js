"use client";

import { useEffect } from 'react';
import Link from 'next/link';

// Destino perpetuo del QR institucional (QR-01 Inicio).
// Si cambia el destino en el futuro, basta actualizar TARGET_PATH aquí sin reimprimir los QR.
const TARGET_PATH = '/';

export default function InstitutionalQrRedirectPage() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.location.replace(TARGET_PATH);
    }
  }, []);

  return (
    <main className="w-full bg-[#f8fafc] min-h-[60vh] flex items-center justify-center p-6 text-slate-900">
      <meta httpEquiv="refresh" content={`0;url=${TARGET_PATH}`} />
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-[#003B49]/10 text-[#003B49] flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-2xl">qr_code_2</span>
        </div>
        <h1 className="text-lg font-bold text-[#003B49]">
          Red Internacional de Investigación e Innovación en HTLV
        </h1>
        <p className="text-sm text-slate-600">
          Redirigiendo al portal oficial...
        </p>
        <Link
          href={TARGET_PATH}
          className="inline-flex items-center gap-2 bg-[#003B49] hover:bg-[#087E8B] text-white font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
        >
          <span>Ir al Inicio</span>
          <span className="material-symbols-outlined text-base">arrow_forward</span>
        </Link>
      </div>
    </main>
  );
}
