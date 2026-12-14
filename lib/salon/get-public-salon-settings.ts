import { supabaseAdmin } from "@/lib/supabase-admin";

export interface PublicSalonSettings {
  salonName: string;
  city: string;
  phone: string;
  email: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;

  // HERO
  heroImageUrl: string;
  heroEyebrow: string;
  heroVerse: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroButtonLabel: string;

  // RÉGLAGES IMAGE HERO
  heroImageFit: string;
  heroImagePosition: string;
}

const defaultSettings: PublicSalonSettings = {
  salonName: "JKM NEEMA",
  city: "Marseille",
  phone: "",
  email: "",
  instagram: "",
  tiktok: "",
  whatsapp: "",

  // HERO
  heroImageUrl: "/images/hero-neema-2026.JPG",
  heroEyebrow: "JKM NEEMA",
  heroVerse: "2 Corinthiens 12:9",
  heroTitle: "La beauté",
  heroHighlight: "vient à vous",
  heroDescription:
    "Bienvenue chez JKM NEEMA. Chaque coiffure raconte une histoire et j’ai à cœur que chacune de mes clientes reparte en se sentant belle, confiante et mise en valeur. J’ai hâte de te recevoir.",
  heroButtonLabel: "Choisir ma prestation",

  // RÉGLAGES IMAGE HERO
  heroImageFit: "contain",
  heroImagePosition: "center",
};

export async function getPublicSalonSettings(): Promise<PublicSalonSettings> {
  const { data, error } = await supabaseAdmin
    .from("salon_settings")
    .select(`
      salon_name,
      city,
      phone,
      email,
      instagram,
      tiktok,
      whatsapp,
      hero_image_url,
      hero_eyebrow,
      hero_verse,
      hero_title,
      hero_highlight,
      hero_description,
      hero_button_label,
      hero_image_fit,
      hero_image_position
    `)
    .order("created_at", {
      ascending: true,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
  console.error(
    "ERREUR SUPABASE SALON : " +
    JSON.stringify(error)
  );

  console.error(
    "MESSAGE SUPABASE SALON : " +
    error.message
  );

  return defaultSettings;
}

  if (!data) {
    return defaultSettings;
  }

  return {
    salonName:
      data.salon_name ||
      defaultSettings.salonName,

    city:
      data.city ||
      defaultSettings.city,

    phone:
      data.phone || "",

    email:
      data.email || "",

    instagram:
      data.instagram || "",

    tiktok:
      data.tiktok || "",

    whatsapp:
      data.whatsapp || "",

    // HERO
    heroImageUrl:
      data.hero_image_url ||
      defaultSettings.heroImageUrl,

    heroEyebrow:
      data.hero_eyebrow ||
      defaultSettings.heroEyebrow,

    heroVerse:
      data.hero_verse ||
      defaultSettings.heroVerse,

    heroTitle:
      data.hero_title ||
      defaultSettings.heroTitle,

    heroHighlight:
      data.hero_highlight ||
      defaultSettings.heroHighlight,

    heroDescription:
      data.hero_description ||
      defaultSettings.heroDescription,

    heroButtonLabel:
      data.hero_button_label ||
      defaultSettings.heroButtonLabel,

    // RÉGLAGES IMAGE HERO
    heroImageFit:
      data.hero_image_fit ||
      defaultSettings.heroImageFit,

    heroImagePosition:
      data.hero_image_position ||
      defaultSettings.heroImagePosition,
  };
}