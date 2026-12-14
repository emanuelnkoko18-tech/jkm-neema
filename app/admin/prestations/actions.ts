
"use server";

import { randomUUID } from "crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

const PRESTATIONS_BUCKET = "prestations";

export type CreateHairstyleState = {
  error?: string;
};

type PriceInput = {
  label: string;
  price: number;
  image?: string;
  duration?: string;
};

type SupplementInput = {
  label: string;
  price: number;
};

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (["jpg", "jpeg", "png", "webp"].includes(extension ?? "")) {
    return extension;
  }

  return null;
}

function isAllowedImage(file: File) {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type);
}

function parsePrices(value: FormDataEntryValue | null): PriceInput[] {
  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((price) => ({
        label: String(price.label ?? "").trim(),
        price: Number(price.price),
        image: String(price.image ?? "").trim(),
        duration: String(price.duration ?? "").trim(),
      }))
      .filter(
        (price) =>
          price.label.length > 0 &&
          Number.isFinite(price.price) &&
          price.price >= 0,
      );
  } catch {
    return [];
  }
}

function parseSupplements(
  value: FormDataEntryValue | null,
): SupplementInput[] {
  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((supplement) => ({
        label: String(supplement.label ?? "").trim(),
        price: Number(supplement.price),
      }))
      .filter(
        (supplement) =>
          supplement.label.length > 0 &&
          Number.isFinite(supplement.price) &&
          supplement.price >= 0,
      );
  } catch {
    return [];
  }
}

