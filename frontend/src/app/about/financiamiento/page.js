import AboutPageView from '../../../components/views/AboutView';

export const metadata = {
  title: 'Financiamiento | Red HTLV',
  description: 'Información sobre el financiamiento PROCIENCIA – CONCYTEC de la Red Internacional de Investigación e Innovación en HTLV.',
  alternates: { canonical: '/about/financiamiento/' },
};

export default function AboutFinanciamientoPage() {
  return <AboutPageView defaultTab="financiamiento" />;
}
