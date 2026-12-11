import ProyectosPageView from '../../../components/views/ProyectosView';

export const metadata = {
  title: 'Premios y Reconocimientos | Red HTLV',
  description: 'Distinciones académicas y reconocimientos otorgados a integrantes, equipos y proyectos de la Red HTLV.',
  alternates: { canonical: '/proyectos/premios/' },
};

export default function ProyectosPremiosPage() {
  return <ProyectosPageView defaultTab="premios" />;
}
