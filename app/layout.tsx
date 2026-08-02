import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "600", "700"],
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "JKM NEEMA | Coiffure Haut de Gamme à Domicile",
  description:
    "Chaque coiffure raconte une histoire. Neema se déplace chez vous pour sublimer vos cheveux.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${montserrat.variable} scroll-smooth`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}