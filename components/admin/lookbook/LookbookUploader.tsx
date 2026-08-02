"use client";

import Image from "next/image";
import {
  ChangeEvent,
  useState,
} from "react";

import {
  createLookbookImage,
} from "@/app/admin/lookbook/actions";

export default function LookbookUploader() {
  const [
    previewUrl,
    setPreviewUrl,
  ] = useState<string | null>(null);

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      setPreviewUrl(null);
      return;
    }

    setPreviewUrl(
      URL.createObjectURL(file),
    );
  }

  return (
    <form
      action={createLookbookImage}
      className="rounded-[28px] border border-white/10 bg-[#111] p-6 sm:p-8"
    >
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#CDAE82]">
          Nouvelle photo
        </p>

        <h2 className="mt-3 text-2xl font-light text-white">
          Ajouter au Lookbook
        </h2>

        <p className="mt-2 max-w-xl text-sm leading-6 text-white/45">
          Ajoutez une réalisation. Elle
          apparaîtra automatiquement sur le
          site lorsque vous l’enregistrez.
        </p>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <label className="group relative flex min-h-[320px] cursor-pointer items-center justify-center overflow-hidden border border-dashed border-[#CDAE82]/30 bg-black/30 transition hover:border-[#CDAE82]">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Aperçu"
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="p-8 text-center">
              <p className="text-4xl text-[#CDAE82]">
                +
              </p>

              <p className="mt-4 text-sm font-medium text-white">
                Choisir une photo
              </p>

              <p className="mt-2 text-xs leading-5 text-white/35">
                JPG, PNG ou WebP
                <br />
                Maximum 8 Mo
              </p>
            </div>
          )}

          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={
              handleImageChange
            }
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="lookbook-title"
              className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-white/45"
            >
              Titre
            </label>

            <input
              id="lookbook-title"
              name="title"
              type="text"
              placeholder="Ex : Knotless braids"
              className="w-full border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#CDAE82]"
            />
          </div>

          <div>
            <label
              htmlFor="lookbook-alt"
              className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-white/45"
            >
              Description de l’image
            </label>

            <input
              id="lookbook-alt"
              name="altText"
              type="text"
              placeholder="Coiffure réalisée par JKM Neema"
              className="w-full border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#CDAE82]"
            />
          </div>

          <div>
            <label
              htmlFor="lookbook-position"
              className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-white/45"
            >
              Cadrage
            </label>

            <select
              id="lookbook-position"
              name="objectPosition"
              defaultValue="object-center"
              className="w-full border border-white/10 bg-[#0d0d0d] px-4 py-3.5 text-sm text-white outline-none focus:border-[#CDAE82]"
            >
              <option value="object-center">
                Centré
              </option>

              <option value="object-top">
                Haut
              </option>

              <option value="object-bottom">
                Bas
              </option>

              <option value="object-left">
                Gauche
              </option>

              <option value="object-right">
                Droite
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#CDAE82] px-5 py-4 text-sm font-bold uppercase tracking-[0.14em] text-black transition hover:bg-[#DFC49C]"
          >
            Ajouter au Lookbook
          </button>
        </div>
      </div>
    </form>
  );
}