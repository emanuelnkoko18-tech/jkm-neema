import dotenv from "dotenv";
import WebSocket from "ws";
import { createClient } from "@supabase/supabase-js";

import { serviceCategories } from "../data/services";

dotenv.config({
  path: ".env.local",
  override: true,
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL est manquante.");
}

if (!supabaseSecretKey) {
  throw new Error("SUPABASE_SECRET_KEY est manquante.");
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
  realtime: {
    transport: WebSocket as any,
  },
});

async function checkError(
  error: { message: string } | null,
  context: string,
) {
  if (error) {
    throw new Error(`${context} : ${error.message}`);
  }
}

async function importServices() {
  console.log("Début de l’import des prestations...");

  for (
    let categoryIndex = 0;
    categoryIndex < serviceCategories.length;
    categoryIndex += 1
  ) {
    const category = serviceCategories[categoryIndex];

    const { error: categoryError } = await supabase
      .from("service_categories")
      .upsert(
        {
          id: category.id,
          name: category.name,
          description: category.description ?? null,
          position: categoryIndex,
          is_active: true,
        },
        {
          onConflict: "id",
        },
      );

    await checkError(
      categoryError,
      `Erreur catégorie ${category.name}`,
    );

    console.log(`Catégorie importée : ${category.name}`);

    for (
      let hairstyleIndex = 0;
      hairstyleIndex < category.hairstyles.length;
      hairstyleIndex += 1
    ) {
      const hairstyle = category.hairstyles[hairstyleIndex];

      const { error: hairstyleError } = await supabase
        .from("hairstyles")
        .upsert(
          {
            id: hairstyle.id,
            category_id: category.id,
            name: hairstyle.name,
            image: hairstyle.image,
            description: hairstyle.description,
            position: hairstyleIndex,
            is_active: true,
          },
          {
            onConflict: "id",
          },
        );

      await checkError(
        hairstyleError,
        `Erreur coiffure ${hairstyle.name}`,
      );

      /*
       * On supprime uniquement les anciennes options de cette coiffure.
       * Ainsi, le script peut être relancé sans créer de doublons.
       */
      const { error: deletePricesError } = await supabase
        .from("hairstyle_prices")
        .delete()
        .eq("hairstyle_id", hairstyle.id);

      await checkError(
        deletePricesError,
        `Suppression anciens tarifs de ${hairstyle.name}`,
      );

      const { error: deleteSupplementsError } = await supabase
        .from("hairstyle_supplements")
        .delete()
        .eq("hairstyle_id", hairstyle.id);

      await checkError(
        deleteSupplementsError,
        `Suppression anciens suppléments de ${hairstyle.name}`,
      );

      const priceRows = hairstyle.prices.map((price, priceIndex) => ({
        hairstyle_id: hairstyle.id,
        label: price.label,
        price: price.price,
        price_prefix: price.pricePrefix ?? null,
        image: price.image ?? hairstyle.image,
        duration: price.duration ?? null,
        details: price.details ?? [],
        position: priceIndex,
        is_active: true,
      }));

      if (priceRows.length > 0) {
        const { error: pricesError } = await supabase
          .from("hairstyle_prices")
          .insert(priceRows);

        await checkError(
          pricesError,
          `Erreur tarifs de ${hairstyle.name}`,
        );
      }

      const supplementRows = (hairstyle.supplements ?? []).map(
        (supplement, supplementIndex) => ({
          hairstyle_id: hairstyle.id,
          label: supplement.label,
          price: supplement.price,
          position: supplementIndex,
          is_active: true,
        }),
      );

      if (supplementRows.length > 0) {
        const { error: supplementsError } = await supabase
          .from("hairstyle_supplements")
          .insert(supplementRows);

        await checkError(
          supplementsError,
          `Erreur suppléments de ${hairstyle.name}`,
        );
      }

      console.log(
        `✓ ${hairstyle.name} — ${priceRows.length} tarif(s), ${supplementRows.length} supplément(s)`,
      );
    }
  }

  console.log("Import terminé avec succès.");
}

importServices().catch((error) => {
  console.error("Échec de l’import :", error);
  process.exit(1);
});