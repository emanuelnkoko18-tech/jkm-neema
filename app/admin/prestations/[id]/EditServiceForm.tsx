import Link from "next/link";

import ImageUploader from "@/components/admin/prestations/ImageUploader";

import { updateHairstyle } from "./actions";

type Category = {
  id: string;
  name: string;
};

type Hairstyle = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  category_id: string;
  is_active: boolean;
};

type EditServiceFormProps = {
  hairstyle: Hairstyle;
  categories: Category[];
};

export default function EditServiceForm({
  hairstyle,
  categories,
}: EditServiceFormProps) {
  return (
    <form action={updateHairstyle} className="space-y-6">
      <input
        type="hidden"
        name="id"
        value={hairstyle.id}
      />

      <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                Nom de la prestation
              </span>

              <input
                type="text"
                name="name"
                required
                defaultValue={hairstyle.name}
                placeholder="Exemple : Knotless"
                className="min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                Catégorie
              </span>

              <select
                name="category_id"
                required
                defaultValue={hairstyle.category_id}
                className="min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition focus:border-[#CDAE82]"
              >
                <option value="">
                  Sélectionner une catégorie
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                Description
              </span>

              <textarea
                name="description"
                rows={6}
                defaultValue={
                  hairstyle.description ?? ""
                }
                placeholder="Décris la coiffure, son rendu et ses particularités..."
                className="w-full resize-y border border-white/10 bg-black px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 border border-white/10 bg-black p-4">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked={
                  hairstyle.is_active
                }
                className="h-4 w-4 accent-[#CDAE82]"
              />

              <span>
                <span className="block text-sm text-white">
                  Afficher cette prestation
                </span>

                <span className="mt-1 block text-xs text-white/35">
                  Une prestation masquée reste enregistrée
                  dans l’administration.
                </span>
              </span>
            </label>
          </div>

          <aside>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
              Image de la prestation
            </p>

            <ImageUploader
              hairstyleId={hairstyle.id}
              hairstyleName={hairstyle.name}
              initialImage={hairstyle.image}
            />
          </aside>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/admin/prestations"
          className="inline-flex min-h-12 items-center justify-center border border-white/10 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white/50 transition hover:border-white/30 hover:text-white"
        >
          Annuler
        </Link>

        <button
          type="submit"
          className="min-h-12 bg-[#CDAE82] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-[#ddc29b]"
        >
          Enregistrer les modifications
        </button>
      </div>
    </form>
  );
}