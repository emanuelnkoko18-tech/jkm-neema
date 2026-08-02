import Image from "next/image";
import Link from "next/link";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

type CategoryRelation =
  | {
      name: string;
    }
  | {
      name: string;
    }[]
  | null;

type Price = {
  id: string;
  label: string;
  price: number | string;
  is_active: boolean;
};

type Supplement = {
  id: string;
};

type Hairstyle = {
  id: string;
  name: string;
  image: string | null;
  description: string | null;
  is_active: boolean;
  position: number;
  service_categories: CategoryRelation;
  hairstyle_prices: Price[];
  hairstyle_supplements: Supplement[];
};

function getCategoryName(category: CategoryRelation) {
  if (Array.isArray(category)) {
    return category[0]?.name ?? "Sans catégorie";
  }

  return category?.name ?? "Sans catégorie";
}

function formatPrice(value: number | string) {
  const price = Number(value);

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(price) ? price : 0);
}

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
  }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const status = params.status ?? "all";

  const supabase = await createClient();

  let query = supabase
    .from("hairstyles")
    .select(`
      id,
      name,
      image,
      description,
      is_active,
      position,
      service_categories (
        name
      ),
      hairstyle_prices (
        id,
        label,
        price,
        is_active
      ),
      hairstyle_supplements (
        id
      )
    `)
    .order("position", { ascending: true });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (status === "active") {
    query = query.eq("is_active", true);
  }

  if (status === "hidden") {
    query = query.eq("is_active", false);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Erreur chargement prestations :", error);
  }

  const hairstyles = (data ?? []) as Hairstyle[];

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header className="border border-white/10 bg-[#111] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#CDAE82]">
              Administration
            </p>

            <h1 className="mt-4 text-3xl font-light text-white sm:text-4xl">
              Prestations
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
              Gérez les coiffures, les tarifs et leur visibilité sur le site.
            </p>
          </div>

          <Link
            href="/admin/prestations/new"
            className="inline-flex min-h-12 items-center justify-center bg-[#CDAE82] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-[#ddc29b]"
          >
            + Nouvelle prestation
          </Link>
        </div>
      </header>

      <section className="mt-6 border border-white/10 bg-[#111] p-5">
        <form
          method="get"
          className="flex flex-col gap-4 lg:flex-row lg:items-center"
        >
          <label className="flex-1">
            <span className="sr-only">Rechercher une prestation</span>

            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Rechercher une prestation..."
              className="min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#CDAE82]"
            />
          </label>

          <label>
            <span className="sr-only">Filtrer par statut</span>

            <select
              name="status"
              defaultValue={status}
              className="min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition focus:border-[#CDAE82] lg:w-52"
            >
              <option value="all">Toutes les prestations</option>
              <option value="active">Prestations actives</option>
              <option value="hidden">Prestations masquées</option>
            </select>
          </label>

          <button
            type="submit"
            className="min-h-12 bg-white px-6 text-xs font-semibold uppercase tracking-[0.15em] text-black transition hover:bg-white/80"
          >
            Rechercher
          </button>

          {(search || status !== "all") && (
            <Link
              href="/admin/prestations"
              className="inline-flex min-h-12 items-center justify-center border border-white/10 px-5 text-xs text-white/50 transition hover:border-white/30 hover:text-white"
            >
              Réinitialiser
            </Link>
          )}
        </form>
      </section>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-white/40">
          {hairstyles.length} prestation
          {hairstyles.length > 1 ? "s" : ""}
        </p>

        <Link
          href="/admin"
          className="text-xs text-white/40 transition hover:text-[#CDAE82]"
        >
          ← Tableau de bord
        </Link>
      </div>

      {hairstyles.length === 0 ? (
        <section className="mt-6 border border-dashed border-white/10 bg-[#111] px-6 py-16 text-center">
          <h2 className="text-xl font-light text-white">
            Aucune prestation trouvée
          </h2>

          <p className="mt-3 text-sm text-white/40">
            Modifie la recherche ou ajoute une nouvelle prestation.
          </p>

          <Link
            href="/admin/prestations/new"
            className="mt-6 inline-flex min-h-12 items-center justify-center bg-[#CDAE82] px-6 text-xs font-semibold uppercase tracking-[0.15em] text-black"
          >
            Ajouter une prestation
          </Link>
        </section>
      ) : (
        <section className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {hairstyles.map((hairstyle) => {
            const activePrices = hairstyle.hairstyle_prices.filter(
              (price) => price.is_active,
            );

            const minimumPrice =
              activePrices.length > 0
                ? Math.min(
                    ...activePrices.map((price) => Number(price.price)),
                  )
                : null;

            return (
              <article
                key={hairstyle.id}
                className="group overflow-hidden border border-white/10 bg-[#111] transition hover:border-[#CDAE82]/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-black">
                  {hairstyle.image ? (
                    <Image
                      src={hairstyle.image}
                      alt={hairstyle.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-white/25">
                      Aucune image
                    </div>
                  )}

                  <span
                    className={`absolute left-4 top-4 border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      hairstyle.is_active
                        ? "border-emerald-400/30 bg-black/80 text-emerald-300"
                        : "border-red-400/30 bg-black/80 text-red-300"
                    }`}
                  >
                    {hairstyle.is_active ? "Active" : "Masquée"}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CDAE82]">
                    {getCategoryName(hairstyle.service_categories)}
                  </p>

                  <h2 className="mt-3 text-xl font-light text-white">
                    {hairstyle.name}
                  </h2>

                  <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-white/40">
                    {hairstyle.description || "Aucune description."}
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/10 py-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-white/30">
                        Tarifs
                      </p>

                      <p className="mt-1 text-sm text-white">
                        {activePrices.length}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-white/30">
                        Suppléments
                      </p>

                      <p className="mt-1 text-sm text-white">
                        {hairstyle.hairstyle_supplements.length}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-white/30">
                        À partir de
                      </p>

                      <p className="mt-1 text-sm text-white">
                        {minimumPrice !== null
                          ? formatPrice(minimumPrice)
                          : "—"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <Link
                      href={`/admin/prestations/${hairstyle.id}`}
                      className="inline-flex min-h-11 flex-1 items-center justify-center bg-[#CDAE82] px-4 text-xs font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-[#ddc29b]"
                    >
                      Modifier
                    </Link>

                    <Link
                      href={`/admin/prestations/${hairstyle.id}/preview`}
                      className="inline-flex min-h-11 items-center justify-center border border-white/10 px-4 text-xs text-white/50 transition hover:border-white/30 hover:text-white"
                    >
                      Voir
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}