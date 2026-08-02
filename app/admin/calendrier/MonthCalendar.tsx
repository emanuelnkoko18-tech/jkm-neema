import Link from "next/link";

import AppointmentCard from "./AppointmentCard";

import type {
  CalendarBooking,
  CalendarDayCell,
} from "./types";

import {
  STATUS_DOT_STYLES,
  STATUS_LABELS,
  WEEK_DAYS,
  isSameDate,
} from "./utils";

type MonthCalendarProps = {
  title: string;
  cells: CalendarDayCell[];
  bookingsByDate: Map<string, CalendarBooking[]>;
};

export default function MonthCalendar({
  title,
  cells,
  bookingsByDate,
}: MonthCalendarProps) {
  const today = new Date();

  return (
    <section className="overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] shadow-2xl shadow-black/30">
      <div className="flex flex-col gap-4 border-b border-[#292929] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Vue mensuelle
          </p>

          <h2 className="mt-2 text-2xl font-semibold capitalize text-white">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-zinc-400">
          {Object.entries(STATUS_LABELS).map(
            ([status, label]) => (
              <div
                key={status}
                className="flex items-center gap-2"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    STATUS_DOT_STYLES[status] ??
                    "bg-zinc-400"
                  }`}
                />

                <span>{label}</span>
              </div>
            ),
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1050px]">
          <div className="grid grid-cols-7 border-b border-[#292929] bg-[#0D0D0D]">
            {WEEK_DAYS.map((weekDay) => (
              <div
                key={weekDay}
                className="border-r border-[#242424] px-3 py-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A27E]"
              >
                {weekDay}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell) => {
              if (cell.type === "empty") {
                return (
                  <div
                    key={cell.key}
                    className="min-h-44 border-b border-r border-[#242424] bg-[#0B0B0B]"
                  />
                );
              }

              const dayBookings =
                bookingsByDate.get(cell.dateKey) ?? [];

              const cellDate = new Date(
                `${cell.dateKey}T12:00:00`,
              );

              const isToday = isSameDate(
                cellDate,
                today,
              );

              return (
                <div
                  key={cell.key}
                  className="min-h-44 border-b border-r border-[#242424] bg-[#111111] p-3 transition hover:bg-[#151515]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <Link
                      href={`/admin/calendrier?view=day&date=${cell.dateKey}`}
                      className={
                        isToday
                          ? "flex h-8 w-8 items-center justify-center rounded-full bg-[#C9A27E] text-sm font-bold text-black"
                          : "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-zinc-300 transition hover:bg-[#242424] hover:text-white"
                      }
                    >
                      {cell.dayNumber}
                    </Link>

                    {dayBookings.length > 0 ? (
                      <span className="rounded-full border border-[#333333] bg-[#1A1A1A] px-2 py-1 text-[10px] font-semibold text-zinc-400">
                        {dayBookings.length} RDV
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    {dayBookings
                      .slice(0, 3)
                      .map((booking) => (
                        <AppointmentCard
                          key={booking.id}
                          booking={booking}
                          compact
                        />
                      ))}

                    {dayBookings.length > 3 ? (
                      <Link
                        href={`/admin/calendrier?view=day&date=${cell.dateKey}`}
                        className="block px-1 text-xs font-medium text-[#C9A27E] transition hover:text-[#E0BF9C]"
                      >
                        + {dayBookings.length - 3} autre
                        {dayBookings.length - 3 > 1
                          ? "s"
                          : ""}
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}