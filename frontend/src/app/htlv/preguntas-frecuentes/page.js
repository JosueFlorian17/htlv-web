import HTLVPageView from '../../../components/views/HTLVView';

export const metadata = {
  title: 'Preguntas Frecuentes sobre el HTLV-1 | Red HTLV',
  description: 'Respuestas basadas en evidencia científica sobre diagnóstico, transmisión, prevención y cuidados frente al HTLV-1.',
  alternates: { canonical: '/htlv/preguntas-frecuentes/' },
};

export default function HTLVFaqsPage() {
  return <HTLVPageView defaultTab="faqs" />;
}
