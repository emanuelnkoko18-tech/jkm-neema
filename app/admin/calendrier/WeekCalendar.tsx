import AppointmentCard from "./AppointmentCard";

import type { CalendarBooking } from "./types";

import {
  formatDateFromObject,
  getBookingsForDate,
  getWeekDays,
  isSameDate,
  STATUS_LABELS,
} from "./utils";

type WeekCalendarProps = {
  selectedDate: Date;
  bookings: CalendarBooking[];
};

const START_HOUR = 8;
const END_HOUR = 20;

const HOURS = Array.from(
  {
    length: END_HOUR - START_HOUR + 1,
  },
  (_, index) => START_HOUR + index,
);

function getBookingHour(startTime: string) {
  const [hourString] = startTime.split(":");

  return Number(hourString);
}

function formatDayTitle(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
  }).format(date);
}

function formatDayNumber(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
  }).format(date);
}

function formatMonthTitle(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
  }).format(date);
}

export default function WeekCalendar({
  selectedDate,
  bookings,
}: WeekCalendarProps) {
  const weekDays = getWeekDays(selectedDate);
  const today = new Date();

  return (
    <section className="overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] shadow-2xl shadow-black/30">
      <div className="border-b border-[#292929] px-5 py-5 sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Vue semaine
        </p>

        <h2 className="mt-2 text-2xl font-semibold text-white">
          Planning horaire
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          Les rendez-vous sont classés de 8 h à 20 h.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className="grid grid-cols-[90px_repeat(7,minmax(145px,1fr))] border-b border-[#292929] bg-[#0D0D0D]">
            <div className="border-r border-[#242424] px-3 py-5" />

            {weekDays.map((day) => {
              const isToday = isSameDate(day, today);

              return (
                <div
                  key={formatDateFromObject(day)}
                  className="border-r border-[#242424] px-3 py-4 text-center"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    {formatDayTitle(day)}
                  </p>

                  <div
                    className={
                      isToday
                        ? "mx-auto mt-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#C9A27E] text-lg font-bold text-black"
                        : "mx-auto mt-2 flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white"
                    }
                  >
                    {formatDayNumber(day)}
                  </div>

                  <p className="mt-1 text-xs capitalize text-zinc-600">
                    {formatMonthTitle(day)}
                  </p>
                </div>
              );
            })}
          </div>

          <div>
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-[90px_repeat(7,minmax(145px,1fr))]"
              >
                <div className="border-b border-r border-[#242424] bg-[#0D0D0D] px-3 py-4 text-right text-xs font-semibold text-zinc-500">
                  {String(hour).padStart(2, "0")}:00
                </div>

                {weekDays.map((day) => {
                  const dayBookings = getBookingsForDate(
                    bookings,
                    day,
                  ).filter(
                    (booking) =>
                      getBookingHour(
                        booking.startTime,
                      ) === hour,
                  );

                  return (
                    <div
                      key={`${formatDateFromObject(
                        day,
                      )}-${hour}`}
                      className="min-h-28 border-b border-r border-[#242424] bg-[#111111] p-2 transition hover:bg-[#151515]"
                    >
                      <div className="space-y-2">
                        {dayBookings.map((booking) => (
                          <AppointmentCard
                            key={booking.id}
                            booking={booking}
                            compact
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#292929] bg-[#0D0D0D] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
          {Object.entries(STATUS_LABELS).map(
            ([status, label]) => (
              <div
                key={status}
                className="flex items-center gap-2"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    status === "pending"
                      ? "bg-amber-400"
                      : status === "confirmed"
                        ? "bg-emerald-400"
                        : status === "completed"
                          ? "bg-blue-400"
                          : status === "cancelled"
                            ? "bg-red-400"
                            : "bg-zinc-400"
                  }`}
                />

                <span>{label}</span>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}