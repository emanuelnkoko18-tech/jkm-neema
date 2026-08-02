"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface LookbookImage {
  id: string;
  title: string | null;
  alt_text: string;
  image_url: string;
  object_position: string;
  position: number;
}

interface LookbookResponse {
  success: boolean;
  images?: LookbookImage[];
  message?: string;
}

export default function Lookbook() {
  const [images, setImages] = useState<LookbookImage[]>([]);
  const [selectedImage, setSelectedImage] =
    useState<LookbookImage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadLookbook() {
      try {
        const response = await fetch("/api/lookbook", {
          method: "GET",
          cache: "no-store",
        });

        const result =
          (await response.json()) as LookbookResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Impossible de charger le Lookbook.",
          );
        }

        if (isMounted) {
          setImages(result.images ?? []);
        }
      } catch (error) {
        console.error("Erreur Lookbook :", error);

        if (isMounted) {
          setImages([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadLookbook();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    document.body.style.overflow = "hidden";

    window.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.body.style.overflow = "";

      window.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [selectedImage]);

  return (
    <>
      <section
        id="lookbook"
        className="bg-[#0D0D0D] px-4 py-20 sm:px-6 md:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#c5a880]">
              Inspirations
            </p>

            <h2 className="font-serif text-4xl text-white sm:text-5xl">
              Le Lookbook
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400 md:text-base">
              Découvrez une sélection de coiffures,
              de tresses et de poses réalisées avec
              soin.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {Array.from({
                length: 8,
              }).map((_, index) => (
                <div
                  key={index}
                  className="h-44 animate-pulse bg-zinc-900 sm:h-64 md:h-72 lg:h-[360px]"
                />
              ))}
            </div>
          ) : images.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() =>
                    setSelectedImage(image)
                  }
                  className="group relative h-44 overflow-hidden rounded-sm bg-zinc-900 text-left sm:h-64 md:h-72 lg:h-[360px]"
                  aria-label={`Afficher la photo ${
                    index + 1
                  } du lookbook`}
                >
                  <Image
                    src={image.image_url}
                    alt={image.alt_text}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className={`object-cover transition duration-700 ease-out group-hover:scale-105 ${
                      image.object_position ||
                      "object-center"
                    }`}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-70 transition duration-500 group-hover:opacity-90" />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 sm:p-5">
                    <div>
                      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/80 sm:text-xs">
                        JKM Neema
                      </span>

                      {image.title && (
                        <p className="mt-1 max-w-[170px] truncate text-xs text-white/55">
                          {image.title}
                        </p>
                      )}
                    </div>

                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-black/20 text-xs text-white backdrop-blur-sm transition duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black sm:h-9 sm:w-9">
                      +
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="border border-white/10 bg-zinc-950 px-6 py-16 text-center">
              <p className="text-sm text-zinc-500">
                Le Lookbook sera bientôt disponible.
              </p>
            </div>
          )}
        </div>
      </section>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Aperçu de la photo"
          onClick={() =>
            setSelectedImage(null)
          }
        >
          <button
            type="button"
            onClick={() =>
              setSelectedImage(null)
            }
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-lg text-white transition hover:bg-white hover:text-black sm:right-5 sm:top-5 sm:h-11 sm:w-11 sm:text-xl"
            aria-label="Fermer l’aperçu"
          >
            ✕
          </button>

          <div
            className="relative h-[70vh] w-full max-w-3xl overflow-hidden rounded-sm"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <Image
              src={selectedImage.image_url}
              alt={selectedImage.alt_text}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>
        </div>
      )}
    </>
  );
}