import Link from "next/link";
import { notFound } from "next/navigation";

import PriceList from "@/components/admin/prestations/PriceList";
import SupplementList from "@/components/admin/prestations/SupplementList";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

import EditServiceForm from "./EditServiceForm";

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

type Price = {
  id: string;
  label: string;
  price: number | string;
  price_prefix: string | null;
  duration: string | null;
  image: string | null;
  position: number;
  is_active: boolean;
};

type Supplement = {
  id: string;
  label: string;
  price: number | string;
  position: number;
  is_active: boolean;
};

function getErrorMessage(error?: string) {
  switch (error) {
    case "missing-name":
      return "Le nom de la prestation est obligatoire.";

    case "missing-category":
      return "La catégorie est obligatoire.";

    case "update-failed":
      return "La prestation n’a pas pu être enregistrée.";

    case "missing-price-label":
      return "Le libellé du tarif est obligatoire.";

    case "invalid-price":
      return "Le prix doit être un nombre positif.";

    case "create-price-failed":
      return "Le tarif n’a pas pu être créé.";

    case "update-price-failed":
      return "Le tarif n’a pas pu être modifié.";

    case "delete-price-failed":
      return "Le tarif n’a pas pu être supprimé.";

    case "missing-supplement-label":
      return "Le nom du supplément est obligatoire.";

    case "invalid-supplement-price":
      return "Le prix du supplément doit être un nombre positif.";

    case "create-supplement-failed":
      return "Le supplément n’a pas pu être créé.";

    case "update-supplement-failed":
      return "Le supplément n’a pas pu être modifié.";

    case "delete-supplement-failed":
      return "Le supplément n’a pas pu être supprimé.";

    default:
      return null;
  }
}

function getSuccessMessage(success?: string) {
  switch (success) {
    case "updated":
      return "La prestation a été enregistrée avec succès.";

    case "price-created":
      return "Le tarif a été ajouté avec succès.";

    case "price-updated":
      return "Le tarif a été modifié avec succès.";

    case "price-deleted":
      return "Le tarif a été supprimé avec succès.";

    case "supplement-created":
      return "Le supplément a été ajouté avec succès.";

    case "supplement-updated":
      return "Le supplément a été modifié avec succès.";

    case "supplement-deleted":
      return "Le supplément a été supprimé avec succès.";

    default:
      return null;
  }
}

export default async function EditHairstylePage({
  params,
  searchParams,
}: PageProps) {
  await requireAdmin();

  const { id } = await params;
  const queryParams = await searchParams;

  const supabase = await createClient();

  const [
    { data: hairstyle, error: hairstyleError },
    { data: categories, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("hairstyles")
      .select(`
        id,
        name,
        description,
        image,
        category_id,
        is_active,
        position,
       hairstyle_prices (
        id,
        label,
        price,
        price_prefix,
        duration,
        image,
        position,
        is_active
       ),
        hairstyle_supplements (
          id,
          label,
          price,
          position,
          is_active
        )
      `)
      .eq("id", id)
      .single(),

    supabase
      .from("service_categories")
      .select("id, name")
      .eq("is_active", true)
      .order("position", { ascending: true }),
  ]);

  if (hairstyleError || !hairstyle) {
    console.error(
      "Prestation introuvable :",
      hairstyleError,
    );

    notFound();
  }

  if (categoriesError) {
    console.error(
      "Erreur chargement catégories :",
      categoriesError,
    );
  }

  const prices = [
    ...((hairstyle.hairstyle_prices ?? []) as Price[]),
  ].sort((a, b) => a.position - b.position);

  const supplements = [
    ...((hairstyle.hairstyle_supplements ??
      []) as Supplement[]),
  ].sort((a, b) => a.position - b.position);

  const successMessage = getSuccessMessage(
    queryParams.success,
  );

  const errorMessage = getErrorMessage(
    queryParams.error,
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10">
      <div className="mb-6">
        <Link
          href="/admin/prestations"
          className="text-xs text-white/40 transition hover:text-[#CDAE82]"
        >
          ← Retour aux prestations
        </Link>
      </div>

      <header className="border border-white/10 bg-[#111] p-6 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#CDAE82]">
          Administration
        </p>

        <h1 className="mt-4 text-3xl font-light text-white sm:text-4xl">
          Modifier {hairstyle.name}
        </h1>

        <p className="mt-3 text-sm leading-6 text-white/45">
          Modifie les informations, les tarifs et les
          suppléments de cette prestation.
        </p>
      </header>

      {successMessage && (
        <div className="mt-6 border border-emerald-400/20 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-300">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mt-6 border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="mt-6">
        <EditServiceForm
          hairstyle={{
            id: hairstyle.id,
            name: hairstyle.name,
            description: hairstyle.description,
            image: hairstyle.image,
            category_id: hairstyle.category_id,
            is_active: hairstyle.is_active,
          }}
          categories={categories ?? []}
        />
      </div>

      <div className="mt-8">
        <PriceList
          hairstyleId={hairstyle.id}
          prices={prices}
        />
      </div>

      <div className="mt-8">
        <SupplementList
          hairstyleId={hairstyle.id}
          supplements={supplements}
        />
      </div>
    </main>
  );
}