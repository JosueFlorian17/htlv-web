import AboutPageView from '../../../components/views/AboutView';

export const metadata = {
  title: 'Objetivos | Red HTLV',
  description: 'Objetivo general y objetivos específicos de la Red Internacional de Investigación e Innovación en HTLV.',
  alternates: { canonical: '/about/objetivos/' },
};

export default function AboutObjetivosPage() {
  return <AboutPageView defaultTab="objetivos" />;
}
