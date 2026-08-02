import AddSupplementForm from "./AddSupplementForm";
import SupplementCard from "./SupplementCard";

type Supplement = {
  id: string;
  label: string;
  price: number | string;
  position: number;
  is_active: boolean;
};

type SupplementListProps = {
  hairstyleId: string;
  supplements: Supplement[];
};

export default function SupplementList({
  hairstyleId,
  supplements,
}: SupplementListProps) {
  return (
    <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#CDAE82]">
            Options
          </p>

          <h2 className="mt-3 text-2xl font-light text-white">
            Suppléments
          </h2>

          <p className="mt-2 text-sm leading-6 text-white/35">
            Ajoute les options que la cliente peut choisir en
            complément de la prestation.
          </p>
        </div>

        <span className="shrink-0 text-sm text-white/35">
          {supplements.length} supplément
          {supplements.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {supplements.length === 0 ? (
          <p className="border border-dashed border-white/10 p-6 text-center text-sm text-white/35">
            Aucun supplément enregistré.
          </p>
        ) : (
          supplements.map((supplement) => (
            <SupplementCard
              key={supplement.id}
              hairstyleId={hairstyleId}
              supplement={supplement}
            />
          ))
        )}

        <AddSupplementForm hairstyleId={hairstyleId} />
      </div>
    </section>
  );
}