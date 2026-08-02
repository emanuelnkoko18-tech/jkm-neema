import Image from "next/image";

interface ShareResultsProps {
  instagram: string;
  tiktok: string;
  whatsapp: string;
}

function getInstagramUrl(
  value: string,
) {
  const username = value
    .trim()
    .replace(/^@/, "");

  return username
    ? `https://www.instagram.com/${username}/`
    : null;
}

function getTikTokUrl(
  value: string,
) {
  const username = value
    .trim()
    .replace(/^@/, "");

  return username
    ? `https://www.tiktok.com/@${username}`
    : null;
}

function getWhatsAppUrl(
  value: string,
) {
  const number = value.replace(
    /\D/g,
    "",
  );

  if (!number) {
    return null;
  }

  const message =
    "Bonjour JKM Neema, je vous envoie le résultat de ma coiffure. 😊";

  return `https://wa.me/${number}?text=${encodeURIComponent(
    message,
  )}`;
}

export default function ShareResults({
  instagram,
  tiktok,
  whatsapp,
}: ShareResultsProps) {
  const instagramUrl =
    getInstagramUrl(instagram);

  const tiktokUrl =
    getTikTokUrl(tiktok);

  const whatsappUrl =
    getWhatsAppUrl(whatsapp);

  return (
    <section className="bg-[#E9E1D8] px-6 py-20 text-[#1A1412] md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-[#765E50]">
            On attend vos retours
          </p>

          <div className="mx-auto mb-8 h-px w-40 bg-[#1A1412]/50 lg:mx-0" />

          <h2 className="font-serif text-4xl leading-tight sm:text-5xl md:text-6xl">
            Envoyez-nous
            <br />
            vos photos ou vidéos
            <br />
            et taguez-nous
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-[#5E514A] lg:mx-0 md:text-base">
            Votre coiffure mérite
            d&apos;être mise en valeur.
            Partagez votre résultat sur
            Instagram et identifiez JKM
            Neema pour avoir une chance
            d&apos;être publiée dans notre
            galerie.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row sm:flex-wrap lg:justify-start">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-[#1A1412] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#342923]"
              >
                Nous taguer sur Instagram
              </a>
            )}

            {tiktokUrl && (
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-white/15 bg-black px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:border-[#c9a46c] hover:bg-[#1A1412]"
              >
                Voir notre TikTok
              </a>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#c9a46c] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#b88d50]"
              >
                Envoyer une photo
              </a>
            )}
          </div>
        </div>

        <div className="relative mx-auto w-52 sm:w-60 md:w-72 lg:max-w-sm">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[2rem] border-[6px] border-[#1A1412] bg-black shadow-xl">
            <Image
              src="/images/share-result.jpg"
              alt="Résultat coiffure réalisé par JKM Neema"
              fill
              sizes="(max-width: 1024px) 90vw, 384px"
              className="object-cover"
            />

            <div className="absolute left-1/2 top-3 h-5 w-24 -translate-x-1/2 rounded-full bg-[#1A1412]" />
          </div>

          <div className="absolute -bottom-6 -left-6 hidden h-28 w-28 rounded-full border border-[#1A1412]/20 md:block" />

          <div className="absolute -right-6 -top-6 hidden h-20 w-20 rounded-full bg-[#C5A880]/30 md:block" />
        </div>
      </div>
    </section>
  );
}