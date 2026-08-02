import Image from 'next/image';

export default function About() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-t border-white/10 bg-[#12100e] px-6 py-24 text-white md:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative min-h-[480px] overflow-hidden rounded-sm border border-white/10 bg-zinc-950 shadow-2xl md:min-h-[580px]">
          <Image
            src="/images/photo7.jpg"
            alt="À propos de JKM Neema"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />

          <div className="absolute bottom-6 left-6 right-6 border-l-2 border-[#c5a880] pl-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
              Beauté • Élégance • Savoir-faire
            </p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <span className="text-sm font-bold uppercase tracking-[0.3em] text-[#c5a880]">
              À propos
            </span>

            <h2 className="max-w-xl font-serif text-4xl leading-tight text-white md:text-5xl">
              Une passion au service de votre beauté
            </h2>

            <div className="h-px w-20 bg-[#c5a880]" />
          </div>

          <div className="max-w-xl space-y-5 text-base leading-8 text-zinc-200">
            <p>
              Chez JKM NEEMA, chaque prestation est pensée comme une expérience
              personnalisée. Mon objectif est de vous écouter, de comprendre vos
              envies et de vous proposer une coiffure qui vous ressemble.
            </p>

            <p>
              Je travaille avec soin, patience et précision afin que chaque
              cliente reparte en se sentant belle, confiante et pleinement mise
              en valeur.
            </p>

            <p>
              Que vous souhaitiez une coiffure protectrice, une transformation,
              un soin capillaire ou simplement un moment pour vous, vous serez
              accueillie dans une atmosphère chaleureuse et bienveillante.
            </p>
          </div>

          <blockquote className="border-l-2 border-[#c5a880] bg-white/[0.04] px-6 py-5">
            <p className="font-serif text-xl italic leading-relaxed text-white md:text-2xl">
              « Ma grâce te suffit, car ma puissance s&apos;accomplit dans la
              faiblesse. »
            </p>

            <cite className="mt-4 block text-xs font-bold uppercase tracking-[0.25em] text-[#c5a880] not-italic">
              2 Corinthiens 12:9
            </cite>
          </blockquote>
        </div>
      </div>
    </section>
  );
}