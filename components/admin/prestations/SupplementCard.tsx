import {
  deleteSupplement,
  updateSupplement,
} from "@/app/admin/prestations/[id]/actions";

type SupplementCardProps = {
  hairstyleId: string;

  supplement: {
    id: string;
    label: string;
    price: number | string;
    is_active: boolean;
  };
};

export default function SupplementCard({
  hairstyleId,
  supplement,
}: SupplementCardProps) {
  return (
    <article className="border border-white/10 bg-black p-5">
      <form action={updateSupplement}>
        <input
          type="hidden"
          name="id"
          value={supplement.id}
        />

        <input
          type="hidden"
          name="hairstyle_id"
          value={hairstyleId}
        />

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Nom du supplément
            </span>

            <input
              type="text"
              name="label"
              required
              defaultValue={supplement.label}
              placeholder="Exemple : Baby Hair"
              className="min-h-11 w-full border border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Prix supplémentaire
            </span>

            <div className="flex">
              <input
                type="number"
                name="price"
                required
                min="0"
                step="0.01"
                defaultValue={supplement.price}
                className="min-h-11 min-w-0 flex-1 border border-r-0 border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition focus:border-[#CDAE82]"
              />

              <span className="flex min-h-11 items-center border border-white/10 bg-[#181818] px-4 text-sm text-white/50">
                €
              </span>
            </div>
          </label>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={supplement.is_active}
              className="h-4 w-4 accent-[#CDAE82]"
            />

            <span className="text-sm text-white/60">
              Supplément visible
            </span>
          </label>

          <button
            type="submit"
            className="min-h-11 bg-[#CDAE82] px-5 text-xs font-semibold uppercase tracking-[0.13em] text-black transition hover:bg-[#ddc29b]"
          >
            Enregistrer
          </button>
        </div>
      </form>

      <form
        action={deleteSupplement}
        className="mt-3 flex justify-end"
      >
        <input
          type="hidden"
          name="id"
          value={supplement.id}
        />

        <input
          type="hidden"
          name="hairstyle_id"
          value={hairstyleId}
        />

        <button
          type="submit"
          className="min-h-10 border border-red-400/20 px-4 text-xs text-red-300 transition hover:border-red-400/50 hover:bg-red-400/10"
        >
          Supprimer ce supplément
        </button>
      </form>
    </article>
  );
}