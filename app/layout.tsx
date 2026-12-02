import type { Metadata } from 'next';
import { Bodoni_Moda } from 'next/font/google';
import './globals.css';
import BSNIntro from '../components/BSNIntro';

const bodoniModa = Bodoni_Moda({
  variable: '--font-bodoni-moda',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'BSN — Independent Creative Studio',
  description:
    'Création audiovisuelle indépendante et culture automobile.',
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className={bodoniModa.variable}>

        <BSNIntro />

        {children}

      </body>
    </html>
  );
}
