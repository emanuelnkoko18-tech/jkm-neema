import CalendarStats from "./CalendarStats";
import CalendarToolbar from "./CalendarToolbar";
import DayCalendar from "./DayCalendar";
import MonthCalendar from "./MonthCalendar";
import WeekCalendar from "./WeekCalendar";

import { supabaseAdmin } from "@/lib/supabase-admin";

import type {
  BookingRow,
  CalendarBooking,
  CalendarPageProps,
} from "./types";

import {
  buildMonthCells,
  calculateCalendarStats,
  formatDateFromObject,
  formatMonthQuery,
  getMonthBounds,
  getSingleRelation,
  groupBookingsByDate,
  parseCalendarView,
  parseSelectedDate,
  parseSelectedMonth,
  sortBookings,
} from "./utils";

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const resolvedSearchParams = await searchParams;

  const view = parseCalendarView(
    resolvedSearchParams.view,
  );

  const selectedDate = parseSelectedDate(
    resolvedSearchParams.date,
  );

  const selectedMonth =
    resolvedSearchParams.date &&
    /^\d{4}-\d{2}-\d{2}$/.test(
      resolvedSearchParams.date,
    )
      ? resolvedSearchParams.date.slice(0, 7)
      : resolvedSearchParams.month;

  const { year, monthIndex } =
    parseSelectedMonth(selectedMonth);

  const {
    firstDay,
    firstDateKey,
    lastDateKey,
  } = getMonthBounds(year, monthIndex);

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
      ascending: true,
    });

  if (error) {
    console.error(
      "Erreur de chargement du calendrier :",
      {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      },
    );
  }

  const allBookings = (
    (data ?? []) as BookingRow[]
  )
    .map(
      (
        booking,
      ): CalendarBooking | null => {
        const appointmentSlot =
          getSingleRelation(
            booking.appointment_slots,
          );

        const availabilityDay =
          getSingleRelation(
            appointmentSlot?.availability_days ??
              null,
          );

        if (
          !appointmentSlot?.start_time ||
          !availabilityDay?.availability_date
        ) {
          return null;
        }

        return {
          id: booking.id,
          customerName:
            booking.customer_name,
          customerEmail:
            booking.customer_email,
          customerPhone:
            booking.customer_phone,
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
        };
      },
    )
    .filter(
      (
        booking,
      ): booking is CalendarBooking =>
        booking !== null,
    );

  const sortedBookings =
    sortBookings(allBookings);

  const monthBookings =
    sortedBookings.filter(
      (booking) =>
        booking.appointmentDate >=
          firstDateKey &&
        booking.appointmentDate <=
          lastDateKey,
    );

  const stats =
    calculateCalendarStats(
      monthBookings,
    );

  const cells = buildMonthCells(
    year,
    monthIndex,
  );

  const bookingsByDate =
    groupBookingsByDate(monthBookings);

  const previousMonthDate = new Date(
    year,
    monthIndex - 1,
    1,
  );

  const nextMonthDate = new Date(
    year,
    monthIndex + 1,
    1,
  );

  const previousMonth =
    formatMonthQuery(
      previousMonthDate.getFullYear(),
      previousMonthDate.getMonth(),
    );

  const nextMonth =
    formatMonthQuery(
      nextMonthDate.getFullYear(),
      nextMonthDate.getMonth(),
    );

  const currentMonth =
    formatMonthQuery(
      year,
      monthIndex,
    );

  const monthTitle =
    new Intl.DateTimeFormat("fr-FR", {
      month: "long",
      year: "numeric",
    }).format(firstDay);

  const selectedDateKey =
    formatDateFromObject(selectedDate);

  const toolbarTitle =
    view === "day"
      ? new Intl.DateTimeFormat(
          "fr-FR",
          {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        ).format(selectedDate)
      : view === "week"
        ? `Semaine du ${new Intl.DateTimeFormat(
            "fr-FR",
            {
              day: "numeric",
              month: "long",
              year: "numeric",
            },
          ).format(selectedDate)}`
        : monthTitle;

  return (
    <main className="min-h-screen space-y-8 bg-[#080808] text-white">
      <CalendarToolbar
        title={toolbarTitle}
        currentMonth={currentMonth}
        previousMonth={previousMonth}
        nextMonth={nextMonth}
        view={view}
      />

      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
          Impossible de charger les
          réservations depuis Supabase.
        </div>
      ) : null}

      <CalendarStats stats={stats} />

      {view === "month" ? (
        <MonthCalendar
          title={monthTitle}
          cells={cells}
          bookingsByDate={
            bookingsByDate
          }
        />
      ) : null}

      {view === "week" ? (
        <WeekCalendar
          selectedDate={
            resolvedSearchParams.date
              ? selectedDate
              : new Date(
                  year,
                  monthIndex,
                  1,
                )
          }
          bookings={sortedBookings}
        />
      ) : null}

      {view === "day" ? (
        <DayCalendar
          selectedDate={selectedDate}
          bookings={sortedBookings}
        />
      ) : null}

      <section className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Informations
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Navigation du calendrier
          </h2>
        </div>

        <div className="mt-5 grid gap-4 text-sm text-zinc-400 md:grid-cols-3">
          <div className="rounded-2xl border border-[#292929] bg-[#151515] p-4">
            <p className="font-semibold text-white">
              Vue mois
            </p>

            <p className="mt-2 leading-6">
              Cliquez sur le numéro d’un
              jour pour ouvrir directement
              sa vue détaillée.
            </p>
          </div>

          <div className="rounded-2xl border border-[#292929] bg-[#151515] p-4">
            <p className="font-semibold text-white">
              Vue semaine
            </p>

            <p className="mt-2 leading-6">
              Consultez les rendez-vous
              classés par journée et par
              heure.
            </p>
          </div>

          <div className="rounded-2xl border border-[#292929] bg-[#151515] p-4">
            <p className="font-semibold text-white">
              Vue jour
            </p>

            <p className="mt-2 leading-6">
              Ouvrez le détail d’une seule
              journée, particulièrement
              adapté aux écrans mobiles.
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs text-zinc-600">
          Date sélectionnée :{" "}
          {selectedDateKey}
        </p>
      </section>
    </main>
  );
}