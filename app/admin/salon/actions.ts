"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export interface SalonSettingsFormData {
  salonName: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  email: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;
  googleMapsLink: string;
}

export interface SaveSalonSettingsResult {
  success: boolean;
  message: string;

  errors?: Partial<
    Record<keyof SalonSettingsFormData, string>
  >;
}

function normalizeValue(value: string) {
  return value.trim();
}

function isValidEmail(value: string) {
  if (!value) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUrl(value: string) {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

function normalizeSocialHandle(value: string) {
  let normalized = value.trim();

  if (!normalized) {
    return "";
  }

  normalized = normalized
    .replace(
      /^https?:\/\/(www\.)?instagram\.com\//i,
      "",
    )
    .replace(
      /^https?:\/\/(www\.)?tiktok\.com\/@?/i,
      "",
    )
    .split(/[/?#]/)[0]
    .replace(/^@/, "")
    .trim();

  if (!normalized) {
    return "";
  }

  return `@${normalized}`;
}

function normalizePhone(value: string) {
  return value.trim();
}

function validateSalonSettings(
  data: SalonSettingsFormData,
) {
  const errors: Partial<
    Record<keyof SalonSettingsFormData, string>
  > = {};

  if (!data.salonName) {
    errors.salonName =
      "Le nom du salon est obligatoire.";
  }

  if (!data.address) {
    errors.address =
      "L’adresse du rendez-vous est obligatoire.";
  }

  if (!data.city) {
    errors.city = "La ville est obligatoire.";
  }

  if (!data.postalCode) {
    errors.postalCode =
      "Le code postal est obligatoire.";
  } else if (!/^\d{5}$/.test(data.postalCode)) {
    errors.postalCode =
      "Le code postal doit contenir 5 chiffres.";
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.email =
      "L’adresse e-mail n’est pas valide.";
  }

  if (
    data.instagram &&
    !/^@[A-Za-z0-9._]{1,30}$/.test(
      data.instagram,
    )
  ) {
    errors.instagram =
      "Le compte Instagram n’est pas valide.";
  }

  if (
    data.tiktok &&
    !/^@[A-Za-z0-9._]{1,30}$/.test(
      data.tiktok,
    )
  ) {
    errors.tiktok =
      "Le compte TikTok n’est pas valide.";
  }

  if (
    data.googleMapsLink &&
    !isValidUrl(data.googleMapsLink)
  ) {
    errors.googleMapsLink =
      "Le lien Google Maps n’est pas valide.";
  }

  return errors;
}

export async function saveSalonSettings(
  input: SalonSettingsFormData,
): Promise<SaveSalonSettingsResult> {
  await requireAdmin();

  const normalizedData: SalonSettingsFormData = {
    salonName: normalizeValue(input.salonName),

    address: normalizeValue(input.address),

    city: normalizeValue(input.city),

    postalCode: normalizeValue(input.postalCode),

    phone: normalizePhone(input.phone),

    email: normalizeValue(
      input.email,
    ).toLowerCase(),

    instagram: normalizeSocialHandle(
      input.instagram,
    ),

    tiktok: normalizeSocialHandle(
      input.tiktok,
    ),

    whatsapp: normalizePhone(
      input.whatsapp,
    ),

    googleMapsLink: normalizeValue(
      input.googleMapsLink,
    ),
  };

  const errors =
    validateSalonSettings(normalizedData);

  if (Object.keys(errors).length > 0) {
    return {
      success: false,

      message:
        "Veuillez corriger les champs indiqués.",

      errors,
    };
  }

  try {
    const {
      data: existingSettings,
      error: lookupError,
    } = await supabaseAdmin
      .from("salon_settings")
      .select("id")
      .order("created_at", {
        ascending: true,
      })
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      console.error(
        "Erreur lecture salon_settings :",
        {
          message: lookupError.message,
          code: lookupError.code,
          details: lookupError.details,
          hint: lookupError.hint,
        },
      );

      return {
        success: false,

        message:
          "Impossible de vérifier les paramètres actuels.",
      };
    }

    const payload = {
      salon_name: normalizedData.salonName,

      address: normalizedData.address,

      city: normalizedData.city,

      postal_code: normalizedData.postalCode,

      phone:
        normalizedData.phone || null,

      email:
        normalizedData.email || null,

      instagram:
        normalizedData.instagram || null,

      tiktok:
        normalizedData.tiktok || null,

      whatsapp:
        normalizedData.whatsapp || null,

      google_maps_link:
        normalizedData.googleMapsLink || null,

      updated_at: new Date().toISOString(),
    };

    if (existingSettings?.id) {
      const {
        error: updateError,
      } = await supabaseAdmin
        .from("salon_settings")
        .update(payload)
        .eq(
          "id",
          existingSettings.id,
        );

      if (updateError) {
        console.error(
          "Erreur mise à jour salon_settings :",
          {
            message: updateError.message,
            code: updateError.code,
            details: updateError.details,
            hint: updateError.hint,
          },
        );

        return {
          success: false,

          message:
            "Impossible d’enregistrer les modifications.",
        };
      }
    } else {
      const {
        error: insertError,
      } = await supabaseAdmin
        .from("salon_settings")
        .insert(payload);

      if (insertError) {
        console.error(
          "Erreur création salon_settings :",
          {
            message: insertError.message,
            code: insertError.code,
            details: insertError.details,
            hint: insertError.hint,
          },
        );

        return {
          success: false,

          message:
            "Impossible de créer les paramètres du salon.",
        };
      }
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/salon");

    return {
      success: true,
      message:
        "Les paramètres du salon ont été enregistrés avec succès.",
    };
  } catch (error) {
    console.error(
      "Erreur inattendue salon_settings :",
      error,
    );

    return {
      success: false,

      message:
        "Une erreur inattendue est survenue pendant l’enregistrement.",
    };
  }
}