import Link from "next/link";

import type { CalendarView } from "./types";

type CalendarToolbarProps = {
  title: string;
  currentMonth: string;
  previousMonth: string;
  nextMonth: string;
  view: CalendarView;
};

const views: {
  value: CalendarView;
  label: string;
}[] = [
  {
    value: "month",
    label: "Mois",
  },
  {
    value: "week",
    label: "Semaine",
  },
  {
    value: "day",
    label: "Jour",
  },
];

export default function CalendarToolbar({
  title,
  currentMonth,
  previousMonth,
  nextMonth,
  view,
}: CalendarToolbarProps) {
  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-[#292929] bg-[#111111] p-6 shadow-2xl shadow-black/30 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A27E]">
          Planning
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-white capitalize">
          {title}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Organisez vos rendez-vous facilement.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:items-end">

        <div className="flex overflow-hidden rounded-xl border border-[#363636]">

          {views.map((item) => {
            const active = item.value === view;

            return (
              <Link
                key={item.value}
                href={`/admin/calendrier?month=${currentMonth}&view=${item.value}`}
                className={`px-5 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#C9A27E] text-black"
                    : "bg-[#171717] text-zinc-300 hover:bg-[#222]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex gap-2">

          <Link
            href={`/admin/calendrier?month=${previousMonth}&view=${view}`}
            className="rounded-xl border border-[#363636] bg-[#171717] px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-[#C9A27E] hover:text-[#C9A27E]"
          >
            ←
          </Link>

          <Link
            href={`/admin/calendrier?view=${view}`}
            className="rounded-xl bg-[#C9A27E] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d7b48e]"
          >
            Aujourd'hui
          </Link>

          <Link
            href={`/admin/calendrier?month=${nextMonth}&view=${view}`}
            className="rounded-xl border border-[#363636] bg-[#171717] px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-[#C9A27E] hover:text-[#C9A27E]"
          >
            →
          </Link>

        </div>

      </div>
    </section>
  );
}