"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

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
  const image = String(formData.get("image") ?? "").trim();
  const isActive = formData.get("isActive") === "on";

  const prices = parsePrices(formData.get("prices"));
  const supplements = parseSupplements(formData.get("supplements"));

  if (!name) {
    return { error: "Le nom de la prestation est obligatoire." };
  }

  if (!categoryId) {
    return { error: "La catégorie est obligatoire." };
  }

  if (!image) {
    return { error: "L’image principale est obligatoire." };
  }

  if (prices.length === 0) {
    return { error: "Ajoute au moins une option de prix valide." };
  }

  const baseSlug = createSlug(name);

  if (!baseSlug) {
    return { error: "Le nom ne permet pas de générer un identifiant valide." };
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
    hairstyleId = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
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

      console.error(supplementsError);
      return { error: "Les suppléments n’ont pas pu être enregistrés." };
    }
  }

  revalidatePath("/admin/prestations");
  revalidatePath("/prestations");

  redirect("/admin/prestations");
}
