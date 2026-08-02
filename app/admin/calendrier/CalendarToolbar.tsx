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
  const today = new Date();

  const todayDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}-${String(
    today.getDate(),
  ).padStart(2, "0")}`;

  function getViewHref(
    targetView: CalendarView,
  ) {
    if (targetView === "month") {
      return `/admin/calendrier?month=${currentMonth}&view=month`;
    }

    return `/admin/calendrier?month=${currentMonth}&date=${currentMonth}-01&view=${targetView}`;
  }

  function getNavigationHref(
    month: string,
  ) {
    if (view === "month") {
      return `/admin/calendrier?month=${month}&view=month`;
    }

    return `/admin/calendrier?month=${month}&date=${month}-01&view=${view}`;
  }

  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-[#292929] bg-[#111111] p-6 shadow-2xl shadow-black/30 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A27E]">
          Planning
        </p>

        <h1 className="mt-2 text-3xl font-semibold capitalize text-white">
          {title}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Organisez vos rendez-vous facilement.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:items-end">
        <div className="flex overflow-hidden rounded-xl border border-[#363636]">
          {views.map((item) => {
            const active =
              item.value === view;

            return (
              <Link
                key={item.value}
                href={getViewHref(
                  item.value,
                )}
                className={`px-5 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#C9A27E] text-black"
                    : "bg-[#171717] text-zinc-300 hover:bg-[#222222]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex gap-2">
          <Link
            href={getNavigationHref(
              previousMonth,
            )}
            aria-label="Période précédente"
            className="rounded-xl border border-[#363636] bg-[#171717] px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-[#C9A27E] hover:text-[#C9A27E]"
          >
            ←
          </Link>

          <Link
            href={
              view === "month"
                ? `/admin/calendrier?month=${todayDate.slice(
                    0,
                    7,
                  )}&view=month`
                : `/admin/calendrier?month=${todayDate.slice(
                    0,
                    7,
                  )}&date=${todayDate}&view=${view}`
            }
            className="rounded-xl bg-[#C9A27E] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#D7B48E]"
          >
            Aujourd’hui
          </Link>

          <Link
            href={getNavigationHref(
              nextMonth,
            )}
            aria-label="Période suivante"
            className="rounded-xl border border-[#363636] bg-[#171717] px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-[#C9A27E] hover:text-[#C9A27E]"
          >
            →
          </Link>
        </div>
      </div>
    </section>
  );
}