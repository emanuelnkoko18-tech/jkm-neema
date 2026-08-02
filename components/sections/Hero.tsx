'use client';

import Image from 'next/image';

interface HeroProps {
  onBookingOpen: () => void;
}

export default function Hero({ onBookingOpen }: HeroProps) {
  return (
    <section
      id="accueil"
      className="relative flex min-h-[85vh] items-center overflow-hidden md:min-h-screen"
    >
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-news.jpg"
          alt="Arrière-plan JKM Neema"
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />

       <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent" />

<div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
      </div>

      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 py-24 md:py-32">
        <div className="max-w-2xl space-y-8">
          <div className="space-y-3">
            <span className="block bg-gradient-to-r from-[#e3cfa8] via-[#c5a880] to-[#aa8c60] bg-clip-text text-lg font-bold uppercase tracking-[0.4em] text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] md:text-xl">
              JKM NEEMA
            </span>

            <p className="text-xs tracking-wider text-zinc-400">
              2 Corinthiens 12:9
            </p>
          </div>

          <h1 className="font-serif text-5xl font-normal leading-tight text-white md:text-7xl lg:text-8xl">
            La beauté
            <br />
            <span className="italic text-[#c5a880]">
              vient à vous
            </span>
          </h1>

          <p className="text-base leading-relaxed text-zinc-300 md:text-lg">
            Bienvenue chez JKM NEEMA. Chaque coiffure raconte une histoire et
            j&apos;ai à cœur que chacune de mes clientes reparte en se sentant
            belle, confiante et mise en valeur. J&apos;ai hâte de te recevoir.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              onClick={onBookingOpen}
              className="rounded-sm bg-[#c5a880] px-10 py-5 text-xs font-bold uppercase tracking-widest text-black shadow-lg transition hover:bg-[#b0936b]"
            >
              Prendre rendez-vous
            </button>

            <a
              href="#lookbook"
              className="flex items-center rounded-sm border border-zinc-500 bg-black/40 px-10 py-5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-white"
            >
              Voir le Lookbook
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}