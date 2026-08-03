import Link from "next/link";

import DashboardHeader from "./dashboard/DashboardHeader";
import DashboardStats from "./dashboard/DashboardStats";

import { supabaseAdmin } from "@/lib/supabase-admin";
import DashboardCharts from "./dashboard/DashboardCharts";

import {
  buildDashboardChartsData,
  buildDashboardInsightsData,
} from "./dashboard/dashboard-utils";
import DashboardInsights from "./dashboard/DashboardInsights";
import RealtimeDashboard from "./dashboard/RealtimeDashboard";

import type {
  DashboardAppointmentSlotRelation,
  DashboardAvailabilityDayRelation,
  DashboardBooking,
  DashboardBookingRow,
  DashboardStatsData,
} from "./dashboard/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function getSingleRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (!relation) {
    return null;
  }

  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

function formatDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat(
    "fr-CA",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "Europe/Paris",
    },
  ).formatToParts(date);

  const year =
    parts.find((part) => part.type === "year")
      ?.value ?? "";

  const month =
    parts.find((part) => part.type === "month")
      ?.value ?? "";

  const day =
    parts.find((part) => part.type === "day")
      ?.value ?? "";

  return `${year}-${month}-${day}`;
}

function createDateFromKey(dateKey: string) {
  return new Date(`${dateKey}T12:00:00`);
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);

  result.setDate(result.getDate() + amount);

  return result;
}

function getWeekBounds(date: Date) {
  const currentDay =
    (date.getDay() + 6) % 7;

  const monday = addDays(
    date,
    -currentDay,
  );

  const sunday = addDays(monday, 6);

  return {
    firstDateKey: formatDateKey(monday),
    lastDateKey: formatDateKey(sunday),
  };
}

function getMonthBounds(date: Date) {
  const firstDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    12,
  );

  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    12,
  );

  return {
    firstDateKey: formatDateKey(firstDay),
    lastDateKey: formatDateKey(lastDay),
  };
}

function formatTime(value: string) {
  return value.slice(0, 5);
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "En attente",
    confirmed: "Confirmée",
    completed: "Terminée",
    cancelled: "Annulée",
  };

  return labels[status] ?? status;
}

function getStatusClassName(status: string) {
  const styles: Record<string, string> = {
    pending:
      "border-amber-500/30 bg-amber-500/10 text-amber-300",
    confirmed:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    completed:
      "border-blue-500/30 bg-blue-500/10 text-blue-300",
    cancelled:
      "border-red-500/30 bg-red-500/10 text-red-300",
  };

  return (
    styles[status] ??
    "border-zinc-700 bg-zinc-800/40 text-zinc-300"
  );
}

