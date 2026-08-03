import Link from "next/link";
import { notFound } from "next/navigation";

import DownloadBookingPdfButton from "@/components/admin/DownloadBookingPdfButton";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  CircleCheckBig,
  Clock3,
  Euro,
  Mail,
  MessageSquareText,
  Phone,
  Scissors,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase-admin";

import { updateReservationStatus } from "../actions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function InstagramIcon({
  size = 14,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="20"
        height="20"
        x="2"
        y="2"
        rx="5"
        ry="5"
      />

      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />

      <line
        x1="17.5"
        x2="17.51"
        y1="6.5"
        y2="6.5"
      />
    </svg>
  );
}

interface ReservationDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface AvailabilityDayRelation {
  availability_date: string;
  is_available: boolean | null;
  note: string | null;
}

interface AppointmentSlotRelation {
  id: string;
  start_time: string;
  status: string | null;
  availability_days:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null;
}

interface BookingRow {
  id: string;
  appointment_slot_id: string | null;

  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_instagram: string | null;

  service: string | null;
  option_name: string | null;
  supplements: string[] | null;

  estimated_price: number | null;

  customer_message: string | null;

  status: string | null;

  created_at: string | null;
  updated_at: string | null;

  appointment_slots:
    | AppointmentSlotRelation
    | AppointmentSlotRelation[]
    | null;
}

function getRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

