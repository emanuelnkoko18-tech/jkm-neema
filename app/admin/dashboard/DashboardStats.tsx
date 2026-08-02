import type { DashboardStatsData } from "./types";

type DashboardStatsProps = {
  stats: DashboardStatsData;
};

type StatCardProps = {
  label: string;
  value: string | number;
  description: string;
  icon: string;
  iconClassName: string;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function StatCard({
  label,
  value,
  description,
  icon,
  iconClassName,
}: StatCardProps) {
  return (
    <article className="group rounded-2xl border border-[#262626] bg-[#141414] p-5 shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-[#C9A27E]/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-400">
            {label}
          </p>

          <p className="mt-4 text-3xl font-semibold text-white">
            {value}
          </p>
        </div>

        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg transition group-hover:scale-105 ${iconClassName}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-4 text-xs leading-5 text-zinc-500">
        {description}
      </p>
    </article>
  );
}

export default function DashboardStats({
  stats,
}: DashboardStatsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Aujourd’hui"
        value={stats.today}
        description="Rendez-vous programmés aujourd’hui"
        icon="◷"
        iconClassName="bg-[#C9A27E]/10 text-[#C9A27E]"
      />

      <StatCard
        label="Cette semaine"
        value={stats.week}
        description="Rendez-vous de la semaine en cours"
        icon="▦"
        iconClassName="bg-blue-500/10 text-blue-300"
      />

      <StatCard
        label="Ce mois"
        value={stats.month}
        description="Rendez-vous du mois hors annulations"
        icon="◫"
        iconClassName="bg-emerald-500/10 text-emerald-300"
      />

      <StatCard
        label="Chiffre d’affaires"
        value={formatPrice(stats.revenue)}
        description="Prestations terminées ce mois-ci"
        icon="€"
        iconClassName="bg-purple-500/10 text-purple-300"
      />
    </section>
  );
}