import ProyectosPageView from '../../../components/views/ProyectosView';

export const metadata = {
  title: 'Proyectos de Tesis | Red HTLV',
  description: 'Tesis en curso y oportunidades académicas en los nodos de la Red Internacional de Investigación e Innovación en HTLV.',
  alternates: { canonical: '/proyectos/tesis/' },
};

export default function ProyectosTesisPage() {
  return <ProyectosPageView defaultTab="tesistas" />;
}
