import AboutPageView from '../../../components/views/AboutView';

export const metadata = {
  title: 'Instituciones Miembros e Integrantes | Red HTLV',
  description: 'Investigadores, equipos clínicos y universidades miembros de la Red Internacional de Investigación e Innovación en HTLV.',
  alternates: { canonical: '/about/miembros/' },
};

export default function AboutMiembrosPage() {
  return <AboutPageView defaultTab="miembros" />;
}
