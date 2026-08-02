import type { CalendarStatsData } from "./types";

import { formatPrice } from "./utils";

type CalendarStatsProps = {
  stats: CalendarStatsData;
};

type StatCardProps = {
  label: string;
  value: string | number;
  description: string;
  icon: string;
  iconClassName: string;
};

function StatCard({
  label,
  value,
  description,
  icon,
  iconClassName,
}: StatCardProps) {
  return (
    <article className="rounded-2xl border border-[#262626] bg-[#141414] p-5 shadow-xl shadow-black/10">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-400">
          {label}
        </p>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${iconClassName}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-5 text-3xl font-semibold text-white">
        {value}
      </p>

      <p className="mt-2 text-xs leading-5 text-zinc-500">
        {description}
      </p>
    </article>
  );
}

export default function CalendarStats({
  stats,
}: CalendarStatsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Rendez-vous du mois"
        value={stats.total}
        description="Hors rendez-vous annulés"
        icon="◫"
        iconClassName="bg-[#C9A27E]/10 text-[#C9A27E]"
      />

      <StatCard
        label="Confirmés"
        value={stats.confirmed}
        description="Rendez-vous validés"
        icon="✓"
        iconClassName="bg-emerald-500/10 text-emerald-400"
      />

      <StatCard
        label="En attente"
        value={stats.pending}
        description="À confirmer prochainement"
        icon="◷"
        iconClassName="bg-amber-500/10 text-amber-400"
      />

      <StatCard
        label="Chiffre d’affaires réalisé"
        value={formatPrice(stats.revenue)}
        description={`${stats.completed} prestation${
          stats.completed > 1 ? "s" : ""
        } terminée${
          stats.completed > 1 ? "s" : ""
        }`}
        icon="€"
        iconClassName="bg-purple-500/10 text-purple-300"
      />
    </section>
  );
}