export async function createHairstyle(
  _previousState: CreateHairstyleState,
  formData: FormData,
): Promise<CreateHairstyleState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  const selectedImage = String(formData.get("image") ?? "").trim();
  const imageFile = formData.get("imageFile");

  const isActive = formData.get("isActive") === "on";

  const prices = parsePrices(formData.get("prices"));
  const supplements = parseSupplements(formData.get("supplements"));

  if (!name) {
    return { error: "Le nom de la prestation est obligatoire." };
  }

  if (!categoryId) {
    return { error: "La catégorie est obligatoire." };
  }

  if (prices.length === 0) {
    return { error: "Ajoute au moins une option de prix valide." };
  }

  const hasUploadedFile =
    imageFile instanceof File && imageFile.size > 0;

  if (hasUploadedFile && !isAllowedImage(imageFile)) {
    return { error: "Format d’image invalide. Utilise JPG, PNG ou WebP." };
  }

  if (hasUploadedFile && imageFile.size > 8 * 1024 * 1024) {
    return { error: "L’image ne doit pas dépasser 8 Mo." };
  }

  const baseSlug = createSlug(name);

  if (!baseSlug) {
    return {
      error: "Le nom ne permet pas de générer un identifiant valide.",
    };
  }

  let hairstyleId = baseSlug;

  const { data: existingHairstyle, error: existingError } =
    await supabaseAdmin
      .from("hairstyles")
      .select("id")
      .eq("id", hairstyleId)
      .maybeSingle();

  if (existingError) {
    console.error(existingError);
    return { error: "Impossible de vérifier la prestation." };
  }

  if (existingHairstyle) {
    hairstyleId = `${baseSlug}-${randomUUID().slice(0, 8)}`;
  }

  let image = selectedImage;
  let uploadedImagePath: string | null = null;

  if (hasUploadedFile) {
    const extension = getExtension(imageFile);

    if (!extension) {
      return { error: "Extension d’image invalide." };
    }

    uploadedImagePath =
      `hairstyles/${baseSlug}/${randomUUID()}.${extension}`;

    const buffer = Buffer.from(await imageFile.arrayBuffer());

    const { error: uploadError } = await supabaseAdmin.storage
      .from(PRESTATIONS_BUCKET)
      .upload(uploadedImagePath, buffer, {
        contentType: imageFile.type,
        upsert: false,
        cacheControl: "3600",
      });

    if (uploadError) {
      console.error("Erreur upload image prestation :", uploadError);
      return { error: "L’image n’a pas pu être envoyée." };
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(PRESTATIONS_BUCKET)
      .getPublicUrl(uploadedImagePath);

    image = publicUrlData.publicUrl;
  }

  if (!image) {
    return { error: "L’image principale est obligatoire." };
  }

  const { data: lastPosition } = await supabaseAdmin
    .from("hairstyles")
    .select("position")
    .eq("category_id", categoryId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = Number(lastPosition?.position ?? -1) + 1;

  const { error: hairstyleError } = await supabaseAdmin
    .from("hairstyles")
    .insert({
      id: hairstyleId,
      category_id: categoryId,
      name,
      description,
      image,
      is_active: isActive,
      position: nextPosition,
    });

  if (hairstyleError) {
    if (uploadedImagePath) {
      await supabaseAdmin.storage
        .from(PRESTATIONS_BUCKET)
        .remove([uploadedImagePath]);
    }

    console.error(hairstyleError);
    return { error: "La prestation n’a pas pu être créée." };
  }

  const priceRows = prices.map((price, index) => ({
    hairstyle_id: hairstyleId,
    label: price.label,
    price: price.price,
    image: price.image || image,
    duration: price.duration || null,
    details: [],
    position: index,
    is_active: true,
  }));

  const { error: pricesError } = await supabaseAdmin
    .from("hairstyle_prices")
    .insert(priceRows);

  if (pricesError) {
    await supabaseAdmin.from("hairstyles").delete().eq("id", hairstyleId);

    if (uploadedImagePath) {
      await supabaseAdmin.storage
        .from(PRESTATIONS_BUCKET)
        .remove([uploadedImagePath]);
    }

    console.error(pricesError);
    return { error: "Les options de prix n’ont pas pu être enregistrées." };
  }

  if (supplements.length > 0) {
    const supplementRows = supplements.map((supplement, index) => ({
      hairstyle_id: hairstyleId,
      label: supplement.label,
      price: supplement.price,
      position: index,
      is_active: true,
    }));

    const { error: supplementsError } = await supabaseAdmin
      .from("hairstyle_supplements")
      .insert(supplementRows);

    if (supplementsError) {
      await supabaseAdmin
        .from("hairstyle_prices")
        .delete()
        .eq("hairstyle_id", hairstyleId);

      await supabaseAdmin.from("hairstyles").delete().eq("id", hairstyleId);

      if (uploadedImagePath) {
        await supabaseAdmin.storage
          .from(PRESTATIONS_BUCKET)
          .remove([uploadedImagePath]);
      }

      console.error(supplementsError);
      return { error: "Les suppléments n’ont pas pu être enregistrés." };
    }
  }

  revalidatePath("/admin/prestations");
  revalidatePath("/prestations");

  redirect("/admin/prestations");
}
export async function deleteHairstyle(id: string) {
  await requireAdmin();

  const hairstyleId = String(id ?? "").trim();

  if (!hairstyleId) {
    throw new Error("Identifiant de prestation invalide.");
  }

  // Récupérer l'image avant la suppression.
  const { data: hairstyle, error: fetchError } = await supabaseAdmin
    .from("hairstyles")
    .select("id, image")
    .eq("id", hairstyleId)
    .maybeSingle();

  if (fetchError || !hairstyle) {
    throw new Error("Prestation introuvable.");
  }

  // Supprimer les tarifs.
  const { error: pricesError } = await supabaseAdmin
    .from("hairstyle_prices")
    .delete()
    .eq("hairstyle_id", hairstyleId);

  if (pricesError) {
    console.error(pricesError);
    throw new Error("Impossible de supprimer les tarifs.");
  }

  // Supprimer les suppléments.
  const { error: supplementsError } = await supabaseAdmin
    .from("hairstyle_supplements")
    .delete()
    .eq("hairstyle_id", hairstyleId);

  if (supplementsError) {
    console.error(supplementsError);
    throw new Error("Impossible de supprimer les suppléments.");
  }

  // Supprimer la prestation.
  const { error: deleteError } = await supabaseAdmin
    .from("hairstyles")
    .delete()
    .eq("id", hairstyleId);

  if (deleteError) {
    console.error(deleteError);
    throw new Error("La prestation n'a pas pu être supprimée.");
  }

  // Nettoyer uniquement les images personnelles du dossier hairstyles/.
  if (hairstyle.image) {
    try {
      const imageUrl = new URL(hairstyle.image);
      const marker = `/storage/v1/object/public/${PRESTATIONS_BUCKET}/`;

      const markerIndex = imageUrl.pathname.indexOf(marker);

      if (markerIndex !== -1) {
        const imagePath = decodeURIComponent(
          imageUrl.pathname.slice(markerIndex + marker.length),
        );

        if (imagePath.startsWith("hairstyles/")) {
          const { data: otherUsage } = await supabaseAdmin
            .from("hairstyles")
            .select("id")
            .eq("image", hairstyle.image)
            .limit(1);

          if (!otherUsage || otherUsage.length === 0) {
            await supabaseAdmin.storage
              .from(PRESTATIONS_BUCKET)
              .remove([imagePath]);
          }
        }
      }
    } catch (error) {
      console.error("Nettoyage de l'image impossible :", error);
    }
  }

  revalidatePath("/admin/prestations");
  revalidatePath("/prestations");

  redirect("/admin/prestations");
}