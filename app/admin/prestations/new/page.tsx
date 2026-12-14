import Link from "next/link";

import HairstyleForm from "@/components/admin/HairstyleForm";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Category = {
  id: string;
  name: string;
};

type StorageImage = {
  path: string;
  url: string;
};

async function getStorageImages(
  folder = "",
  depth = 0,
): Promise<StorageImage[]> {
  if (depth > 5) return [];

  const { data, error } = await supabaseAdmin.storage
    .from("prestations")
    .list(folder, {
      limit: 100,
      sortBy: { column: "name", order: "asc" },
    });

  if (error) {
    console.error("Erreur chargement images :", error);
    return [];
  }

  const images: StorageImage[] = [];

  for (const item of data ?? []) {
    const path = folder ? `${folder}/${item.name}` : item.name;

    if (item.id === null) {
      images.push(...(await getStorageImages(path, depth + 1)));
      continue;
    }

    if (!/\.(jpg|jpeg|png|webp)$/i.test(item.name)) {
      continue;
    }

    const { data: publicData } = supabaseAdmin.storage
      .from("prestations")
      .getPublicUrl(path);

    images.push({
      path,
      url: publicData.publicUrl,
    });
  }

  return images;
}

export default async function NewHairstylePage() {
  await requireAdmin();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("service_categories")
    .select("id, name")
    .eq("is_active", true)
    .order("position", { ascending: true });

  if (error) {
    console.error("Erreur chargement catégories :", error);
  }

  const categories = (data ?? []) as Category[];

  const images = await getStorageImages();

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:px-10">
      <Link
        href="/admin/prestations"
        className="text-xs text-white/40 transition hover:text-[#CDAE82]"
      >
        ← Retour aux prestations
      </Link>

      <header className="mt-6 border border-white/10 bg-[#111] p-6 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#CDAE82]">
          Administration
        </p>

        <h1 className="mt-4 text-3xl font-light text-white sm:text-4xl">
          Nouvelle prestation
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
          Ajoutez une coiffure, ses différentes longueurs, ses prix et
          ses suppléments.
        </p>
      </header>

      {categories.length === 0 ? (
        <section className="mt-6 border border-amber-400/20 bg-amber-400/10 p-6">
          <p className="text-sm text-amber-200">
            Aucune catégorie active n’est disponible. Vérifie que la
            table service_categories contient au moins une catégorie.
          </p>
        </section>
      ) : (
        <HairstyleForm
  categories={categories}
  images={images}
/>
      )}
    </main>
  );
}