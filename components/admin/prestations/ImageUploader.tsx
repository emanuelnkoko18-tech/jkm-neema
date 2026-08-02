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

type ImageUploaderProps = {
  hairstyleId: string;
  hairstyleName: string;
  initialImage: string | null;
};

function getFileExtension(file: File) {
  const extension = file.name
    .split(".")
    .pop()
    ?.toLowerCase();

  if (extension === "jpg" || extension === "jpeg") {
    return "jpg";
  }

  if (extension === "png") {
    return "png";
  }

  return "webp";
}

function createSafeFileName(
  hairstyleId: string,
  file: File,
) {
  const extension = getFileExtension(file);
  const uniquePart = crypto.randomUUID();

  return `hairstyles/${hairstyleId}/${uniquePart}.${extension}`;
}

function getStoragePathFromPublicUrl(url: string) {
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const markerIndex = url.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  const path = url.slice(markerIndex + marker.length);

  return decodeURIComponent(path.split("?")[0]);
}

export default function ImageUploader({
  hairstyleId,
  hairstyleName,
  initialImage,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [imageUrl, setImageUrl] = useState(
    initialImage ?? "",
  );

  const [isUploading, setIsUploading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  async function deleteStorageFile(url: string) {
    const storagePath =
      getStoragePathFromPublicUrl(url);

    if (!storagePath) {
      return;
    }

    const supabase = createClient();

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([storagePath]);

    if (error) {
      console.error(
        "Erreur suppression ancienne image :",
        error,
      );
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage(
        "Format non accepté. Utilise une image JPG, PNG ou WebP.",
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "L’image est trop lourde. La taille maximale est de 5 Mo.",
      );

      event.target.value = "";
      return;
    }

    setIsUploading(true);

    const supabase = createClient();
    const filePath = createSafeFileName(
      hairstyleId,
      file,
    );

    try {
      const { error: uploadError } =
        await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, file, {
            cacheControl: "3600",
            contentType: file.type,
            upsert: false,
          });

      if (uploadError) {
        console.error(
          "Erreur upload image :",
          uploadError,
        );

        throw new Error(
          "L’image n’a pas pu être envoyée.",
        );
      }

      const { data } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      const newPublicUrl = data.publicUrl;

      if (!newPublicUrl) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([filePath]);

        throw new Error(
          "L’URL publique de l’image n’a pas pu être générée.",
        );
      }

      const previousImage = imageUrl;

      setImageUrl(newPublicUrl);
      setSuccessMessage(
        "Image envoyée. Clique maintenant sur « Enregistrer les modifications ».",
      );

      if (
        previousImage &&
        previousImage !== newPublicUrl &&
        previousImage.includes(
          `/storage/v1/object/public/${BUCKET_NAME}/`,
        )
      ) {
        await deleteStorageFile(previousImage);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant l’envoi.",
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function handleRemoveImage() {
    if (!imageUrl || isUploading) {
      return;
    }

    const confirmed = window.confirm(
      "Supprimer cette image de la prestation ?",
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
        await deleteStorageFile(imageUrl);
      }

      setImageUrl("");
      setSuccessMessage(
        "Image retirée. Clique sur « Enregistrer les modifications » pour confirmer.",
      );
    } catch {
      setErrorMessage(
        "L’image n’a pas pu être supprimée.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="hidden"
        name="image"
        value={imageUrl}
      />

      <div className="overflow-hidden border border-white/10 bg-black">
        <div className="relative aspect-[4/5] bg-[#080808]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={hairstyleName}
              fill
              sizes="(max-width: 1024px) 100vw, 320px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/30">
              Aucune image sélectionnée
            </div>
          )}

          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/75">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#CDAE82]" />

                <p className="mt-3 text-xs uppercase tracking-[0.14em] text-white/70">
                  Envoi en cours
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 p-4">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="min-h-11 w-full bg-[#CDAE82] px-4 text-xs font-semibold uppercase tracking-[0.13em] text-black transition hover:bg-[#ddc29b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {imageUrl
              ? "Remplacer l’image"
              : "Choisir une image"}
          </button>

          {imageUrl && (
            <button
              type="button"
              disabled={isUploading}
              onClick={handleRemoveImage}
              className="min-h-11 w-full border border-red-400/30 px-4 text-xs font-semibold uppercase tracking-[0.13em] text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Supprimer l’image
            </button>
          )}

          <p className="text-xs leading-5 text-white/35">
            Formats acceptés : JPG, PNG et WebP. Taille
            maximale : 5 Mo.
          </p>
        </div>
      </div>

      {successMessage && (
        <p className="border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-xs leading-5 text-emerald-300">
          {successMessage}
        </p>
      )}

      {errorMessage && (
        <p className="border border-red-400/20 bg-red-400/10 px-4 py-3 text-xs leading-5 text-red-300">
          {errorMessage}
        </p>
      )}
    </div>
  );
}