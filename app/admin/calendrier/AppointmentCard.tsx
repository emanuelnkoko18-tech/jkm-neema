import Link from "next/link";

import type { CalendarBooking } from "./types";

import {
  formatPrice,
  formatTime,
  STATUS_LABELS,
  STATUS_STYLES,
} from "./utils";

type AppointmentCardProps = {
  booking: CalendarBooking;
  compact?: boolean;
};

export default function AppointmentCard({
  booking,
  compact = false,
}: AppointmentCardProps) {
  if (compact) {
    return (
      <Link
        href={`/admin/reservations/${booking.id}`}
        title={`${booking.customerName} — ${booking.service}`}
        className={`block rounded-xl border p-2 text-xs transition hover:-translate-y-0.5 hover:brightness-125 ${
          STATUS_STYLES[booking.status] ??
          "border-zinc-700 bg-zinc-800/40 text-zinc-300"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold">
            {formatTime(booking.startTime)}
          </span>

          <span className="truncate text-[10px] font-medium">
            {STATUS_LABELS[booking.status] ??
              booking.status}
          </span>
        </div>

        <p className="mt-1 truncate font-semibold">
          {booking.customerName}
        </p>

        <p className="mt-0.5 truncate opacity-80">
          {booking.service}
        </p>
      </Link>
    );
  }

  return (
    <Link
      href={`/admin/reservations/${booking.id}`}
      className="flex flex-col gap-4 rounded-2xl border border-[#292929] bg-[#151515] p-4 transition hover:border-[#C9A27E]/60 hover:bg-[#191919] md:flex-row md:items-center md:justify-between"
    >
      <div className="flex min-w-0 items-start gap-4">
        <div className="flex min-w-16 flex-col items-center rounded-xl border border-[#40362C] bg-[#0B0B0B] px-3 py-3 text-center">
          <span className="text-sm font-bold text-[#C9A27E]">
            {formatTime(booking.startTime)}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-white">
              {booking.customerName}
            </p>

            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                STATUS_STYLES[booking.status] ??
                "border-zinc-700 bg-zinc-800/40 text-zinc-300"
              }`}
            >
              {STATUS_LABELS[booking.status] ??
                booking.status}
            </span>
          </div>

          <p className="mt-1 truncate text-sm text-zinc-400">
            {booking.service}
            {booking.optionName
              ? ` — ${booking.optionName}`
              : ""}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
            {booking.customerPhone ? (
              <span>{booking.customerPhone}</span>
            ) : null}

            {booking.customerEmail ? (
              <span className="truncate">
                {booking.customerEmail}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="shrink-0 text-left md:text-right">
        <p className="font-semibold text-white">
          {formatPrice(booking.estimatedPrice)}
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          Ouvrir la réservation →
        </p>
      </div>
    </Link>
  );
}