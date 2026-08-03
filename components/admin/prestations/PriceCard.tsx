import {
  deletePrice,
  updatePrice,
} from "@/app/admin/prestations/[id]/actions";

import PriceImageUploader from "./PriceImageUploader";

type PriceCardProps = {
  hairstyleId: string;

  price: {
    id: string;
    label: string;
    price: number | string;
    price_prefix: string | null;
    duration: string | null;
    image: string | null;
    is_active: boolean;
  };
};

export default function PriceCard({
  hairstyleId,
  price,
}: PriceCardProps) {
  return (
    <article className="border border-white/10 bg-black p-5">
      <form action={updatePrice}>
        <input
          type="hidden"
          name="id"
          value={price.id}
        />

        <input
          type="hidden"
          name="hairstyle_id"
          value={hairstyleId}
        />

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              Photo de cette option
            </p>

            <PriceImageUploader
              hairstyleId={
                hairstyleId
              }
              priceId={price.id}
              label={price.label}
              initialImage={
                price.image
              }
            />
          </div>

          <div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Libellé
                </span>

                <input
                  type="text"
                  name="label"
                  required
                  defaultValue={
                    price.label
                  }
                  placeholder="Exemple : Mi-dos"
                  className="min-h-11 w-full border border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition focus:border-[#CDAE82]"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Prix
                </span>

                <div className="flex">
                  <input
                    type="number"
                    name="price"
                    required
                    min="0"
                    step="0.01"
                    defaultValue={
                      price.price
                    }
                    className="min-h-11 min-w-0 flex-1 border border-r-0 border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition focus:border-[#CDAE82]"
                  />

                  <span className="flex min-h-11 items-center border border-white/10 bg-[#181818] px-4 text-sm text-white/50">
                    €
                  </span>
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Préfixe
                </span>

                <select
                  name="price_prefix"
                  defaultValue={
                    price.price_prefix ??
                    ""
                  }
                  className="min-h-11 w-full border border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition focus:border-[#CDAE82]"
                >
                  <option value="">
                    Aucun préfixe
                  </option>

                  <option value="À partir de">
                    À partir de
                  </option>

                  <option value="Dès">
                    Dès
                  </option>

                  <option value="Environ">
                    Environ
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Durée
                </span>

                <input
                  type="text"
                  name="duration"
                  defaultValue={
                    price.duration ??
                    ""
                  }
                  placeholder="Exemple : 4 h"
                  className="min-h-11 w-full border border-white/10 bg-[#111] px-3 text-sm text-white outline-none transition focus:border-[#CDAE82]"
                />
              </label>
            </div>

            <div className="mt-5 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={
                    price.is_active
                  }
                  className="h-4 w-4 accent-[#CDAE82]"
                />

                <span className="text-sm text-white/60">
                  Tarif visible
                </span>
              </label>

              <button
                type="submit"
                className="min-h-11 bg-[#CDAE82] px-5 text-xs font-semibold uppercase tracking-[0.13em] text-black transition hover:bg-[#ddc29b]"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      </form>

      <form
        action={deletePrice}
        className="mt-4 flex justify-end border-t border-white/5 pt-4"
      >
        <input
          type="hidden"
          name="id"
          value={price.id}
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
          Supprimer ce tarif
        </button>
      </form>
    </article>
  );
}