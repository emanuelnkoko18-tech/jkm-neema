"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import {
  createHairstyle,
  type CreateHairstyleState,
} from "@/app/admin/prestations/actions";

type Category = {
  id: string;
  name: string;
};

type PriceField = {
  id: string;
  label: string;
  price: string;
  image: string;
  duration: string;
};

type SupplementField = {
  id: string;
  label: string;
  price: string;
};

type HairstyleFormProps = {
  categories: Category[];
};

const initialState: CreateHairstyleState = {};

function newPrice(): PriceField {
  return {
    id: crypto.randomUUID(),
    label: "",
    price: "",
    image: "",
    duration: "",
  };
}

function newSupplement(): SupplementField {
  return {
    id: crypto.randomUUID(),
    label: "",
    price: "",
  };
}

export default function HairstyleForm({
  categories,
}: HairstyleFormProps) {
  const [state, formAction, pending] = useActionState(
    createHairstyle,
    initialState,
  );

  const [prices, setPrices] = useState<PriceField[]>([newPrice()]);
  const [supplements, setSupplements] = useState<SupplementField[]>([]);

  function updatePrice(
    id: string,
    field: keyof Omit<PriceField, "id">,
    value: string,
  ) {
    setPrices((current) =>
      current.map((price) =>
        price.id === id ? { ...price, [field]: value } : price,
      ),
    );
  }

  function removePrice(id: string) {
    setPrices((current) => {
      if (current.length === 1) {
        return current;
      }

      return current.filter((price) => price.id !== id);
    });
  }

  function updateSupplement(
    id: string,
    field: keyof Omit<SupplementField, "id">,
    value: string,
  ) {
    setSupplements((current) =>
      current.map((supplement) =>
        supplement.id === id
          ? { ...supplement, [field]: value }
          : supplement,
      ),
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <input
        type="hidden"
        name="prices"
        value={JSON.stringify(
          prices.map(({ id: _id, ...price }) => price),
        )}
      />

      <input
        type="hidden"
        name="supplements"
        value={JSON.stringify(
          supplements.map(({ id: _id, ...supplement }) => supplement),
        )}
      />

      {state.error ? (
        <div
          role="alert"
          className="border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-200"
        >
          {state.error}
        </div>
      ) : null}

      <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#CDAE82]">
          Informations générales
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-sm text-white/70">
              Nom de la prestation
            </span>

            <input
              type="text"
              name="name"
              required
              placeholder="Ex. Goddess Braids"
              className="mt-2 min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
            />
          </label>

          <label className="block">
            <span className="text-sm text-white/70">Catégorie</span>

            <select
              name="categoryId"
              required
              defaultValue=""
              className="mt-2 min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition focus:border-[#CDAE82]"
            >
              <option value="" disabled>
                Choisir une catégorie
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-5 block">
          <span className="text-sm text-white/70">Description</span>

          <textarea
            name="description"
            rows={5}
            required
            placeholder="Décris la coiffure, son rendu et ses particularités."
            className="mt-2 w-full resize-y border border-white/10 bg-black px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
          />
        </label>

        <label className="mt-5 block">
          <span className="text-sm text-white/70">
            Chemin de l’image principale
          </span>

          <input
            type="text"
            name="image"
            required
            placeholder="/images/goddess-braids.jpg"
            className="mt-2 min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#CDAE82]"
          />

          <span className="mt-2 block text-xs text-white/30">
            Pour le moment, l’image doit déjà exister dans le dossier
            public/images.
          </span>
        </label>

        <label className="mt-5 flex items-center gap-3 text-sm text-white/70">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked
            className="h-4 w-4 accent-[#CDAE82]"
          />

          Afficher cette prestation sur le site
        </label>
      </section>

      <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#CDAE82]">
              Tarification
            </p>

            <h2 className="mt-2 text-xl font-light text-white">
              Options de prix
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setPrices((current) => [...current, newPrice()])
            }
            className="border border-[#CDAE82]/40 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#CDAE82] transition hover:bg-[#CDAE82] hover:text-black"
          >
            + Ajouter un tarif
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {prices.map((price, index) => (
            <article
              key={price.id}
              className="border border-white/10 bg-black/40 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">
                  Tarif {index + 1}
                </p>

                <button
                  type="button"
                  onClick={() => removePrice(price.id)}
                  disabled={prices.length === 1}
                  className="text-xs text-white/30 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Supprimer
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="text-xs text-white/50">Intitulé</span>

                  <input
                    type="text"
                    value={price.label}
                    onChange={(event) =>
                      updatePrice(price.id, "label", event.target.value)
                    }
                    placeholder="Carré, Mi-dos, Pose..."
                    className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                  />
                </label>

                <label>
                  <span className="text-xs text-white/50">Prix en €</span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price.price}
                    onChange={(event) =>
                      updatePrice(price.id, "price", event.target.value)
                    }
                    placeholder="50"
                    className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                  />
                </label>

                <label>
                  <span className="text-xs text-white/50">
                    Durée indicative
                  </span>

                  <input
                    type="text"
                    value={price.duration}
                    onChange={(event) =>
                      updatePrice(price.id, "duration", event.target.value)
                    }
                    placeholder="2 h 30"
                    className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                  />
                </label>

                <label>
                  <span className="text-xs text-white/50">
                    Image particulière
                  </span>

                  <input
                    type="text"
                    value={price.image}
                    onChange={(event) =>
                      updatePrice(price.id, "image", event.target.value)
                    }
                    placeholder="/images/modele-mi-dos.jpg"
                    className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                  />
                </label>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#CDAE82]">
              Options
            </p>

            <h2 className="mt-2 text-xl font-light text-white">
              Suppléments
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setSupplements((current) => [
                ...current,
                newSupplement(),
              ])
            }
            className="border border-[#CDAE82]/40 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#CDAE82] transition hover:bg-[#CDAE82] hover:text-black"
          >
            + Ajouter un supplément
          </button>
        </div>

        {supplements.length === 0 ? (
          <p className="mt-6 border border-dashed border-white/10 px-5 py-8 text-center text-sm text-white/30">
            Aucun supplément pour cette prestation.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {supplements.map((supplement, index) => (
              <article
                key={supplement.id}
                className="border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white">
                    Supplément {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setSupplements((current) =>
                        current.filter(
                          (item) => item.id !== supplement.id,
                        ),
                      )
                    }
                    className="text-xs text-white/30 transition hover:text-red-300"
                  >
                    Supprimer
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="text-xs text-white/50">
                      Intitulé
                    </span>

                    <input
                      type="text"
                      value={supplement.label}
                      onChange={(event) =>
                        updateSupplement(
                          supplement.id,
                          "label",
                          event.target.value,
                        )
                      }
                      placeholder="Tresses fines"
                      className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                    />
                  </label>

                  <label>
                    <span className="text-xs text-white/50">
                      Prix en €
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={supplement.price}
                      onChange={(event) =>
                        updateSupplement(
                          supplement.id,
                          "price",
                          event.target.value,
                        )
                      }
                      placeholder="10"
                      className="mt-2 min-h-11 w-full border border-white/10 bg-black px-3 text-sm text-white outline-none focus:border-[#CDAE82]"
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-end">
        <Link
          href="/admin/prestations"
          className="inline-flex min-h-12 items-center justify-center border border-white/10 px-6 text-xs font-semibold uppercase tracking-[0.15em] text-white/60 transition hover:border-white/30 hover:text-white"
        >
          Annuler
        </Link>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-[#CDAE82] px-7 text-xs font-semibold uppercase tracking-[0.15em] text-black transition hover:bg-[#ddc29b] disabled:cursor-wait disabled:opacity-50"
        >
          {pending ? "Enregistrement..." : "Créer la prestation"}
        </button>
      </div>
    </form>
  );
}