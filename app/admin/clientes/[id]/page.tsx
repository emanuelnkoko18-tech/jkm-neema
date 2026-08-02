import Link from "next/link";
import { notFound } from "next/navigation";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Customer = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  birthday: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  total_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_spent: number;
  first_booking_at: string | null;
  last_booking_created_at: string | null;
  last_service: string | null;
};

type Booking = {
  id: string;
  slot_id: string | null;
  appointment_slot_id: string | null;
  customer_id: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  service: string | null;
  option_name: string | null;
  supplements: unknown;
  estimated_price: number | null;
  customer_message: string | null;
  status: string | null;
  salon_address: string | null;
  created_at: string;
  updated_at: string;
};

function formatPrice(value: number | null | undefined) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "Non renseignée";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date invalide";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
  }).format(date);
}

function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return "Non renseignée";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date invalide";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getStatusLabel(status: string | null) {
  switch (status) {
    case "pending":
      return "En attente";

    case "confirmed":
      return "Confirmée";

    case "completed":
      return "Terminée";

    case "cancelled":
      return "Annulée";

    case "rejected":
      return "Refusée";

    case "no_show":
      return "Absente";

    default:
      return status || "Inconnu";
  }
}

function getStatusClasses(status: string | null) {
  switch (status) {
    case "confirmed":
      return "border-blue-400/20 bg-blue-400/10 text-blue-200";

    case "completed":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-200";

    case "cancelled":
    case "rejected":
      return "border-red-400/20 bg-red-400/10 text-red-200";

    case "no_show":
      return "border-orange-400/20 bg-orange-400/10 text-orange-200";

    case "pending":
      return "border-amber-400/20 bg-amber-400/10 text-amber-200";

    default:
      return "border-white/10 bg-white/5 text-white/60";
  }
}

function getCustomerInitials(fullName: string) {
  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return initials || "CL";
}

function getCustomerStatus(customer: Customer) {
  if (customer.total_bookings === 0) {
    return "Nouvelle cliente";
  }

  if (customer.completed_bookings >= 5) {
    return "Cliente fidèle";
  }

  if (customer.last_booking_created_at) {
    const lastBooking = new Date(
      customer.last_booking_created_at,
    ).getTime();

    const inactiveLimit =
      Date.now() - 1000 * 60 * 60 * 24 * 180;

    if (lastBooking < inactiveLimit) {
      return "Inactive";
    }
  }

  return "Active";
}

function normalizeSupplements(value: unknown) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (
          typeof item === "object" &&
          item !== null &&
          "name" in item
        ) {
          return String(item.name);
        }

        return "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => {
            if (typeof item === "string") {
              return item;
            }

            if (
              typeof item === "object" &&
              item !== null &&
              "name" in item
            ) {
              return String(item.name);
            }

            return "";
          })
          .filter(Boolean);
      }
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