export default async function AdminDashboardPage() {
  const currentDate = new Date();
  const todayDateKey = formatDateKey(currentDate);

  const currentDateAtNoon =
    createDateFromKey(todayDateKey);

  const {
    firstDateKey: weekFirstDateKey,
    lastDateKey: weekLastDateKey,
  } = getWeekBounds(currentDateAtNoon);

  const {
    firstDateKey: monthFirstDateKey,
    lastDateKey: monthLastDateKey,
  } = getMonthBounds(currentDateAtNoon);

  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(
      `
        id,
        customer_name,
        customer_email,
        customer_phone,
        service,
        option_name,
        estimated_price,
        status,
        created_at,
        appointment_slots (
          start_time,
          availability_days (
            availability_date
          )
        )
      `,
    )
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Erreur chargement tableau de bord :",
      {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      },
    );
  }

  const bookings = (
    (data ?? []) as DashboardBookingRow[]
  )
    .map(
      (
        booking,
      ): DashboardBooking | null => {
        const appointmentSlot =
          getSingleRelation(
            booking.appointment_slots as DashboardAppointmentSlotRelation,
          );

        const availabilityDay =
          getSingleRelation(
            appointmentSlot?.availability_days as DashboardAvailabilityDayRelation,
          );

        if (
          !appointmentSlot?.start_time ||
          !availabilityDay?.availability_date
        ) {
          return null;
        }

        return {
  id: booking.id,
  customerName: booking.customer_name,
  customerEmail: booking.customer_email,
  customerPhone: booking.customer_phone,
  service: booking.service,
  optionName: booking.option_name,
  estimatedPrice: Number(
    booking.estimated_price ?? 0,
  ),
  status: booking.status,
  appointmentDate:
    availabilityDay.availability_date,
  startTime:
    appointmentSlot.start_time,
  createdAt: booking.created_at,
};
      },
    )
    .filter(
      (
        booking,
      ): booking is DashboardBooking =>
        booking !== null,
    )
    .sort((firstBooking, secondBooking) => {
      const firstDateTime = `${firstBooking.appointmentDate}T${firstBooking.startTime}`;
      const secondDateTime = `${secondBooking.appointmentDate}T${secondBooking.startTime}`;

      return firstDateTime.localeCompare(
        secondDateTime,
      );
    });

  const activeBookings = bookings.filter(
    (booking) =>
      booking.status !== "cancelled",
  );

  const todayBookings =
    activeBookings.filter(
      (booking) =>
        booking.appointmentDate ===
        todayDateKey,
    );

  const weekBookings =
    activeBookings.filter(
      (booking) =>
        booking.appointmentDate >=
          weekFirstDateKey &&
        booking.appointmentDate <=
          weekLastDateKey,
    );

  const monthBookings =
    activeBookings.filter(
      (booking) =>
        booking.appointmentDate >=
          monthFirstDateKey &&
        booking.appointmentDate <=
          monthLastDateKey,
    );

  const monthlyRevenue = bookings
    .filter(
      (booking) =>
        booking.status === "completed" &&
        booking.appointmentDate >=
          monthFirstDateKey &&
        booking.appointmentDate <=
          monthLastDateKey,
    )
    .reduce(
      (total, booking) =>
        total + booking.estimatedPrice,
      0,
    );

const stats: DashboardStatsData = {
  today: todayBookings.length,
  week: weekBookings.length,
  month: monthBookings.length,
  revenue: monthlyRevenue,
};

const chartsData = buildDashboardChartsData(
  bookings,
  currentDate,
);

const insightsData = buildDashboardInsightsData(
  bookings,
  currentDate,
  5000,
);

