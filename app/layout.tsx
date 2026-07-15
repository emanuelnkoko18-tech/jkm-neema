import type { Metadata } from 'next';
import { Playfair_Display, Montserrat } from 'next/font/google';
import './globals.css';

// Police pour les titres (Serif élégante)
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400', '600', '700'],
});

// Police pour les textes (Moderne et lisible)
const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'JKM NEEMA | Coiffure Haut de Gamme à Domicile',
  description: 'Chaque coiffure raconte une histoire. Neema se déplace chez vous pour sublimer vos cheveux.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${playfair.variable} ${montserrat.variable} scroll-smooth`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}