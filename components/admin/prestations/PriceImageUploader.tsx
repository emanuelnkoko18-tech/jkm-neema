"use client";

import Image from "next/image";
import {
  ChangeEvent,
  useRef,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

const BUCKET_NAME = "prestations";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type PriceImageUploaderProps = {
  hairstyleId: string;
  priceId?: string;
  label: string;
  initialImage: string | null;
};

function getFileExtension(file: File) {
  const extension = file.name
    .split(".")
    .pop()
    ?.toLowerCase();

  if (
    extension === "jpg" ||
    extension === "jpeg"
  ) {
    return "jpg";
  }

  if (extension === "png") {
    return "png";
  }

  return "webp";
}

function getStoragePathFromPublicUrl(
  url: string,
) {
  const marker =
    `/storage/v1/object/public/${BUCKET_NAME}/`;

  const markerIndex =
    url.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  return decodeURIComponent(
    url
      .slice(
        markerIndex + marker.length,
      )
      .split("?")[0],
  );
}

export default function PriceImageUploader({
  hairstyleId,
  priceId,
  label,
  initialImage,
}: PriceImageUploaderProps) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [
    imageUrl,
    setImageUrl,
  ] = useState(initialImage ?? "");

  const [
    isUploading,
    setIsUploading,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState<string | null>(null);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState<string | null>(null);

  async function deleteStorageFile(
    url: string,
  ) {
    const storagePath =
      getStoragePathFromPublicUrl(
        url,
      );

    if (!storagePath) {
      return;
    }

    const supabase =
      createClient();

    const { error } =
      await supabase.storage
        .from(BUCKET_NAME)
        .remove([storagePath]);

    if (error) {
      console.error(
        "Erreur suppression image tarif :",
        error,
      );
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    if (
      !ALLOWED_TYPES.includes(
        file.type,
      )
    ) {
      setErrorMessage(
        "Format non accepté. Utilise une image JPG, PNG ou WebP.",
      );

      event.target.value = "";
      return;
    }

    if (
      file.size > MAX_FILE_SIZE
    ) {
      setErrorMessage(
        "L’image est trop lourde. La taille maximale est de 5 Mo.",
      );

      event.target.value = "";
      return;
    }

    setIsUploading(true);

    const supabase =
      createClient();

    const extension =
      getFileExtension(file);

    const folder =
      priceId ??
      `new-${crypto.randomUUID()}`;

    const filePath =
      `hairstyles/${hairstyleId}/prices/${folder}/${crypto.randomUUID()}.${extension}`;

    try {
      const {
        error: uploadError,
      } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(
          filePath,
          file,
          {
            cacheControl: "3600",
            contentType:
              file.type,
            upsert: false,
          },
        );

      if (uploadError) {
        console.error(
          "Erreur upload image tarif :",
          uploadError,
        );

        throw new Error(
          "L’image n’a pas pu être envoyée.",
        );
      }

      const { data } =
        supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(
            filePath,
          );

      const newPublicUrl =
        data.publicUrl;

      if (!newPublicUrl) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([filePath]);

        throw new Error(
          "L’URL publique de l’image n’a pas pu être générée.",
        );
      }

      const previousImage =
        imageUrl;

      setImageUrl(
        newPublicUrl,
      );

      setSuccessMessage(
        "Photo envoyée. Clique maintenant sur « Enregistrer ».",
      );

      if (
        previousImage &&
        previousImage !==
          newPublicUrl &&
        previousImage.includes(
          `/storage/v1/object/public/${BUCKET_NAME}/`,
        )
      ) {
        await deleteStorageFile(
          previousImage,
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant l’envoi.",
      );
    } finally {
      setIsUploading(false);

      event.target.value =
        "";
    }
  }

  async function handleRemoveImage() {
    if (
      !imageUrl ||
      isUploading
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        `Supprimer la photo de « ${label} » ?`,
      );

    if (!confirmed) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsUploading(true);

    try {
      if (
        imageUrl.includes(
          `/storage/v1/object/public/${BUCKET_NAME}/`,
        )
      ) {
        await deleteStorageFile(
          imageUrl,
        );
      }

      setImageUrl("");

      setSuccessMessage(
        "Photo retirée. Clique sur « Enregistrer » pour confirmer.",
      );
    } catch {
      setErrorMessage(
        "La photo n’a pas pu être supprimée.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        type="hidden"
        name="image"
        value={imageUrl}
      />

      <div className="overflow-hidden border border-white/10 bg-[#080808]">
        <div className="relative aspect-[4/3] bg-black">
          <Image
  src={
    imageUrl ||
    "/images/logo-new.png"
  }
  alt={
    imageUrl
      ? label
      : "JKM NEEMA"
  }
  fill
  sizes="320px"
  className={
    imageUrl
      ? "object-cover"
      : "object-contain p-8"
  }
/>

          {isUploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/75">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#CDAE82]" />

                <p className="mt-3 text-[10px] uppercase tracking-[0.15em] text-white/60">
                  Envoi en cours
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-2 p-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={
              handleFileChange
            }
            disabled={
              isUploading
            }
            className="hidden"
          />

          <button
            type="button"
            disabled={
              isUploading
            }
            onClick={() =>
              inputRef.current?.click()
            }
            className="min-h-10 w-full bg-[#CDAE82] px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-[#ddc29b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {imageUrl
              ? "Remplacer la photo"
              : "Ajouter une photo"}
          </button>

          {imageUrl ? (
            <button
              type="button"
              disabled={
                isUploading
              }
              onClick={
                handleRemoveImage
              }
              className="min-h-9 w-full border border-red-400/30 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
            >
              Supprimer la photo
            </button>
          ) : null}
        </div>
      </div>

      {successMessage ? (
        <p className="border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs leading-5 text-emerald-300">
          {successMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p className="border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs leading-5 text-red-300">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}