function formatAppointmentDate(
  value?: string | null,
) {
  if (!value) {
    return "Date inconnue";
  }

  const date = new Date(`${value}T12:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return "Date inconnue";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatAppointmentTime(
  value?: string | null,
) {
  if (!value) {
    return "--:--";
  }

  return value.slice(0, 5);
}

function formatCreatedDate(
  value?: string | null,
) {
  if (!value) {
    return "Date inconnue";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date inconnue";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatCreatedTime(
  value?: string | null,
) {
  if (!value) {
    return "--:--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatPrice(value: number | null) {
  if (typeof value !== "number") {
    return "À confirmer";
  }

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function getStatusLabel(status: string | null) {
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
}

function getStatusClasses(
  status: string | null,
) {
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
}

function getSlotStatusLabel(
  status: string | null | undefined,
) {
  switch (status) {
    case "available":
      return "Disponible";

    case "booked":
      return "Réservé";

    case "blocked":
      return "Bloqué";

    default:
      return "Inconnu";
  }
}

function getSlotStatusClasses(
  status: string | null | undefined,
) {
  switch (status) {
    case "available":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";

    case "booked":
      return "border-[#c8a97e]/20 bg-[#c8a97e]/10 text-[#dec29c]";

    case "blocked":
      return "border-red-500/20 bg-red-500/10 text-red-300";

    default:
      return "border-white/10 bg-white/[0.04] text-white/45";
  }
}

function getInstagramUrl(
  instagram?: string | null,
) {
  if (!instagram) {
    return null;
  }

  const username = instagram
    .trim()
    .replace(/^@/, "");

  if (!username) {
    return null;
  }

  return `https://www.instagram.com/${encodeURIComponent(
    username,
  )}/`;
}

function ReservationStatusActions({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: string | null;
}) {
  const status = currentStatus ?? "pending";

  return (
    <div className="grid gap-3">
      {status === "pending" && (
        <form action={updateReservationStatus}>
          <input
            type="hidden"
            name="bookingId"
            value={bookingId}
          />

          <input
            type="hidden"
            name="status"
            value="confirmed"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <Check size={17} />
            Confirmer la réservation
          </button>
        </form>
      )}

      {(status === "pending" ||
        status === "confirmed") && (
        <form action={updateReservationStatus}>
          <input
            type="hidden"
            name="bookingId"
            value={bookingId}
          />

          <input
            type="hidden"
            name="status"
            value="cancelled"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <X size={17} />
            Annuler la réservation
          </button>
        </form>
      )}

      {status === "confirmed" && (
        <form action={updateReservationStatus}>
          <input
            type="hidden"
            name="bookingId"
            value={bookingId}
          />

          <input
            type="hidden"
            name="status"
            value="completed"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20"
          >
            <CircleCheckBig size={17} />
            Marquer comme terminée
          </button>
        </form>
      )}

      {status === "completed" && (
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-4 text-center text-sm text-blue-200">
          Cette prestation est terminée.
        </div>
      )}

      {status === "cancelled" && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-4 text-center text-sm text-red-200">
          Cette réservation a été annulée et son créneau a été libéré.
        </div>
      )}
    </div>
  );
}

export default async function ReservationDetailPage({
  params,
}: ReservationDetailPageProps) {
  const { id } = await params;

 const { data, error } = await supabaseAdmin
  .from("bookings")
  .select(`
    id,
    appointment_slot_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_instagram,
    service,
    option_name,
    supplements,
    estimated_price,
    customer_message,
    status,
    created_at,
    updated_at,
    appointment_slots (
      id,
      start_time,
      status,
      availability_days (
        availability_date,
        is_available,
        note
      )
    )
  `)
  .eq("id", id)
  .maybeSingle();

/*
 * Une réservation supprimée n'est pas une erreur.
 * On affiche simplement la page 404.
 */
if (!data && !error) {
  notFound();
}

/*
 * Ici seulement, il s'agit d'une vraie erreur Supabase.
 */
if (error) {
  console.error(
    "Erreur chargement détail réservation :",
    {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    },
  );

  throw new Error(
    "Impossible de charger la réservation.",
  );
}
  const reservation =
    data as unknown as BookingRow;

  const appointmentSlot = getRelation(
    reservation.appointment_slots,
  );

  const availabilityDay = getRelation(
    appointmentSlot?.availability_days ?? null,
  );

  const instagramUrl = getInstagramUrl(
    reservation.customer_instagram,
  );

  return (
    <section className="mx-auto max-w-[1250px]">
      <Link
        href="/admin/reservations"
        className="inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-[#c8a97e]"
      >
        <ArrowLeft size={17} />
        Retour aux réservations
      </Link>

      <div className="mt-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-[#c8a97e]">
            Détail de la réservation
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {reservation.customer_name ?? "Cliente"}
          </h1>

          <p className="mt-2 break-all text-sm text-white/40">
            Référence : {reservation.id}
          </p>
        </div>

        <span
          className={`w-fit rounded-full border px-4 py-2 text-sm font-medium ${getStatusClasses(
            reservation.status,
          )}`}
        >
          {getStatusLabel(reservation.status)}
        </span>
      </div>

      <div className="mt-8 grid gap-7 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-7">
          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#c8a97e]/10 p-3 text-[#c8a97e]">
                <CalendarDays size={21} />
              </div>

              <div>
                <p className="text-sm text-white/40">
                  Rendez-vous
                </p>

                <h2 className="text-lg font-semibold text-white">
                  Date et heure
                </h2>
              </div>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
                <div className="flex items-center gap-2 text-sm text-white/40">
                  <CalendarDays size={16} />
                  Date
                </div>

                <p className="mt-3 font-medium capitalize text-white">
                  {formatAppointmentDate(
                    availabilityDay?.availability_date,
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
                <div className="flex items-center gap-2 text-sm text-white/40">
                  <Clock3 size={16} />
                  Heure de début
                </div>

                <p className="mt-3 text-2xl font-semibold text-[#c8a97e]">
                  {formatAppointmentTime(
                    appointmentSlot?.start_time,
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getSlotStatusClasses(
                  appointmentSlot?.status,
                )}`}
              >
                Créneau :{" "}
                {getSlotStatusLabel(
                  appointmentSlot?.status,
                )}
              </span>

              {!appointmentSlot && (
                <span className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
                  Aucun créneau associé
                </span>
              )}
            </div>

            {availabilityDay?.note && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                  Note du planning
                </p>

                <p className="mt-2 text-sm leading-6 text-white/55">
                  {availabilityDay.note}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/[0.05] p-3 text-[#c8a97e]">
                <UserRound size={21} />
              </div>

              <div>
                <p className="text-sm text-white/40">
                  Coordonnées
                </p>

                <h2 className="text-lg font-semibold text-white">
                  Informations cliente
                </h2>
              </div>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#101010] p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                  Nom
                </p>

                <p className="mt-3 font-medium text-white">
                  {reservation.customer_name ??
                    "Non renseigné"}
                </p>
              </div>

              {reservation.customer_phone ? (
                <a
                  href={`tel:${reservation.customer_phone}`}
                  className="rounded-2xl bg-[#101010] p-5 transition hover:bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                    <Phone size={14} />
                    Téléphone
                  </div>

                  <p className="mt-3 font-medium text-white">
                    {reservation.customer_phone}
                  </p>
                </a>
              ) : (
                <div className="rounded-2xl bg-[#101010] p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                    <Phone size={14} />
                    Téléphone
                  </div>

                  <p className="mt-3 font-medium text-white/45">
                    Non renseigné
                  </p>
                </div>
              )}

              {reservation.customer_email ? (
                <a
                  href={`mailto:${reservation.customer_email}`}
                  className="rounded-2xl bg-[#101010] p-5 transition hover:bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                    <Mail size={14} />
                    Adresse e-mail
                  </div>

                  <p className="mt-3 break-all font-medium text-white">
                    {reservation.customer_email}
                  </p>
                </a>
              ) : (
                <div className="rounded-2xl bg-[#101010] p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                    <Mail size={14} />
                    Adresse e-mail
                  </div>

                  <p className="mt-3 font-medium text-white/45">
                    Non renseignée
                  </p>
                </div>
              )}

              {instagramUrl &&
              reservation.customer_instagram ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-[#c8a97e]/15 bg-[#101010] p-5 transition hover:border-[#c8a97e]/40 hover:bg-[#c8a97e]/[0.06]"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                   <InstagramIcon
  size={14}
  className="text-[#c8a97e]"
/>
                    Instagram
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="break-all font-medium text-[#c8a97e] transition group-hover:text-[#dec29c]">
                      {reservation.customer_instagram}
                    </p>

                    <span className="text-xs text-white/30 transition group-hover:text-white/60">
                      Ouvrir ↗
                    </span>
                  </div>
                </a>
              ) : (
                <div className="rounded-2xl bg-[#101010] p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                    <InstagramIcon
  size={14}
  className="text-[#c8a97e]"
/>
                    Instagram
                  </div>

                  <p className="mt-3 font-medium text-white/45">
                    Non renseigné
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#c8a97e]/10 p-3 text-[#c8a97e]">
                <Scissors size={21} />
              </div>

              <div>
                <p className="text-sm text-white/40">
                  Choix de la cliente
                </p>

                <h2 className="text-lg font-semibold text-white">
                  Prestation
                </h2>
              </div>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#101010] p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                  Prestation
                </p>

                <p className="mt-3 font-medium text-white">
                  {reservation.service ??
                    "Non renseignée"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#101010] p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                  Option
                </p>

                <p className="mt-3 font-medium text-white">
                  {reservation.option_name ||
                    "Aucune option"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#101010] p-5 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                  <Sparkles size={14} />
                  Suppléments
                </div>

                {reservation.supplements &&
                reservation.supplements.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {reservation.supplements.map(
                      (supplement) => (
                        <span
                          key={supplement}
                          className="rounded-full border border-[#c8a97e]/20 bg-[#c8a97e]/10 px-3 py-1.5 text-xs text-[#dec29c]"
                        >
                          {supplement}
                        </span>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-white/45">
                    Aucun supplément
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-[#101010] p-5 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/30">
                  <MessageSquareText size={14} />
                  Message
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/60">
                  {reservation.customer_message ||
                    "La cliente n’a ajouté aucun message."}
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-7">
          <section className="rounded-[30px] border border-[#c8a97e]/20 bg-[#c8a97e]/10 p-6 sm:p-7">
            <div className="flex items-center gap-3 text-[#dec29c]">
              <Euro size={21} />

              <p className="text-sm uppercase tracking-[0.2em]">
                Prix estimé
              </p>
            </div>

            <p className="mt-5 text-4xl font-semibold text-white">
              {formatPrice(
                reservation.estimated_price,
              )}
            </p>

            <p className="mt-3 text-sm leading-6 text-white/45">
              Ce montant reste estimatif et peut
              être ajusté selon la prestation
              finale.
            </p>
          </section>

          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-7">
            <h2 className="text-lg font-semibold text-white">
              Modifier le statut
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Confirmez, annulez ou terminez le
              rendez-vous depuis cette page.
            </p>

            <div className="mt-6">
              <ReservationStatusActions
                bookingId={reservation.id}
                currentStatus={reservation.status}
              />
            </div>
          </section>

          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-7">
            <h2 className="text-lg font-semibold text-white">
              Documents
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Téléchargez la fiche PDF de cette réservation.
            </p>

            <div className="mt-6">
              <DownloadBookingPdfButton
                bookingId={reservation.id}
              />
            </div>
          </section>

          <section className="rounded-[30px] border border-white/10 bg-[#161616] p-6 sm:p-7">
            <p className="text-xs uppercase tracking-[0.2em] text-white/30">
              Réservation créée le
            </p>

            <p className="mt-3 text-sm capitalize text-white/65">
              {formatCreatedDate(
                reservation.created_at,
              )}
            </p>

            <p className="mt-1 text-sm text-[#c8a97e]">
              {formatCreatedTime(
                reservation.created_at,
              )}
            </p>
          </section>
        </aside>
      </div>
    </section>
  );
}