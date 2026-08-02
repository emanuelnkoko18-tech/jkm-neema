import AppointmentCard from "./AppointmentCard";

import type { CalendarBooking } from "./types";

import {
  formatDateFromObject,
  getBookingsForDate,
} from "./utils";

type DayCalendarProps = {
  selectedDate: Date;
  bookings: CalendarBooking[];
};

const HOURS = Array.from(
  { length: 13 },
  (_, index) => index + 8,
);

export default function DayCalendar({
  selectedDate,
  bookings,
}: DayCalendarProps) {
  const dayBookings = getBookingsForDate(
    bookings,
    selectedDate,
  );

  const dateLabel = new Intl.DateTimeFormat(
    "fr-FR",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ).format(selectedDate);

  return (
    <section className="overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] shadow-2xl shadow-black/30">
      <div className="border-b border-[#292929] px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Vue Jour
        </p>

        <h2 className="mt-2 text-2xl font-semibold capitalize text-white">
          {dateLabel}
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          {dayBookings.length} rendez-vous
        </p>
      </div>

      <div className="divide-y divide-[#242424]">
        {HOURS.map((hour) => {
          const hourBookings =
            dayBookings.filter((booking) =>
              booking.startTime.startsWith(
                `${String(hour).padStart(2, "0")}:`,
              ),
            );

          return (
            <div
              key={hour}
              className="grid grid-cols-[90px_1fr]"
            >
              <div className="border-r border-[#242424] bg-[#0D0D0D] px-4 py-6 text-right text-sm font-semibold text-zinc-500">
                {String(hour).padStart(2, "0")}:00
              </div>

              <div className="space-y-3 p-4">
                {hourBookings.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#333] bg-[#151515] p-4 text-sm text-zinc-600">
                    Aucun rendez-vous
                  </div>
                ) : (
                  hourBookings.map((booking) => (
                    <AppointmentCard
                      key={booking.id}
                      booking={booking}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#292929] bg-[#0D0D0D] px-6 py-4 text-xs text-zinc-500">
        Date :
        {" "}
        {formatDateFromObject(selectedDate)}
      </div>
    </section>
  );
}