import '../styles/globals.css';
import Header from '../components/layout/Header';
import MainLayoutWrapper from '../components/layout/MainLayoutWrapper';
import { LanguageProvider } from '../context/LanguageContext';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://htlvnetwork.org';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Red HTLV | Red Internacional de Investigación e Innovación en HTLV',
    template: '%s | Red HTLV'
  },
  description: 'Plataforma digital de la Red Internacional de Investigación e Innovación en HTLV (RIII-HTLV): evidencia científica, proyectos, publicaciones y orientación.',
  keywords: [
    'HTLV',
    'HTLV-1',
    'HTLV-2',
    'Retrovirus',
    'Paraparesia Espástica Tropical',
    'HAM/TSP',
    'Leucemia Linfoma de Células T del Adulto',
    'ATL',
    'Cayetano Heredia',
    'UPCH',
    'Universidad Peruana Cayetano Heredia',
    'Perú'
  ],
  authors: [{ name: 'Red HTLV y UPCH' }],
  creator: 'Red Internacional de Investigación e Innovación en HTLV',
  publisher: 'Universidad Peruana Cayetano Heredia (UPCH)',
  alternates: {
    canonical: '/',
    languages: {
      'es': '/',
      'en': '/?lang=en',
      'x-default': '/'
    }
  },
  openGraph: {
    title: 'Red HTLV | Red Internacional de Investigación e Innovación en HTLV',
    url: siteUrl,
    siteName: 'Red HTLV',
    locale: 'es_PE',
    type: 'website',
    images: [
      {
        url: '/logos/LogoRedHTLV_PNG_ES.png',
        width: 1200,
        height: 630,
        alt: 'Red HTLV',
      }
    ],
  },
  robots: {
    index: true,
    follow: true
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    apple: [
      { url: '/favicon.png' },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#f8fafc] text-slate-900 flex flex-col min-h-screen pt-20 sm:pt-24">
        <LanguageProvider>
          <Header />
          <MainLayoutWrapper>
            {children}
          </MainLayoutWrapper>
        </LanguageProvider>
      </body>
    </html>
  );
}