export default async function CustomerDetailsPage({
  params,
}: PageProps) {
  await requireAdmin();

  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: customerData, error: customerError },
    { data: bookingsData, error: bookingsError },
  ] = await Promise.all([
    supabase
      .from("customer_crm_summary")
      .select(`
        id,
        full_name,
        email,
        phone,
        birthday,
        notes,
        created_at,
        updated_at,
        total_bookings,
        completed_bookings,
        cancelled_bookings,
        total_spent,
        first_booking_at,
        last_booking_created_at,
        last_service
      `)
      .eq("id", id)
      .maybeSingle(),

    supabase
      .from("bookings")
      .select(`
        id,
        slot_id,
        appointment_slot_id,
        customer_id,
        customer_name,
        customer_email,
        customer_phone,
        service,
        option_name,
        supplements,
        estimated_price,
        customer_message,
        status,
        salon_address,
        created_at,
        updated_at
      `)
      .eq("customer_id", id)
      .order("created_at", {
        ascending: false,
      }),
  ]);

  if (customerError) {
    throw new Error(
      `Impossible de charger la cliente : ${customerError.message}`,
    );
  }

  if (!customerData) {
    notFound();
  }

  if (bookingsError) {
    throw new Error(
      `Impossible de charger les réservations : ${bookingsError.message}`,
    );
  }

  const customer = customerData as Customer;
  const bookings = (bookingsData ?? []) as Booking[];

  const completionRate =
    customer.total_bookings > 0
      ? Math.round(
          (customer.completed_bookings /
            customer.total_bookings) *
            100,
        )
      : 0;

  const averageBasket =
    customer.completed_bookings > 0
      ? customer.total_spent /
        customer.completed_bookings
      : 0;

  const customerStatus = getCustomerStatus(customer);

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <Link
        href="/admin/clientes"
        className="inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-[#CDAE82]"
      >
        <span aria-hidden="true">←</span>
        Retour aux clientes
      </Link>

      <section className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#111]">
        <div className="border-b border-white/10 px-6 py-8 md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#CDAE82]/30 bg-[#CDAE82]/10 text-2xl font-medium text-[#CDAE82]">
                {getCustomerInitials(
                  customer.full_name,
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-light md:text-4xl">
                    {customer.full_name}
                  </h1>

                  <span className="rounded-full border border-[#CDAE82]/20 bg-[#CDAE82]/10 px-3 py-1 text-xs font-medium text-[#CDAE82]">
                    {customerStatus}
                  </span>
                </div>

                <p className="mt-2 text-sm text-white/40">
                  Cliente enregistrée depuis le{" "}
                  {formatDate(customer.created_at)}
                </p>

                {customer.last_service && (
                  <p className="mt-2 text-sm text-white/60">
                    Dernière prestation :{" "}
                    <span className="text-white">
                      {customer.last_service}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {customer.phone && (
                <a
                  href={`tel:${customer.phone}`}
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium transition hover:border-[#CDAE82]/40 hover:text-[#CDAE82]"
                >
                  Appeler
                </a>
              )}

              {customer.email && (
                <a
                  href={`mailto:${customer.email}`}
                  className="rounded-xl bg-[#CDAE82] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#ddc29c]"
                >
                  Envoyer un email
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Réservations"
            value={String(customer.total_bookings)}
            description="Nombre total"
          />

          <StatCard
            label="Terminées"
            value={String(
              customer.completed_bookings,
            )}
            description={`${completionRate}% de réalisation`}
          />

          <StatCard
            label="Total dépensé"
            value={formatPrice(customer.total_spent)}
            description="Réservations terminées"
          />

          <StatCard
            label="Panier moyen"
            value={formatPrice(averageBasket)}
            description="Par prestation terminée"
          />
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-[#111] p-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#CDAE82]">
              Coordonnées
            </p>

            <div className="mt-6 space-y-5">
              <InformationRow
                label="Nom complet"
                value={customer.full_name}
              />

              <InformationRow
                label="Email"
                value={
                  customer.email ?? "Non renseigné"
                }
                href={
                  customer.email
                    ? `mailto:${customer.email}`
                    : undefined
                }
              />

              <InformationRow
                label="Téléphone"
                value={
                  customer.phone ?? "Non renseigné"
                }
                href={
                  customer.phone
                    ? `tel:${customer.phone}`
                    : undefined
                }
              />

              <InformationRow
                label="Anniversaire"
                value={formatDate(
                  customer.birthday,
                )}
              />
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#111] p-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#CDAE82]">
              Activité
            </p>

            <div className="mt-6 space-y-5">
              <InformationRow
                label="Première réservation"
                value={formatDate(
                  customer.first_booking_at,
                )}
              />

              <InformationRow
                label="Dernière réservation"
                value={formatDate(
                  customer.last_booking_created_at,
                )}
              />

              <InformationRow
                label="Réservations annulées"
                value={String(
                  customer.cancelled_bookings,
                )}
              />

              <InformationRow
                label="Dernière prestation"
                value={
                  customer.last_service ??
                  "Aucune prestation"
                }
              />
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#111] p-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#CDAE82]">
              Notes privées
            </p>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="whitespace-pre-wrap text-sm leading-7 text-white/60">
                {customer.notes?.trim() ||
                  "Aucune note enregistrée pour cette cliente."}
              </p>
            </div>
          </section>
        </aside>

        <section className="min-w-0">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111]">
            <div className="flex flex-col gap-3 border-b border-white/10 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#CDAE82]">
                  Historique
                </p>

                <h2 className="mt-2 text-2xl font-light">
                  Réservations
                </h2>
              </div>

              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/50">
                {bookings.length} rendez-vous
              </div>
            </div>

            {bookings.length > 0 ? (
              <div className="divide-y divide-white/10">
                {bookings.map((booking) => {
                  const supplements =
                    normalizeSupplements(
                      booking.supplements,
                    );

                  return (
                    <article
                      key={booking.id}
                      className="p-6 transition hover:bg-white/[0.02]"
                    >
                      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-medium">
                              {booking.service ||
                                "Prestation"}
                            </h3>

                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusClasses(
                                booking.status,
                              )}`}
                            >
                              {getStatusLabel(
                                booking.status,
                              )}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-white/40">
                            Réservation créée le{" "}
                            {formatDateTime(
                              booking.created_at,
                            )}
                          </p>

                          {booking.option_name && (
                            <p className="mt-4 text-sm text-white/70">
                              Option :{" "}
                              <span className="text-white">
                                {
                                  booking.option_name
                                }
                              </span>
                            </p>
                          )}

                          {supplements.length >
                            0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {supplements.map(
                                (supplement) => (
                                  <span
                                    key={supplement}
                                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60"
                                  >
                                    {supplement}
                                  </span>
                                ),
                              )}
                            </div>
                          )}

                          {booking.customer_message && (
                            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                              <p className="text-xs uppercase tracking-wider text-white/30">
                                Message de la cliente
                              </p>

                              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/60">
                                {
                                  booking.customer_message
                                }
                              </p>
                            </div>
                          )}

                          {booking.salon_address && (
                            <p className="mt-4 text-sm text-white/50">
                              Adresse :{" "}
                              {booking.salon_address}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-5 xl:flex-col xl:items-end">
                          <p className="text-xl font-medium text-[#CDAE82]">
                            {formatPrice(
                              booking.estimated_price,
                            )}
                          </p>

                          <Link
                            href={`/admin/reservations/${booking.id}`}
                            className="text-sm font-medium text-[#CDAE82] transition hover:text-white"
                          >
                            Voir la réservation →
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl">
                  📅
                </div>

                <h3 className="mt-5 text-lg font-medium">
                  Aucune réservation
                </h3>

                <p className="mt-2 text-sm text-white/40">
                  Cette cliente ne possède encore
                  aucune réservation associée.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  description: string;
};

function StatCard({
  label,
  value,
  description,
}: StatCardProps) {
  return (
    <div className="bg-[#111] px-6 py-6">
      <p className="text-xs uppercase tracking-wider text-white/40">
        {label}
      </p>

      <p className="mt-3 text-2xl font-light text-white">
        {value}
      </p>

      <p className="mt-2 text-xs text-white/30">
        {description}
      </p>
    </div>
  );
}

type InformationRowProps = {
  label: string;
  value: string;
  href?: string;
};

function InformationRow({
  label,
  value,
  href,
}: InformationRowProps) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-white/30">
        {label}
      </p>

      {href ? (
        <a
          href={href}
          className="mt-2 block break-words text-sm text-white/70 transition hover:text-[#CDAE82]"
        >
          {value}
        </a>
      ) : (
        <p className="mt-2 break-words text-sm text-white/70">
          {value}
        </p>
      )}
    </div>
  );
}