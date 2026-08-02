import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  Eye,
  Mail,
  Phone,
  Search,
  UserRound,
} from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

interface ReservationPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
  }>;
}

interface AvailabilitySlot {
  starts_at: string;
  ends_at?: string | null;
}

interface BookingRow {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  service: string | null;
  option_name: string | null;
  supplements: string[] | null;
  estimated_price: number | null;
  customer_message: string | null;
  status: string | null;
  created_at: string | null;
  availability_slots:
    | AvailabilitySlot
    | AvailabilitySlot[]
    | null;
}

const statusFilters = [
  {
    label: "Toutes",
    value: "all",
  },
  {
    label: "En attente",
    value: "pending",
  },
  {
    label: "Confirmées",
    value: "confirmed",
  },
  {
    label: "Terminées",
    value: "completed",
  },
  {
    label: "Annulées",
    value: "cancelled",
  },
];

const getSlot = (
  relation:
    | AvailabilitySlot
    | AvailabilitySlot[]
    | null,
) => {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
};

const formatAppointmentDate = (value?: string | null) => {
  if (!value) {
    return "Date inconnue";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

const formatAppointmentTime = (value?: string | null) => {
  if (!value) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const formatPrice = (value: number | null) => {
  if (typeof value !== "number") {
    return "À confirmer";
  }

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
};

const getStatusLabel = (status: string | null) => {
  switch (status) {
    case "confirmed":
      return "Confirmée";

    case "cancelled":
      return "Annulée";

    case "completed":
      return "Terminée";

    case "pending":
    default:
      return "En attente";
  }
};

const getStatusClasses = (status: string | null) => {
  switch (status) {
    case "confirmed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";

    case "cancelled":
      return "border-red-500/20 bg-red-500/10 text-red-300";

    case "completed":
      return "border-blue-500/20 bg-blue-500/10 text-blue-300";

    case "pending":
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";
  }
};

export default async function AdminReservationsPage({
  searchParams,
}: ReservationPageProps) {
  const parameters = await searchParams;

  const activeStatus = parameters.status ?? "all";
  const searchValue = parameters.search?.trim() ?? "";

  let query = supabaseAdmin
    .from("bookings")
    .select(`
      id,
      customer_name,
      customer_email,
      customer_phone,
      service,
      option_name,
      supplements,
      estimated_price,
      customer_message,
      status,
      created_at,
      availability_slots (
        starts_at,
        ends_at
      )
    `)
    .order("created_at", {
      ascending: false,
    });

  if (activeStatus !== "all") {
    query = query.eq("status", activeStatus);
  }

  const { data, error } = await query;

  if (error) {
    console.error(
      "Erreur chargement réservations :",
      error,
    );
  }

  const reservations = (
    (data ?? []) as unknown as BookingRow[]
  ).filter((reservation) => {
    if (!searchValue) {
      return true;
    }

    const normalizedSearch = searchValue.toLowerCase();

    const searchableContent = [
      reservation.customer_name,
      reservation.customer_email,
      reservation.customer_phone,
      reservation.service,
      reservation.option_name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableContent.includes(normalizedSearch);
  });

  const pendingCount = reservations.filter(
    (reservation) =>
      reservation.status === "pending",
  ).length;

  return (
    <section className="mx-auto max-w-[1600px]">
      <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-[#c8a97e]">
            Administration
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Réservations
          </h1>

          <p className="mt-2 text-sm text-white/45 sm:text-base">
            Consultez et gérez les rendez-vous de vos clientes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#161616] px-5 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-white/35">
              Résultats
            </p>

            <p className="mt-1 text-xl font-semibold text-white">
              {reservations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-5 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-200/60">
              En attente
            </p>

            <p className="mt-1 text-xl font-semibold text-amber-200">
              {pendingCount}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-[30px] border border-white/10 bg-[#161616] p-5 sm:p-6">
        <form
          action="/admin/reservations"
          method="get"
          className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"
        >
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => {
              const isActive =
                activeStatus === filter.value;

              const href =
                filter.value === "all"
                  ? "/admin/reservations"
                  : `/admin/reservations?status=${filter.value}`;

              return (
                <Link
                  key={filter.value}
                  href={href}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-[#c8a97e] bg-[#c8a97e] text-black"
                      : "border-white/10 bg-white/[0.03] text-white/55 hover:border-[#c8a97e]/50 hover:text-white"
                  }`}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>

          <div className="flex w-full max-w-xl gap-2">
            {activeStatus !== "all" && (
              <input
                type="hidden"
                name="status"
                value={activeStatus}
              />
            )}

            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-[#0f0f0f] px-4 transition focus-within:border-[#c8a97e]/60">
              <Search
                size={18}
                className="shrink-0 text-white/35"
              />

              <input
                type="search"
                name="search"
                defaultValue={searchValue}
                placeholder="Nom, téléphone, e-mail ou prestation..."
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-white/30"
              />
            </label>

            <button
              type="submit"
              className="rounded-2xl bg-[#c8a97e] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#dec29c]"
            >
              Rechercher
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          Impossible de charger les réservations. Vérifiez la table
          `bookings` et sa relation avec `availability_slots`.
        </div>
      )}

      <div className="mt-7 overflow-hidden rounded-[30px] border border-white/10 bg-[#161616]">
        {reservations.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
            <div className="rounded-full border border-[#c8a97e]/20 bg-[#c8a97e]/10 p-5 text-[#c8a97e]">
              <CalendarDays size={30} />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-white">
              Aucune réservation trouvée
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/40">
              Modifiez votre recherche ou sélectionnez un autre statut.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1100px]">
                <thead className="border-b border-white/10 bg-white/[0.025]">
                  <tr className="text-left text-xs uppercase tracking-[0.16em] text-white/35">
                    <th className="px-6 py-5 font-medium">
                      Rendez-vous
                    </th>

                    <th className="px-6 py-5 font-medium">
                      Cliente
                    </th>

                    <th className="px-6 py-5 font-medium">
                      Prestation
                    </th>

                    <th className="px-6 py-5 font-medium">
                      Prix
                    </th>

                    <th className="px-6 py-5 font-medium">
                      Statut
                    </th>

                    <th className="px-6 py-5 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {reservations.map((reservation) => {
                    const slot = getSlot(
                      reservation.availability_slots,
                    );

                    return (
                      <tr
                        key={reservation.id}
                        className="transition hover:bg-white/[0.025]"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-[#c8a97e]/10 p-2.5 text-[#c8a97e]">
                              <Clock3 size={18} />
                            </div>

                            <div>
                              <p className="font-medium capitalize text-white">
                                {formatAppointmentDate(
                                  slot?.starts_at,
                                )}
                              </p>

                              <p className="mt-1 text-sm font-semibold text-[#c8a97e]">
                                {formatAppointmentTime(
                                  slot?.starts_at,
                                )}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/45">
                              <UserRound size={18} />
                            </div>

                            <div>
                              <p className="font-medium text-white">
                                {reservation.customer_name ??
                                  "Cliente"}
                              </p>

                              <div className="mt-1 flex items-center gap-2 text-xs text-white/40">
                                <Phone size={12} />

                                <span>
                                  {reservation.customer_phone ??
                                    "Non renseigné"}
                                </span>
                              </div>

                              <div className="mt-1 flex items-center gap-2 text-xs text-white/35">
                                <Mail size={12} />

                                <span>
                                  {reservation.customer_email ??
                                    "Non renseigné"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-medium text-white">
                            {reservation.service ??
                              "Prestation"}
                          </p>

                          {reservation.option_name && (
                            <p className="mt-1 text-sm text-white/40">
                              {reservation.option_name}
                            </p>
                          )}

                          {reservation.supplements &&
                            reservation.supplements.length >
                              0 && (
                              <p className="mt-1 max-w-[250px] truncate text-xs text-white/30">
                                {
                                  reservation.supplements.join(
                                    ", ",
                                  )
                                }
                              </p>
                            )}
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold text-white">
                            {formatPrice(
                              reservation.estimated_price,
                            )}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusClasses(
                              reservation.status,
                            )}`}
                          >
                            {getStatusLabel(
                              reservation.status,
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <Link
                            href={`/admin/reservations/${reservation.id}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-white/65 transition hover:border-[#c8a97e]/50 hover:text-[#c8a97e]"
                          >
                            <Eye size={16} />
                            Voir
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-white/10 lg:hidden">
              {reservations.map((reservation) => {
                const slot = getSlot(
                  reservation.availability_slots,
                );

                return (
                  <article
                    key={reservation.id}
                    className="p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-[#c8a97e]">
                          {formatAppointmentTime(
                            slot?.starts_at,
                          )}
                        </p>

                        <p className="mt-1 text-sm capitalize text-white/45">
                          {formatAppointmentDate(
                            slot?.starts_at,
                          )}
                        </p>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusClasses(
                          reservation.status,
                        )}`}
                      >
                        {getStatusLabel(
                          reservation.status,
                        )}
                      </span>
                    </div>

                    <div className="mt-5">
                      <h2 className="text-lg font-medium text-white">
                        {reservation.customer_name ??
                          "Cliente"}
                      </h2>

                      <p className="mt-2 text-sm text-white/50">
                        {reservation.service ??
                          "Prestation"}
                      </p>

                      {reservation.option_name && (
                        <p className="mt-1 text-xs text-white/35">
                          Option :{" "}
                          {reservation.option_name}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 grid gap-2 text-sm text-white/40">
                      <div className="flex items-center gap-2">
                        <Phone size={14} />
                        {reservation.customer_phone ??
                          "Non renseigné"}
                      </div>

                      <div className="flex items-center gap-2">
                        <Mail size={14} />
                        {reservation.customer_email ??
                          "Non renseigné"}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <p className="font-semibold text-white">
                        {formatPrice(
                          reservation.estimated_price,
                        )}
                      </p>

                      <Link
                        href={`/admin/reservations/${reservation.id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#c8a97e] px-4 py-2 text-sm font-semibold text-black"
                      >
                        <Eye size={16} />
                        Voir
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}