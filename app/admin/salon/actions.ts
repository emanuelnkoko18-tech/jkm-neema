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

  // HERO
  heroImageUrl: string;
  heroEyebrow: string;
  heroVerse: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroButtonLabel: string;
  heroImageFit: string;
  heroImagePosition: string;  
}

export interface SaveSalonSettingsResult {
  success: boolean;
  message: string;

  errors?: Partial<
    Record<keyof SalonSettingsFormData, string>
  >;
}

/* ========================================
   NORMALISATION
======================================== */

function normalizeValue(value: string) {
  return value.trim();
}

function normalizePhone(value: string) {
  return value.trim();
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

/* ========================================
   VALIDATION
======================================== */

function isValidEmail(value: string) {
  if (!value) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value,
  );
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

/*
 * Accepte :
 * /images/hero.JPG
 *
 * ou :
 * https://xxxx.supabase.co/...
 */
function isValidImageSource(value: string) {
  if (!value) {
    return true;
  }

  if (value.startsWith("/")) {
    return true;
  }

  return isValidUrl(value);
}

function validateSalonSettings(
  data: SalonSettingsFormData,
) {
  const errors: Partial<
    Record<
      keyof SalonSettingsFormData,
      string
    >
  > = {};

  /* SALON */

  if (!data.salonName) {
    errors.salonName =
      "Le nom du salon est obligatoire.";
  }

  if (!data.address) {
    errors.address =
      "L’adresse du rendez-vous est obligatoire.";
  }

  if (!data.city) {
    errors.city =
      "La ville est obligatoire.";
  }

  if (!data.postalCode) {
    errors.postalCode =
      "Le code postal est obligatoire.";
  } else if (
    !/^\d{5}$/.test(data.postalCode)
  ) {
    errors.postalCode =
      "Le code postal doit contenir 5 chiffres.";
  }

  if (
    data.email &&
    !isValidEmail(data.email)
  ) {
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

  /* HERO */

  if (
    data.heroImageUrl &&
    !isValidImageSource(
      data.heroImageUrl,
    )
  ) {
    errors.heroImageUrl =
      "L’image du Hero doit être une URL valide ou un chemin local.";
  }

  if (!data.heroTitle) {
    errors.heroTitle =
      "Le titre principal du Hero est obligatoire.";
  }

  if (!data.heroHighlight) {
    errors.heroHighlight =
      "Le texte mis en avant est obligatoire.";
  }

  if (!data.heroDescription) {
    errors.heroDescription =
      "La description du Hero est obligatoire.";
  }

  if (!data.heroButtonLabel) {
    errors.heroButtonLabel =
      "Le texte du bouton est obligatoire.";
  }

  if (
  !["contain", "cover"].includes(
    data.heroImageFit,
  )
) {
  errors.heroImageFit =
    "Le mode d’affichage de l’image n’est pas valide.";
}

if (
  !["top", "center", "bottom"].includes(
    data.heroImagePosition,
  )
) {
  errors.heroImagePosition =
    "La position de l’image n’est pas valide.";
}

  return errors;
}

/* ========================================
   ENREGISTREMENT
======================================== */

export async function saveSalonSettings(
  input: SalonSettingsFormData,
): Promise<SaveSalonSettingsResult> {
  await requireAdmin();

  const normalizedData: SalonSettingsFormData =
    {
      salonName: normalizeValue(
        input.salonName,
      ),

      address: normalizeValue(
        input.address,
      ),

      city: normalizeValue(
        input.city,
      ),

      postalCode: normalizeValue(
        input.postalCode,
      ),

      phone: normalizePhone(
        input.phone,
      ),

      email: normalizeValue(
        input.email,
      ).toLowerCase(),

      instagram:
        normalizeSocialHandle(
          input.instagram,
        ),

      tiktok:
        normalizeSocialHandle(
          input.tiktok,
        ),

      whatsapp: normalizePhone(
        input.whatsapp,
      ),

      googleMapsLink: normalizeValue(
        input.googleMapsLink,
      ),

      /* HERO */

      heroImageUrl: normalizeValue(
        input.heroImageUrl,
      ),

      heroEyebrow: normalizeValue(
        input.heroEyebrow,
      ),

      heroVerse: normalizeValue(
        input.heroVerse,
      ),

      heroTitle: normalizeValue(
        input.heroTitle,
      ),

      heroHighlight: normalizeValue(
        input.heroHighlight,
      ),

      heroDescription: normalizeValue(
        input.heroDescription,
      ),

      heroButtonLabel: normalizeValue(
        input.heroButtonLabel,
      ),

      heroImageFit: normalizeValue(
  input.heroImageFit,
),

heroImagePosition: normalizeValue(
  input.heroImagePosition,
),
    };

  const errors =
    validateSalonSettings(
      normalizedData,
    );

  if (
    Object.keys(errors).length > 0
  ) {
    return {
      success: false,

      message:
        "Veuillez corriger les champs indiqués.",

      errors,
    };
  }

  try {
    /* ================================
       RECHERCHE CONFIG EXISTANTE
    ================================= */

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
          message:
            lookupError.message,
          code:
            lookupError.code,
          details:
            lookupError.details,
          hint:
            lookupError.hint,
        },
      );

      return {
        success: false,

        message:
          "Impossible de vérifier les paramètres actuels.",
      };
    }

    /* ================================
       PAYLOAD
    ================================= */

    const payload = {
      salon_name:
        normalizedData.salonName,

      address:
        normalizedData.address,

      city:
        normalizedData.city,

      postal_code:
        normalizedData.postalCode,

      phone:
        normalizedData.phone ||
        null,

      email:
        normalizedData.email ||
        null,

      instagram:
        normalizedData.instagram ||
        null,

      tiktok:
        normalizedData.tiktok ||
        null,

      whatsapp:
        normalizedData.whatsapp ||
        null,

      google_maps_link:
        normalizedData.googleMapsLink ||
        null,

      /* HERO */

      hero_image_url:
        normalizedData.heroImageUrl ||
        null,

      hero_eyebrow:
        normalizedData.heroEyebrow ||
        null,

      hero_verse:
        normalizedData.heroVerse ||
        null,

      hero_title:
        normalizedData.heroTitle ||
        null,

      hero_highlight:
        normalizedData.heroHighlight ||
        null,

      hero_description:
        normalizedData.heroDescription ||
        null,

      hero_button_label:
        normalizedData.heroButtonLabel ||
        null,
        hero_image_fit:
  normalizedData.heroImageFit || "contain",

hero_image_position:
  normalizedData.heroImagePosition || "center",

      updated_at:
        new Date().toISOString(),
    };

    /* ================================
       UPDATE
    ================================= */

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
            message:
              updateError.message,
            code:
              updateError.code,
            details:
              updateError.details,
            hint:
              updateError.hint,
          },
        );

        return {
          success: false,

          message:
            "Impossible d’enregistrer les modifications.",
        };
      }
    }

    /* ================================
       INSERT
    ================================= */

    else {
      const {
        error: insertError,
      } = await supabaseAdmin
        .from("salon_settings")
        .insert(payload);

      if (insertError) {
        console.error(
          "Erreur création salon_settings :",
          {
            message:
              insertError.message,
            code:
              insertError.code,
            details:
              insertError.details,
            hint:
              insertError.hint,
          },
        );

        return {
          success: false,

          message:
            "Impossible de créer les paramètres du salon.",
        };
      }
    }

    /* ================================
       ACTUALISATION NEXT.JS
    ================================= */

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(
      "/admin/salon",
    );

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
export interface UploadHeroImageResult {
  success: boolean;
  message: string;
  url?: string;
}

