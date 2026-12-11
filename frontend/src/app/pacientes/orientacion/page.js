import PacientesPageView from '../../../components/views/PacientesView';

export const metadata = {
  title: 'Orientación e Información sobre HTLV | Red HTLV',
  description: 'Canal de orientación informativa general sobre el HTLV atendido por el equipo de la Red en el IMTAvH – UPCH.',
  alternates: { canonical: '/pacientes/orientacion/' },
};

export default function PacientesOrientacionPage() {
  return <PacientesPageView defaultTab="haz-tu-pregunta" />;
}
