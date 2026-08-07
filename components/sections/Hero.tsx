'use client';

import Image from 'next/image';

import type {
  PublicSalonSettings,
} from '@/lib/salon/get-public-salon-settings';

interface HeroProps {
  salonSettings: PublicSalonSettings;
}

export default function Hero({
  salonSettings,
}: HeroProps) {
  const heroImage =
    salonSettings.heroImageUrl ||
    '/images/hero.JPG';

  const imageFitClass =
    salonSettings.heroImageFit === 'cover'
      ? 'object-cover'
      : 'object-contain';

  const imagePositionClass =
    salonSettings.heroImagePosition === 'top'
      ? 'object-top'
      : salonSettings.heroImagePosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  return (
    <section
      id="accueil"
      className="relative min-h-[85vh] overflow-hidden bg-[#120d0a] lg:min-h-[720px]"
      style={{
        backgroundColor: '#120d0a',
      }}
    >
      {/* =================================
          FOND GLOBAL
      ================================= */}

      <div className="absolute inset-0 bg-[#120d0a]">
        {/* Copie de l'image qui remplit tout l'écran */}

        <Image
          src={heroImage}
          alt=""
          fill
          priority
          quality={75}
          sizes="100vw"
          aria-hidden="true"
          className={`object-cover ${imagePositionClass} scale-105 opacity-50 blur-xl`}
        />

        <div className="absolute inset-0 bg-black/25" />
      </div>

      {/* =================================
          MOBILE
      ================================= */}

      <div className="absolute inset-0 lg:hidden">
        <Image
          src={heroImage}
          alt={`JKM Neema - ${salonSettings.heroTitle}`}
          fill
          priority
          quality={95}
          sizes="100vw"
          className={`object-cover ${imagePositionClass}`}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
      </div>

      {/* =================================
          DESKTOP
      ================================= */}

      <div className="absolute inset-0 hidden lg:block">
        {/* PHOTO PRINCIPALE */}

        <div className="absolute inset-y-0 right-0 w-[70%]">
          <Image
            src={heroImage}
            alt={`JKM Neema - ${salonSettings.heroTitle}`}
            fill
            priority
            quality={95}
            sizes="70vw"
            className={`${imageFitClass} ${imagePositionClass}`}
          />
        </div>

        {/* DÉGRADÉ POUR LE TEXTE */}

        <div className="absolute inset-0 bg-gradient-to-r from-[#120d0a] from-0% via-[#120d0a]/90 via-32% to-transparent to-75%" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />
      </div>

      {/* =================================
          CONTENU
      ================================= */}

      <div className="relative z-20 mx-auto flex min-h-[85vh] w-full max-w-7xl items-center px-6 py-28 md:px-8 lg:min-h-[720px] lg:px-10 lg:py-24">
        <div className="max-w-xl lg:max-w-[560px]">
          {/* MARQUE */}

          <div className="space-y-3">
            <span className="block bg-gradient-to-r from-[#e3cfa8] via-[#c5a880] to-[#aa8c60] bg-clip-text text-lg font-bold uppercase tracking-[0.4em] text-transparent md:text-xl">
              {salonSettings.heroEyebrow}
            </span>

            <p className="text-xs tracking-wider text-zinc-300">
              {salonSettings.heroVerse}
            </p>
          </div>

          {/* TITRE */}

          <h1 className="mt-8 font-serif text-5xl font-normal leading-[0.95] text-white sm:text-6xl md:text-7xl lg:text-[76px]">
            {salonSettings.heroTitle}

            <br />

            <span className="italic text-[#c5a880]">
              {salonSettings.heroHighlight}
            </span>
          </h1>

          {/* DESCRIPTION */}

          <p className="mt-8 max-w-xl text-base leading-8 text-zinc-200 md:text-lg">
            {salonSettings.heroDescription}
          </p>

          {/* BOUTONS */}

         <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap">
  <a
    href="#prestations"
    className="flex min-h-14 w-auto items-center justify-center bg-[#c5a880] px-8 py-4 text-center text-xs font-bold uppercase tracking-widest text-black transition hover:bg-[#b0936b] sm:px-10"
  >
    {salonSettings.heroButtonLabel}
  </a>

  <a
    href="#lookbook"
    className="flex min-h-14 w-auto items-center justify-center border border-white/40 bg-black/40 px-8 py-4 text-center text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-white hover:bg-black/60 sm:px-10"
  >
    Voir le Lookbook
  </a>
</div>
        </div>
      </div>
    </section>
  );
}