export async function uploadHeroImage(
  formData: FormData,
): Promise<UploadHeroImageResult> {
  await requireAdmin();

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return {
      success: false,
      message:
        "Aucune image n’a été sélectionnée.",
    };
  }

  if (file.size === 0) {
    return {
      success: false,
      message:
        "Le fichier sélectionné est vide.",
    };
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      message:
        "Format non accepté. Utilisez JPG, PNG ou WebP.",
    };
  }

  const maxSize =
    5 * 1024 * 1024;

  if (file.size > maxSize) {
    return {
      success: false,
      message:
        "L’image ne doit pas dépasser 5 Mo.",
    };
  }

  try {
    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase() ||
      "jpg";

    const fileName =
      `hero/hero-${Date.now()}.${extension}`;

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer =
      Buffer.from(arrayBuffer);

    const {
      error: uploadError,
    } = await supabaseAdmin.storage
      .from("site-media")
      .upload(
        fileName,
        buffer,
        {
          contentType:
            file.type,
          cacheControl:
            "3600",
          upsert: false,
        },
      );

    if (uploadError) {
      console.error(
        "Erreur upload Hero :",
        uploadError,
      );

      return {
        success: false,
        message:
          "Impossible d’envoyer la photo.",
      };
    }

    const {
      data: publicUrlData,
    } = supabaseAdmin.storage
      .from("site-media")
      .getPublicUrl(fileName);

    const url =
      publicUrlData.publicUrl;

    if (!url) {
      return {
        success: false,
        message:
          "Impossible de récupérer l’adresse de l’image.",
      };
    }

    return {
      success: true,
      message:
        "Photo envoyée avec succès.",
      url,
    };
  } catch (error) {
    console.error(
      "Erreur upload image Hero :",
      error,
    );

    return {
      success: false,
      message:
        "Une erreur est survenue pendant l’envoi de la photo.",
    };
  }
}