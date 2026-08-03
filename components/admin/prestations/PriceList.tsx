import AddPriceForm from "./AddPriceForm";
import PriceCard from "./PriceCard";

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

type PriceListProps = {
  hairstyleId: string;
  prices: Price[];
};

export default function PriceList({
  hairstyleId,
  prices,
}: PriceListProps) {
  const sortedPrices = [...prices].sort(
    (a, b) => a.position - b.position,
  );

  return (
    <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#CDAE82]">
            Tarifs
          </p>

          <h2 className="mt-3 text-2xl font-light text-white">
            Options et longueurs
          </h2>

          <p className="mt-2 text-sm leading-6 text-white/45">
            Gérez les tarifs, les durées et les photos
            associées à chaque option.
          </p>
        </div>

        <p className="text-sm text-white/40">
          {sortedPrices.length} tarif
          {sortedPrices.length > 1 ? "s" : ""}
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {sortedPrices.length > 0 ? (
          sortedPrices.map((price) => (
            <PriceCard
              key={price.id}
              hairstyleId={hairstyleId}
              price={price}
            />
          ))
        ) : (
          <div className="border border-dashed border-white/10 px-5 py-10 text-center text-sm text-white/35">
            Aucun tarif enregistré pour cette prestation.
          </div>
        )}

        <AddPriceForm hairstyleId={hairstyleId} />
      </div>
    </section>
  );
}