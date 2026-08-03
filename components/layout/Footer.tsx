"use client";

import Image from "next/image";

import {
  FaInstagram,
  FaTiktok,
} from "react-icons/fa";

import type {
  PublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

interface FooterProps {
  onContactOpen: () => void;
  salonSettings: PublicSalonSettings;
}

function getInstagramUrl(
  instagram: string,
) {
  const username = instagram
    .trim()
    .replace(/^@/, "");

  return username
    ? `https://www.instagram.com/${username}/`
    : null;
}

function getTikTokUrl(
  tiktok: string,
) {
  const username = tiktok
    .trim()
    .replace(/^@/, "");

  return username
    ? `https://www.tiktok.com/@${username}`
    : null;
}

export default function Footer({
  onContactOpen,
  salonSettings,
}: FooterProps) {
  const instagramUrl =
    getInstagramUrl(
      salonSettings.instagram,
    );

  const tiktokUrl =
    getTikTokUrl(
      salonSettings.tiktok,
    );

  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-[#12100e] px-6 py-20 text-sm text-zinc-400"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-4">
        {/* =================================
            LOGO + RÉSEAUX
        ================================= */}

        <div className="space-y-6">
          <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-black">
            <Image
              src="/images/logo-new.png"
              alt={`Logo ${salonSettings.salonName}`}
              fill
              sizes="64px"
              className="rounded-full object-cover"
            />
          </div>

          <p className="max-w-xs leading-7 text-zinc-400">
            Prestations de tresses
            d&apos;excellence, coiffures
            protectrices et poses haut de gamme
            dans un cadre chaleureux et
            professionnel.
          </p>

          {(instagramUrl ||
            tiktokUrl) && (
            <div className="flex items-center gap-4">
              {/* INSTAGRAM */}

              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-[#c5a880] hover:bg-[#c5a880] hover:text-black"
                >
                  <FaInstagram
                    size={20}
                  />
                </a>
              )}

              {/* TIKTOK */}

              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-[#c5a880] hover:bg-[#c5a880] hover:text-black"
                >
                  <FaTiktok
                    size={19}
                  />
                </a>
              )}
            </div>
          )}
        </div>

        {/* =================================
            NAVIGATION
        ================================= */}

        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-[0.25em] text-white">
            Liens rapides
          </h4>

          <ul className="space-y-3 text-zinc-400">
            <li>
              <a
                href="#accueil"
                className="transition hover:text-[#c5a880]"
              >
                Accueil
              </a>
            </li>

            <li>
              <a
                href="#lookbook"
                className="transition hover:text-[#c5a880]"
              >
                Lookbook
              </a>
            </li>

            <li>
              <a
                href="#prestations"
                className="transition hover:text-[#c5a880]"
              >
                Prestations
              </a>
            </li>

            <li>
              <a
                href="#about"
                className="transition hover:text-[#c5a880]"
              >
                À propos
              </a>
            </li>

            <li>
              <a
                href="#faq"
                className="transition hover:text-[#c5a880]"
              >
                FAQ
              </a>
            </li>
          </ul>
        </div>

        {/* =================================
            INFORMATIONS
        ================================= */}

        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-[0.25em] text-white">
            Informations
          </h4>

          <ul className="space-y-3 text-zinc-400">
            {salonSettings.city && (
              <li>
                📍 Studio privé —{" "}
                {salonSettings.city}
              </li>
            )}

            <li>
              📅 Uniquement sur rendez-vous
            </li>

            <li>
              💳 Paiement sécurisé
            </li>

            <li>
              ✨ Prestations personnalisées
            </li>
          </ul>
        </div>

        {/* =================================
            CONTACT
        ================================= */}

        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-[0.25em] text-white">
            Localisation
          </h4>

          <p className="leading-7 text-zinc-400">
            L&apos;adresse exacte est
            communiquée après la confirmation
            de votre rendez-vous.
          </p>

          {salonSettings.phone && (
            <a
              href={`tel:${salonSettings.phone.replace(
                /\s/g,
                "",
              )}`}
              className="block transition hover:text-[#c5a880]"
            >
              {salonSettings.phone}
            </a>
          )}

          {salonSettings.email && (
            <a
              href={`mailto:${salonSettings.email}`}
              className="block break-all transition hover:text-[#c5a880]"
            >
              {salonSettings.email}
            </a>
          )}

          <button
            type="button"
            onClick={
              onContactOpen
            }
            className="border border-[#c5a880] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#c5a880] transition hover:bg-[#c5a880] hover:text-black"
          >
            Nous contacter
          </button>
        </div>
      </div>

      {/* =================================
          COPYRIGHT
      ================================= */}

      <div className="mx-auto mt-16 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-center text-xs text-zinc-500 md:flex-row">
        <p>
          © 2026{" "}
          {salonSettings.salonName} —
          Tous droits réservés.
        </p>

        <p>
          Conçu avec ❤️ pour sublimer votre
          beauté.
        </p>
      </div>
    </footer>
  );
}