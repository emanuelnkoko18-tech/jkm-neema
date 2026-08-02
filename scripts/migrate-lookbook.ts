import fs from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL;

const serviceRoleKey =
  process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Variables NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SECRET_KEY manquantes.",
  );
}

const supabase = createClient(
  supabaseUrl,
  serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

const BUCKET = "lookbook";

const images = [
  {
    filename: "photo1.jpg",
    title: "Coiffure JKM Neema",
    altText:
      "Coiffure réalisée par JKM Neema",
    objectPosition: "object-center",
    position: 0,
  },
  {
    filename: "photo2.jpg",
    title: "Tresses longues",
    altText:
      "Tresses longues réalisées par JKM Neema",
    objectPosition: "object-top",
    position: 1,
  },
  {
    filename: "photo3.jpg",
    title: "Pose haut de gamme",
    altText:
      "Pose haut de gamme réalisée par JKM Neema",
    objectPosition: "object-center",
    position: 2,
  },
  {
    filename: "photo4.jpg",
    title: "Coiffure protectrice",
    altText:
      "Coiffure protectrice réalisée par JKM Neema",
    objectPosition: "object-top",
    position: 3,
  },
  {
    filename: "photo5.jpg",
    title: "Braids",
    altText:
      "Braids réalisées par JKM Neema",
    objectPosition: "object-center",
    position: 4,
  },
  {
    filename: "photo6.jpg",
    title: "Coiffure élégante",
    altText:
      "Coiffure élégante réalisée par JKM Neema",
    objectPosition: "object-top",
    position: 5,
  },
  {
    filename: "photo7.jpg",
    title: "Résultat coiffure",
    altText:
      "Résultat coiffure réalisé par JKM Neema",
    objectPosition: "object-center",
    position: 6,
  },
  {
    filename: "photo8.jpg",
    title: "Coiffure tendance",
    altText:
      "Coiffure tendance réalisée par JKM Neema",
    objectPosition: "object-top",
    position: 7,
  },
];

async function migrate() {
  console.log("Migration Lookbook démarrée...");

  for (const image of images) {
    const localPath = path.join(
      process.cwd(),
      "public",
      "images",
      image.filename,
    );

    if (!fs.existsSync(localPath)) {
      console.warn(
        `Fichier introuvable : ${localPath}`,
      );

      continue;
    }

    const storagePath =
      `legacy/${image.filename}`;

    const fileBuffer =
      fs.readFileSync(localPath);

    const {
      error: uploadError,
    } = await supabase.storage
      .from(BUCKET)
      .upload(
        storagePath,
        fileBuffer,
        {
          contentType: "image/jpeg",
          upsert: true,
          cacheControl: "3600",
        },
      );

    if (uploadError) {
      console.error(
        `Erreur upload ${image.filename} :`,
        uploadError,
      );

      continue;
    }

    const {
      data: publicUrlData,
    } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath);

    const {
      data: existing,
    } = await supabase
      .from("lookbook_images")
      .select("id")
      .eq(
        "image_path",
        storagePath,
      )
      .maybeSingle();

    if (existing?.id) {
      console.log(
        `Déjà migrée : ${image.filename}`,
      );

      continue;
    }

    const {
      error: insertError,
    } = await supabase
      .from("lookbook_images")
      .insert({
        title: image.title,
        alt_text:
          image.altText,
        image_url:
          publicUrlData.publicUrl,
        image_path:
          storagePath,
        object_position:
          image.objectPosition,
        position:
          image.position,
        is_active: true,
      });

    if (insertError) {
      console.error(
        `Erreur insertion ${image.filename} :`,
        insertError,
      );

      continue;
    }

    console.log(
      `Migrée : ${image.filename}`,
    );
  }

  console.log(
    "Migration Lookbook terminée.",
  );
}

migrate().catch((error) => {
  console.error(
    "Erreur migration Lookbook :",
    error,
  );

  process.exit(1);
});