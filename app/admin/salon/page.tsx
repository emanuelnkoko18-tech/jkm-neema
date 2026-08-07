import Link from "next/link";

import { requireAdmin } from "@/lib/auth/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

import SalonSettingsForm from "./SalonSettingsForm";

import type {
  SalonSettingsFormData,
} from "./actions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface SalonSettingsRow {
  salon_name: string | null;

  address: string | null;

  city: string | null;

  postal_code: string | null;

  phone: string | null;

  email: string | null;

  instagram: string | null;

  tiktok: string | null;

  whatsapp: string | null;

  google_maps_link: string | null;

  // HERO
  hero_image_url: string | null;

  hero_eyebrow: string | null;

  hero_verse: string | null;

  hero_title: string | null;

  hero_highlight: string | null;

  hero_description: string | null;

  hero_button_label: string | null;

  hero_image_fit: string | null;

hero_image_position: string | null;
}

const defaultValues: SalonSettingsFormData = {
  salonName: "JKM NEEMA",

  address: "",

  city: "Marseille",

  postalCode: "",

  phone: "",

  email: "",

  instagram: "",

  tiktok: "",

  whatsapp: "",

  googleMapsLink: "",

  // HERO
  heroImageUrl:
    "/images/hero-neema-2026.JPG",

  heroEyebrow:
    "JKM NEEMA",

  heroVerse:
    "2 Corinthiens 12:9",

  heroTitle:
    "La beauté",

  heroHighlight:
    "vient à vous",

  heroDescription:
    "Bienvenue chez JKM NEEMA. Chaque coiffure raconte une histoire et j’ai à cœur que chacune de mes clientes reparte en se sentant belle, confiante et mise en valeur. J’ai hâte de te recevoir.",

  heroButtonLabel:
    "Choisir ma prestation",

    heroImageFit:
  "contain",

heroImagePosition:
  "center",
};

export default async function SalonSettingsPage() {
  await requireAdmin();

  const {
    data: settingsData,
    error,
  } = await supabaseAdmin
    .from("salon_settings")
    .select(`
      salon_name,
      address,
      city,
      postal_code,
      phone,
      email,
      instagram,
      tiktok,
      whatsapp,
      google_maps_link,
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
      "Erreur chargement salon_settings :",
      {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      },
    );
  }

  const settings =
    settingsData as SalonSettingsRow | null;

  const initialValues: SalonSettingsFormData =
    settings
      ? {
          salonName:
            settings.salon_name ??
            defaultValues.salonName,

          address:
            settings.address ??
            defaultValues.address,

          city:
            settings.city ??
            defaultValues.city,

          postalCode:
            settings.postal_code ??
            defaultValues.postalCode,

          phone:
            settings.phone ??
            defaultValues.phone,

          email:
            settings.email ??
            defaultValues.email,

          instagram:
            settings.instagram ??
            defaultValues.instagram,

          tiktok:
            settings.tiktok ??
            defaultValues.tiktok,

          whatsapp:
            settings.whatsapp ??
            defaultValues.whatsapp,

          googleMapsLink:
            settings.google_maps_link ??
            defaultValues.googleMapsLink,

          // HERO
          heroImageUrl:
            settings.hero_image_url ??
            defaultValues.heroImageUrl,

          heroEyebrow:
            settings.hero_eyebrow ??
            defaultValues.heroEyebrow,

          heroVerse:
            settings.hero_verse ??
            defaultValues.heroVerse,

          heroTitle:
            settings.hero_title ??
            defaultValues.heroTitle,

          heroHighlight:
            settings.hero_highlight ??
            defaultValues.heroHighlight,

          heroDescription:
            settings.hero_description ??
            defaultValues.heroDescription,

          heroButtonLabel:
            settings.hero_button_label ??
            defaultValues.heroButtonLabel,

            heroImageFit:
  settings.hero_image_fit ??
  defaultValues.heroImageFit,

heroImagePosition:
  settings.hero_image_position ??
  defaultValues.heroImagePosition,
        }
      : defaultValues;

  return (
    <main className="min-h-screen bg-[#0B0B0B] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <Link
            href="/admin"
            className="inline-flex items-center text-sm text-zinc-400 transition hover:text-[#C9A27E]"
          >
            ← Retour au tableau de bord
          </Link>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C9A27E]">
              Administration
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Paramètres du salon
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-400 sm:text-base">
              Gérez les coordonnées, les réseaux sociaux,
              les informations du Hero et les éléments utilisés
              dans les confirmations, rappels et communications
              de JKM NEEMA.
            </p>
          </div>
        </header>

        {error ? (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            Les paramètres actuels n’ont pas pu être chargés.
            Vous pouvez néanmoins essayer de les enregistrer.
          </div>
        ) : null}

        {!settings ? (
          <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-4 text-sm leading-6 text-amber-200">
            La configuration du salon n’existe pas encore.
            Remplissez ce formulaire pour la créer.
          </div>
        ) : null}

        <SalonSettingsForm
          initialValues={initialValues}
        />
      </div>
    </main>
  );
}