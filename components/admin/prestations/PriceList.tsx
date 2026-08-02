import AddPriceForm from "./AddPriceForm";
import PriceCard from "./PriceCard";

type Price = {
  id: string;
  label: string;
  price: number | string;
  price_prefix: string | null;
  duration: string | null;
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
  return (
    <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#CDAE82]">
            Tarification
          </p>

          <h2 className="mt-3 text-2xl font-light text-white">
            Tarifs
          </h2>
        </div>

        <span className="text-sm text-white/35">
          {prices.length} tarif
          {prices.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {prices.length === 0 ? (
          <p className="border border-dashed border-white/10 p-6 text-center text-sm text-white/35">
            Aucun tarif enregistré.
          </p>
        ) : (
          prices.map((price) => (
            <PriceCard
              key={price.id}
              hairstyleId={hairstyleId}
              price={price}
            />
          ))
        )}

        <AddPriceForm hairstyleId={hairstyleId} />
      </div>
    </section>
  );
}