const currentTime = new Intl.DateTimeFormat(
  "fr-FR",
  {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Paris",
  },
).format(currentDate);
  const upcomingBooking =
    todayBookings.find(
      (booking) =>
        booking.startTime.slice(0, 5) >=
        currentTime,
    ) ??
    activeBookings.find(
      (booking) =>
        booking.appointmentDate >
        todayDateKey,
    ) ??
    null;

  return (
    <main className="min-h-screen space-y-8 bg-[#080808] text-white">
     <RealtimeDashboard />

      <DashboardHeader
        currentDate={currentDate}
      />

      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
          Impossible de charger certaines
          données du tableau de bord.
        </div>
      ) : null}

      <DashboardStats stats={stats} />

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
                Planning
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                Rendez-vous du jour
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                {todayBookings.length} rendez-vous
                aujourd’hui
              </p>
            </div>

            <Link
              href={`/admin/calendrier?view=day&date=${todayDateKey}`}
              className="rounded-xl border border-[#C9A27E]/50 px-4 py-2 text-sm font-semibold text-[#C9A27E] transition hover:bg-[#C9A27E] hover:text-black"
            >
              Voir le calendrier
            </Link>
          </div>

          {todayBookings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#333333] bg-[#0C0C0C] px-6 py-12 text-center">
              <p className="font-semibold text-zinc-200">
                Aucun rendez-vous aujourd’hui
              </p>

              <p className="mt-2 text-sm text-zinc-500">
                Le planning de la journée est
                actuellement libre.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {todayBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/admin/reservations/${booking.id}`}
                  className="flex flex-col gap-4 rounded-2xl border border-[#292929] bg-[#151515] p-4 transition hover:border-[#C9A27E]/50 hover:bg-[#191919] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 min-w-20 items-center justify-center rounded-xl border border-[#40362C] bg-[#0B0B0B] font-semibold text-[#C9A27E]">
                      {formatTime(
                        booking.startTime,
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-white">
                        {booking.customerName}
                      </p>

                      <p className="mt-1 text-sm text-zinc-400">
                        {booking.service}
                        {booking.optionName
                          ? ` — ${booking.optionName}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClassName(
                        booking.status,
                      )}`}
                    >
                      {getStatusLabel(
                        booking.status,
                      )}
                    </span>

                    <span className="font-semibold text-white">
                      {formatPrice(
                        booking.estimatedPrice,
                      )}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </article>

        <article className="rounded-3xl border border-[#40362C] bg-gradient-to-b from-[#19140F] to-[#111111] p-6 shadow-2xl shadow-black/30">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Prochain rendez-vous
          </p>

          {upcomingBooking ? (
            <>
              <div className="mt-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#C9A27E] text-xl font-bold text-black">
                {formatTime(
                  upcomingBooking.startTime,
                )}
              </div>

              <h2 className="mt-6 text-2xl font-semibold text-white">
                {upcomingBooking.customerName}
              </h2>

              <p className="mt-2 text-sm text-zinc-400">
                {upcomingBooking.service}
              </p>

              {upcomingBooking.optionName ? (
                <p className="mt-1 text-sm text-zinc-500">
                  {upcomingBooking.optionName}
                </p>
              ) : null}

              <div className="mt-6 flex items-center justify-between border-t border-[#3A3027] pt-5">
                <div>
                  <p className="text-xs text-zinc-500">
                    Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    {new Intl.DateTimeFormat(
                      "fr-FR",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    ).format(
                      createDateFromKey(
                        upcomingBooking.appointmentDate,
                      ),
                    )}
                  </p>
                </div>

                <p className="text-lg font-semibold text-[#C9A27E]">
                  {formatPrice(
                    upcomingBooking.estimatedPrice,
                  )}
                </p>
              </div>

              <Link
                href={`/admin/reservations/${upcomingBooking.id}`}
                className="mt-6 block rounded-xl bg-[#C9A27E] px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#D7B694]"
              >
                Ouvrir la réservation
              </Link>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#4A3D31] bg-black/20 px-5 py-12 text-center">
              <p className="font-semibold text-white">
                Aucun prochain rendez-vous
              </p>

              <p className="mt-2 text-sm text-zinc-500">
                Les prochaines réservations
                apparaîtront ici.
              </p>
            </div>
          )}
        </article>
     </section>

<DashboardCharts data={chartsData} />

<DashboardInsights data={insightsData} />

<section className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Accès rapide
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Gérer JKM NEEMA
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Link
            href="/admin/disponibilites"
            className="rounded-2xl border border-[#292929] bg-[#151515] p-5 transition hover:border-[#C9A27E]/60 hover:bg-[#191919]"
          >
            <p className="text-lg font-semibold text-white">
              Disponibilités
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Ajouter ou modifier les créneaux.
            </p>
          </Link>

          <Link
            href="/admin/calendrier"
            className="rounded-2xl border border-[#292929] bg-[#151515] p-5 transition hover:border-[#C9A27E]/60 hover:bg-[#191919]"
          >
            <p className="text-lg font-semibold text-white">
              Calendrier
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Consulter le planning complet.
            </p>
          </Link>

          <Link
            href="/admin/reservations"
            className="rounded-2xl border border-[#292929] bg-[#151515] p-5 transition hover:border-[#C9A27E]/60 hover:bg-[#191919]"
          >
            <p className="text-lg font-semibold text-white">
              Réservations
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Confirmer ou annuler un rendez-vous.
            </p>
          </Link>

          <Link
            href="/admin/clientes"
            className="rounded-2xl border border-[#292929] bg-[#151515] p-5 transition hover:border-[#C9A27E]/60 hover:bg-[#191919]"
          >
            <p className="text-lg font-semibold text-white">
              Clientes
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Ouvrir les fiches clientes.
            </p>
          </Link>
          <Link
  href="/admin/salon"
  className="rounded-2xl border border-[#40362C] bg-gradient-to-b from-[#19140F] to-[#151515] p-5 transition hover:border-[#C9A27E] hover:bg-[#191919]"
>
  <p className="text-lg font-semibold text-white">
    Paramètres du salon
  </p>

  <p className="mt-2 text-sm text-zinc-500">
    Modifier l’adresse et les coordonnées.
  </p>
</Link>
        </div>
      </section>
    </main>
  );
}