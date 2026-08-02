import { supabaseAdmin } from "@/lib/supabase-admin";

export interface PublicSalonSettings {
  salonName: string;
  city: string;
  phone: string;
  email: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;
}

const defaultSettings: PublicSalonSettings = {
  salonName: "JKM NEEMA",
  city: "Marseille",
  phone: "",
  email: "",
  instagram: "",
  tiktok: "",
  whatsapp: "",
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
      whatsapp
    `)
    .order("created_at", {
      ascending: true,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      "Erreur chargement paramètres publics du salon :",
      error,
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

    phone: data.phone || "",

    email: data.email || "",

    instagram:
      data.instagram || "",

    tiktok:
      data.tiktok || "",

    whatsapp:
      data.whatsapp || "",
  };
}