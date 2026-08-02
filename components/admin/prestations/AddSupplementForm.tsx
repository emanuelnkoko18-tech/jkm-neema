import { createSupplement } from "@/app/admin/prestations/[id]/actions";

type AddSupplementFormProps = {
  hairstyleId: string;
};

export default function AddSupplementForm({
  hairstyleId,
}: AddSupplementFormProps) {
  return (
    <details className="border border-dashed border-[#CDAE82]/30 bg-black">
      <summary className="cursor-pointer list-none px-5 py-4 text-sm font-medium text-[#CDAE82]">
        + Ajouter un supplément
      </summary>

      <form
        action={createSupplement}
        className="border-t border-white/10 p-5"
      >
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
              placeholder="Exemple : Perles"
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
                placeholder="15"
                className="min-h-11 min-w-0 flex-1 border border-r-0 border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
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
              defaultChecked
              className="h-4 w-4 accent-[#CDAE82]"
            />

            <span className="text-sm text-white/60">
              Rendre ce supplément visible
            </span>
          </label>

          <button
            type="submit"
            className="min-h-11 bg-[#CDAE82] px-5 text-xs font-semibold uppercase tracking-[0.13em] text-black transition hover:bg-[#ddc29b]"
          >
            Créer le supplément
          </button>
        </div>
      </form>
    </details>
  );
}