'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

interface HeaderProps {
  onContactOpen: () => void;
}
const navigationLinks = [
  { label: 'Accueil', href: '#accueil' },
  { label: 'Lookbook', href: '#lookbook' },
  { label: 'Prestations', href: '#prestations' },
  { label: 'À propos', href: '#about' },
  { label: 'FAQ', href: '#faq' },
];

export default function Header({
  onContactOpen,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

 

  const handleContactClick = () => {
    closeMenu();
    onContactOpen();
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-xl">
         <div className="flex h-20 w-full items-center justify-between px-4 sm:px-6 lg:h-24 lg:px-8 xl:px-10">
          <a
            href="#accueil"
            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/10 bg-black lg:h-16 lg:w-16"
            aria-label="Retour à l’accueil"
          >
            <Image
              src="/images/logo-new.png"
              alt="Logo JKM Neema"
              fill
              sizes="64px"
              className="object-cover"
              priority
            />
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            {navigationLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300 transition hover:text-[#c5a880]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">

            <a
  href="/mon-compte"
  hidden
  className="border border-white/20 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:border-[#c5a880] hover:text-[#c5a880] sm:px-5 sm:text-xs"
>
  Mon compte
</a>
            <a
  href="#prestations"
  className="bg-[#c5a880] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-black transition hover:bg-[#d5ba96] sm:px-5 sm:text-xs"
>
  Réserver
</a>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition hover:border-[#c5a880] hover:bg-[#c5a880] hover:text-black lg:hidden"
              aria-label="Ouvrir le menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              <span className="flex w-5 flex-col gap-1.5">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-full bg-current" />
                <span className="h-px w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[100] transition duration-500 lg:hidden ${
          isMenuOpen
            ? 'pointer-events-auto visible opacity-100'
            : 'pointer-events-none invisible opacity-0'
        }`}
      >
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={closeMenu}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
        />

        <aside
          id="mobile-navigation"
          className={`absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col border-l border-white/10 bg-[#0D0D0D] px-6 pb-8 pt-6 shadow-2xl transition-transform duration-500 ease-out ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#c5a880]">
                JKM Neema
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Beauté, élégance et savoir-faire
              </p>
            </div>

            <button
              type="button"
              onClick={closeMenu}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-xl text-white transition hover:bg-white hover:text-black"
              aria-label="Fermer le menu"
            >
              ✕
            </button>
          </div>

          <div className="my-7 h-px bg-white/10" />

          <nav className="flex flex-1 flex-col">
            {navigationLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="group flex items-center justify-between border-b border-white/10 py-5"
              >
                <span className="flex items-center gap-4">
                  <span className="text-[10px] font-semibold text-[#c5a880]/70">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="font-serif text-2xl text-white transition group-hover:translate-x-1 group-hover:text-[#c5a880]">
                    {link.label}
                  </span>
                </span>

                <span className="text-lg text-zinc-600 transition group-hover:translate-x-1 group-hover:text-[#c5a880]">
                  →
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-8 space-y-3">
            <a
  href="/mon-compte"
  hidden
  onClick={closeMenu}
  className="block w-full border border-white/20 px-5 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:border-[#c5a880] hover:text-[#c5a880]"
>
  Mon compte
</a>
            <a
  href="#prestations"
  onClick={closeMenu}
  className="block w-full bg-[#c5a880] px-5 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-black transition hover:bg-[#d5ba96]"
>
  Choisir ma prestation
</a>

            <button
              type="button"
              onClick={handleContactClick}
              className="w-full border border-white/15 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:border-white hover:bg-white hover:text-black"
            >
              Nous contacter
            </button>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] uppercase tracking-[0.18em] text-zinc-600">
            <span>Studio privé</span>
            <span>Sur rendez-vous</span>
          </div>
        </aside>
      </div>
    </>
  );
}