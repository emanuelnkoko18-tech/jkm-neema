import type { Metadata } from "next";
import {
  Montserrat,
  Playfair_Display,
} from "next/font/google";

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
  metadataBase: new URL(
    "https://www.jkmneema.fr",
  ),

  title: {
    default:
      "JKM NEEMA | Coiffure Haut de Gamme",
    template:
      "%s | JKM NEEMA",
  },

  description:
    "JKM NEEMA vous propose des prestations de tresses et coiffures protectrices sur rendez-vous. Découvrez nos prestations, tarifs et disponibilités en ligne.",

  applicationName: "JKM NEEMA",

  keywords: [
    "JKM NEEMA",
    "coiffure",
    "tresses",
    "braids",
    "knotless",
    "boho braid",
    "boho twist",
    "fulani braid",
    "french curl",
    "soft locks",
    "ponytail",
    "coiffeuse",
    "coiffure femme",
  ],

  authors: [
    {
      name: "JKM NEEMA",
    },
  ],

  creator: "JKM NEEMA",

  publisher: "JKM NEEMA",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",

    locale: "fr_FR",

    url: "/",

    siteName: "JKM NEEMA",

    title:
      "JKM NEEMA | Coiffure Haut de Gamme",

    description:
      "Découvrez les prestations JKM NEEMA, consultez les tarifs et réservez votre rendez-vous directement en ligne.",

    images: [
      {
        url: "/images/hero-news.jpg",
        width: 1200,
        height: 630,
        alt: "JKM NEEMA",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "JKM NEEMA | Coiffure Haut de Gamme",

    description:
      "Découvrez les prestations JKM NEEMA et réservez votre rendez-vous en ligne.",

    images: [
      "/images/hero-news.jpg",
    ],
  },

  icons: {
    icon: [
      {
        url: "/images/logo-new.png",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/images/logo-new.png",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${montserrat.variable} scroll-smooth`}
    >
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}