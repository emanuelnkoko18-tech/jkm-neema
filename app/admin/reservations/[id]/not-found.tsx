import Link from "next/link";
import { CalendarX2 } from "lucide-react";

export default function ReservationNotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#c8a97e]/20 bg-[#c8a97e]/10 text-[#c8a97e]">
          <CalendarX2 size={34} />
        </div>

        <h1 className="mt-6 text-3xl font-semibold text-white">
          Réservation introuvable
        </h1>

        <p className="mt-3 leading-7 text-white/45">
          Cette réservation n’existe plus ou son lien est incorrect.
        </p>

        <Link
          href="/admin/reservations"
          className="mt-7 inline-flex rounded-2xl bg-[#c8a97e] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#dec29c]"
        >
          Retour aux réservations
        </Link>
      </div>
    </section>
  );
}