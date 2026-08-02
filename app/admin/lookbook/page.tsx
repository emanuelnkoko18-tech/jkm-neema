import Image from "next/image";

import LookbookUploader from "@/components/admin/lookbook/LookbookUploader";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

import {
  deleteLookbookImage,
  moveLookbookImage,
  toggleLookbookImage,
} from "./actions";

export const dynamic =
  "force-dynamic";

export const revalidate = 0;

type PageProps = {
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

type LookbookImage = {
  id: string;
  title: string | null;
  alt_text: string;
  image_url: string;
  image_path: string | null;
  position: number;
  object_position: string;
  is_active: boolean;
  created_at: string;
};

function getSuccessMessage(
  value?: string,
) {
  switch (value) {
    case "created":
      return "La photo a été ajoutée au Lookbook.";

    case "updated":
      return "Le Lookbook a été mis à jour.";

    case "deleted":
      return "La photo a été supprimée.";

    default:
      return null;
  }
}

function getErrorMessage(
  value?: string,
) {
  switch (value) {
    case "missing-image":
      return "Choisissez une photo.";

    case "invalid-image":
      return "Le fichier doit être une image JPG, PNG ou WebP.";

    case "image-too-large":
      return "L’image ne doit pas dépasser 8 Mo.";

    case "upload-failed":
      return "L’image n’a pas pu être envoyée.";

    case "create-failed":
      return "La photo n’a pas pu être enregistrée.";

    case "delete-failed":
      return "La photo n’a pas pu être supprimée.";

    case "update-failed":
      return "La modification n’a pas pu être enregistrée.";

    default:
      return null;
  }
}

export default async function LookbookAdminPage({
  searchParams,
}: PageProps) {
  await requireAdmin();

  const params =
    await searchParams;

  const {
    data,
    error,
  } = await supabaseAdmin
    .from("lookbook_images")
    .select(`
      id,
      title,
      alt_text,
      image_url,
      image_path,
      position,
      object_position,
      is_active,
      created_at
    `)
    .order("position", {
      ascending: true,
    })
    .order("created_at", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Erreur chargement Lookbook :",
      error,
    );
  }

  const images =
    (data ?? []) as LookbookImage[];

  const successMessage =
    getSuccessMessage(
      params.success,
    );

  const errorMessage =
    getErrorMessage(
      params.error,
    );

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-5 border border-white/10 bg-[#111] p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#CDAE82]">
            Administration
          </p>

          <h1 className="mt-4 text-3xl font-light text-white sm:text-4xl">
            Lookbook
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">
            Gérez les photos affichées dans
            le Lookbook du site JKM NEEMA.
          </p>
        </div>

        <div className="border border-white/10 bg-black/20 px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/35">
            Photos
          </p>

          <p className="mt-2 text-3xl font-light text-[#CDAE82]">
            {images.length}
          </p>
        </div>
      </header>

      {successMessage && (
        <div className="mt-6 border border-emerald-400/20 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-300">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mt-6 border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="mt-7">
        <LookbookUploader />
      </div>

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between gap-5">
          <div>
            <h2 className="text-xl font-medium text-white">
              Photos actuelles
            </h2>

            <p className="mt-1 text-sm text-white/40">
              L’ordre affiché ici est
              également celui du site.
            </p>
          </div>
        </div>

        {images.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {images.map(
              (
                image,
                index,
              ) => (
                <article
                  key={image.id}
                  className="overflow-hidden border border-white/10 bg-[#111]"
                >
                  <div className="relative h-72 bg-black">
                    <Image
                      src={
                        image.image_url
                      }
                      alt={
                        image.alt_text
                      }
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className={`object-cover ${
                        image.object_position ||
                        "object-center"
                      }`}
                    />

                    {!image.is_active && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                        <span className="border border-white/20 bg-black/70 px-3 py-2 text-xs uppercase tracking-[0.18em] text-white/70">
                          Masquée
                        </span>
                      </div>
                    )}

                    <span className="absolute left-3 top-3 bg-black/75 px-3 py-1.5 text-xs text-white">
                      #{index + 1}
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="truncate font-medium text-white">
                      {image.title ||
                        "Sans titre"}
                    </p>

                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-white/40">
                      {image.alt_text}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <form
                        action={
                          moveLookbookImage
                        }
                      >
                        <input
                          type="hidden"
                          name="id"
                          value={
                            image.id
                          }
                        />

                        <input
                          type="hidden"
                          name="direction"
                          value="up"
                        />

                        <button
                          type="submit"
                          disabled={
                            index === 0
                          }
                          className="w-full border border-white/10 px-3 py-2.5 text-xs text-white/65 transition hover:border-[#CDAE82]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                        >
                          ↑ Monter
                        </button>
                      </form>

                      <form
                        action={
                          moveLookbookImage
                        }
                      >
                        <input
                          type="hidden"
                          name="id"
                          value={
                            image.id
                          }
                        />

                        <input
                          type="hidden"
                          name="direction"
                          value="down"
                        />

                        <button
                          type="submit"
                          disabled={
                            index ===
                            images.length -
                              1
                          }
                          className="w-full border border-white/10 px-3 py-2.5 text-xs text-white/65 transition hover:border-[#CDAE82]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                        >
                          ↓ Descendre
                        </button>
                      </form>
                    </div>

                    <form
                      action={
                        toggleLookbookImage
                      }
                      className="mt-2"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={image.id}
                      />

                      <input
                        type="hidden"
                        name="isActive"
                        value={String(
                          image.is_active,
                        )}
                      />

                      <button
                        type="submit"
                        className="w-full border border-[#CDAE82]/25 px-3 py-2.5 text-xs font-medium text-[#CDAE82] transition hover:bg-[#CDAE82]/10"
                      >
                        {image.is_active
                          ? "Masquer du site"
                          : "Afficher sur le site"}
                      </button>
                    </form>

                    <form
                      action={
                        deleteLookbookImage
                      }
                      className="mt-2"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={image.id}
                      />

                      <button
                        type="submit"
                        className="w-full border border-red-400/20 px-3 py-2.5 text-xs text-red-300 transition hover:bg-red-400/10"
                      >
                        Supprimer
                      </button>
                    </form>
                  </div>
                </article>
              ),
            )}
          </div>
        ) : (
          <div className="border border-dashed border-white/15 bg-[#111] px-6 py-16 text-center">
            <p className="text-white/55">
              Aucune photo dans le Lookbook.
            </p>

            <p className="mt-2 text-sm text-white/30">
              Utilisez le formulaire ci-dessus
              pour ajouter votre première
              réalisation.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}