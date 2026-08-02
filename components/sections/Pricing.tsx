'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';

import Reveal from '@/components/Reveal';

import type {
  Hairstyle,
  PriceOption,
  ServiceCategory,
  SupplementOption,
} from '../../data/services';

export interface BookingSelection {
  service: string;
  option: string;
  supplements: string[];
  price: number;
}

interface PricingProps {
  categories: ServiceCategory[];

  onBookingOpen: (
    selection: BookingSelection,
  ) => void;
}

export default function Pricing({
  categories,
  onBookingOpen,
}: PricingProps) {
  const [openCategory, setOpenCategory] =
  useState<string | null>(
    categories[0]?.id ?? null,
  );
  const [selectedHairstyle, setSelectedHairstyle] =
    useState<Hairstyle | null>(null);

  const [selectedPrice, setSelectedPrice] =
    useState<PriceOption | null>(null);

  const [selectedSupplements, setSelectedSupplements] = useState<
    SupplementOption[]
  >([]);

  const closeHairstyle = () => {
    setSelectedHairstyle(null);
    setSelectedPrice(null);
    setSelectedSupplements([]);
  };

  useEffect(() => {
    if (!selectedHairstyle) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeHairstyle();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedHairstyle]);

  const totalPrice = useMemo(() => {
    const basePrice = selectedPrice?.price ?? 0;

    const supplementsPrice = selectedSupplements.reduce(
      (total, supplement) => total + supplement.price,
      0,
    );

    return basePrice + supplementsPrice;
  }, [selectedPrice, selectedSupplements]);

  const displayedImage =
    selectedPrice?.image ??
    selectedHairstyle?.image ??
    '/images/photo1.jpg';

  const formatPrice = (price: PriceOption) => {
    if (price.pricePrefix) {
      return `${price.pricePrefix} ${price.price} €`;
    }

    return `${price.price} €`;
  };

  const openHairstyle = (hairstyle: Hairstyle) => {
    setSelectedHairstyle(hairstyle);
    setSelectedPrice(hairstyle.prices[0] ?? null);
    setSelectedSupplements([]);
  };

  const handlePriceSelection = (price: PriceOption) => {
    setSelectedPrice(price);
    setSelectedSupplements([]);
  };

  const toggleSupplement = (
    supplement: SupplementOption,
  ) => {
    setSelectedSupplements((currentSupplements) => {
      const alreadySelected = currentSupplements.some(
        (item) => item.label === supplement.label,
      );

      if (alreadySelected) {
        return currentSupplements.filter(
          (item) => item.label !== supplement.label,
        );
      }

      return [...currentSupplements, supplement];
    });
  };

  const handleBooking = () => {
    if (!selectedHairstyle || !selectedPrice) {
      return;
    }

    onBookingOpen({
      service: selectedHairstyle.name,
      option: selectedPrice.label,
      supplements: selectedSupplements.map(
        (supplement) => supplement.label,
      ),
      price: totalPrice,
    });

    closeHairstyle();
  };

  return (
    <>
      <section
        id="prestations"
        className="bg-[#f4efe8] px-4 py-20 sm:px-6 md:py-28"
      >
        <div className="mx-auto max-w-5xl">
          <Reveal direction="up">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#9c7a52]">
                Prestations & Tarifs
              </p>

              <h2 className="font-serif text-4xl text-[#17120e] sm:text-5xl">
                Choisissez votre coiffure
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#6b625b] md:text-base">
                Parcourez nos catégories, découvrez chaque
                coiffure, consultez les tarifs et réservez
                directement en quelques clics.
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            {categories.map(
              (category, categoryIndex) => {
                const isOpen =
                  openCategory === category.id;

                return (
                  <Reveal
                    key={category.id}
                    direction="up"
                    delay={(categoryIndex % 4) * 110}
                  >
                    <article
                      className="overflow-hidden border border-black/10 bg-white shadow-sm"
                    >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCategory(
                          isOpen ? null : category.id,
                        )
                      }
                      className="group flex w-full items-center justify-between gap-5 px-5 py-6 text-left sm:px-8"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-4 sm:gap-6">
                        <span className="text-[10px] font-bold tracking-[0.25em] text-[#a88962]">
                          {String(categoryIndex + 1).padStart(
                            2,
                            '0',
                          )}
                        </span>

                        <div>
                          <h3 className="font-serif text-2xl text-[#17120e] sm:text-3xl">
                            {category.name}
                          </h3>

                          {category.description && (
                            <p className="mt-1 hidden text-sm text-[#81766e] sm:block">
                              {category.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-xl transition duration-300 ${
                          isOpen
                            ? 'rotate-45 bg-[#17120e] text-white'
                            : 'bg-[#f4efe8] text-[#17120e]'
                        }`}
                      >
                        +
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-500 ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-black/10 px-5 py-3 sm:px-8">
                          {category.hairstyles.map(
                            (
                              hairstyle,
                              hairstyleIndex,
                            ) => (
                              <button
                                key={hairstyle.id}
                                type="button"
                                onClick={() =>
                                  openHairstyle(hairstyle)
                                }
                                className="group flex w-full items-center justify-between border-b border-black/10 py-5 text-left last:border-b-0"
                              >
                                <div className="flex items-center gap-4">
                                  <span className="text-xs text-[#ad9c8e]">
                                    {String(
                                      hairstyleIndex + 1,
                                    ).padStart(2, '0')}
                                  </span>

                                  <span className="text-base font-medium text-[#29211b] transition duration-300 group-hover:translate-x-1 group-hover:text-[#9c7a52] sm:text-lg">
                                    {hairstyle.name}
                                  </span>
                                </div>

                                <span className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#9c7a52]">
                                  <span className="hidden sm:inline">
                                    Voir les détails
                                  </span>

                                  <span className="text-xl">
                                    →
                                  </span>
                                </span>
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                    </article>
                  </Reveal>
                );
              },
            )}
          </div>
        </div>
      </section>

      {selectedHairstyle && (
        <div
          className="fixed inset-0 z-[120] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hairstyle-title"
          onClick={closeHairstyle}
        >
          <div
            className="relative max-h-[96vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              onClick={closeHairstyle}
              className="absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-lg text-white backdrop-blur transition hover:bg-white hover:text-black"
              aria-label="Fermer la fiche"
            >
              ✕
            </button>

            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
         <div className="relative h-[360px] overflow-hidden bg-zinc-950 sm:h-[450px] md:sticky md:top-0 md:h-[750px]">
  <Image
    src={displayedImage}
    alt=""
    fill
    sizes="(max-width: 768px) 100vw, 45vw"
    className="scale-110 object-cover opacity-40 blur-xl"
    aria-hidden="true"
  />

  <Image
    key={displayedImage}
    src={displayedImage}
    alt={selectedPrice?.label ?? selectedHairstyle.name}
    fill
    sizes="(max-width: 768px) 100vw, 45vw"
    className="relative z-10 object-contain object-center transition-all duration-500"
    priority
  />

  <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

  <div className="absolute bottom-0 left-0 right-0 z-30 p-6 text-white sm:p-8">
   
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e4c99f]">
                    JKM Neema
                  </p>

                  <h3
                    id="hairstyle-title"
                    className="mt-2 font-serif text-3xl sm:text-4xl"
                  >
                    {selectedHairstyle.name}
                  </h3>

                  {selectedPrice && (
                    <div className="mt-4 flex items-end justify-between gap-4">
                      <p className="text-sm text-white/80">
                        {selectedPrice.label}
                      </p>

                      <p className="text-right font-serif text-2xl text-[#e4c99f] sm:text-3xl">
                        {formatPrice(selectedPrice)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 sm:p-8 md:p-10">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9c7a52]">
                    Sélectionnez votre option
                  </p>

                  <h3 className="mt-3 hidden font-serif text-4xl text-[#17120e] md:block">
                    {selectedHairstyle.name}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#71675f]">
                    {selectedHairstyle.description}
                  </p>
                </div>

                <div className="mt-8">
                  <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#17120e]">
                    Options disponibles
                  </p>

                  <div className="space-y-4">
                    {selectedHairstyle.prices.map(
                      (price) => {
                        const isSelected =
                          selectedPrice?.label ===
                          price.label;

                        return (
                          <button
                            key={price.label}
                            type="button"
                            onClick={() =>
                              handlePriceSelection(price)
                            }
                            className={`w-full border p-5 text-left transition duration-300 ${
                              isSelected
                                ? 'border-[#a88962] bg-[#f7f1e9] shadow-sm'
                                : 'border-black/10 bg-white hover:border-[#a88962]/60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-5">
                              <div className="flex items-start gap-3">
                                <span
                                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                    isSelected
                                      ? 'border-[#a88962]'
                                      : 'border-black/20'
                                  }`}
                                >
                                  {isSelected && (
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#a88962]" />
                                  )}
                                </span>

                                <div>
                                  <p className="font-serif text-xl text-[#17120e]">
                                    {price.label}
                                  </p>

                                  {price.duration && (
                                    <p className="mt-1 text-xs text-[#81766e]">
                                      Durée estimée :{' '}
                                      {price.duration}
                                    </p>
                                  )}

                                  {price.image && (
                                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a88962]">
                                      Cliquez pour afficher
                                      cette coiffure
                                    </p>
                                  )}
                                </div>
                              </div>

                              <span className="shrink-0 text-right font-serif text-xl text-[#17120e] sm:text-2xl">
                                {formatPrice(price)}
                              </span>
                            </div>

                            {isSelected &&
                              price.details &&
                              price.details.length > 0 && (
                                <div className="mt-5 border-t border-black/10 pt-4">
                                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9c7a52]">
                                    À prévoir avant le
                                    rendez-vous
                                  </p>

                                  <ul className="space-y-2">
                                    {price.details.map(
                                      (detail) => (
                                        <li
                                          key={detail}
                                          className="flex gap-3 text-sm leading-6 text-[#625950]"
                                        >
                                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a88962]" />

                                          <span>
                                            {detail}
                                          </span>
                                        </li>
                                      ),
                                    )}
                                  </ul>
                                </div>
                              )}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {selectedHairstyle.supplements &&
                  selectedHairstyle.supplements.length >
                    0 && (
                    <div className="mt-8">
                      <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#17120e]">
                        Suppléments
                      </p>

                      <div className="space-y-3">
                        {selectedHairstyle.supplements.map(
                          (supplement) => {
                            const isSelected =
                              selectedSupplements.some(
                                (item) =>
                                  item.label ===
                                  supplement.label,
                              );

                            return (
                              <button
                                key={supplement.label}
                                type="button"
                                onClick={() =>
                                  toggleSupplement(
                                    supplement,
                                  )
                                }
                                className={`flex w-full items-center justify-between border px-4 py-4 text-left transition ${
                                  isSelected
                                    ? 'border-[#a88962] bg-[#f7f1e9]'
                                    : 'border-black/10 hover:border-[#a88962]/50'
                                }`}
                              >
                                <span className="flex items-center gap-3">
                                  <span
                                    className={`flex h-5 w-5 items-center justify-center border ${
                                      isSelected
                                        ? 'border-[#a88962] bg-[#a88962] text-white'
                                        : 'border-black/20'
                                    }`}
                                  >
                                    {isSelected && (
                                      <span className="text-xs">
                                        ✓
                                      </span>
                                    )}
                                  </span>

                                  <span className="text-sm font-medium text-[#28211c]">
                                    {supplement.label}
                                  </span>
                                </span>

                                <span className="font-semibold text-[#17120e]">
                                  +{supplement.price} €
                                </span>
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}

                <div className="mt-8 border-t border-black/10 pt-6">
                  <div className="mb-5 flex items-end justify-between gap-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81766e]">
                        Total estimé
                      </p>

                      <p className="mt-1 max-w-xs text-xs leading-5 text-[#968a80]">
                        Le tarif final pourra être ajusté
                        selon la longueur, le volume et
                        l’état des cheveux.
                      </p>
                    </div>

                    <span className="shrink-0 font-serif text-3xl text-[#17120e]">
                      {selectedPrice
                        ? `${totalPrice} €`
                        : '—'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBooking}
                    disabled={!selectedPrice}
                    className="w-full bg-[#17120e] px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#a88962] hover:text-black disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
                  >
                    {selectedPrice
                      ? 'Choisir et prendre rendez-vous'
                      : 'Sélectionnez une option'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}