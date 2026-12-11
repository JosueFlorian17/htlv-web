import AboutPageView from '../../../components/views/AboutView';

export const metadata = {
  title: 'Estructura y Gobernanza | Red HTLV',
  description: 'Comité Directivo, Gestoría del Proyecto, instituciones nacionales e internacionales de la Red HTLV.',
  alternates: { canonical: '/about/estructura/' },
};

export default function AboutEstructuraPage() {
  return <AboutPageView defaultTab="estructura" />;
}
