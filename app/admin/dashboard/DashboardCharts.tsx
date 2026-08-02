"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  DashboardChartsData,
  DashboardRevenueData,
  DashboardServiceData,
} from "./types";

type DashboardChartsProps = {
  data: DashboardChartsData;
};

type RevenueTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: DashboardRevenueData;
    value: number;
  }>;
};

type ServiceTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: DashboardServiceData;
    value: number;
  }>;
};

const STATUS_COLORS = {
  pending: "#F59E0B",
  confirmed: "#10B981",
  completed: "#3B82F6",
  cancelled: "#EF4444",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function RevenueTooltip({
  active,
  payload,
}: RevenueTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#40362C] bg-[#111111] px-4 py-3 shadow-2xl">
      <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">
        Chiffre d’affaires
      </p>

      <p className="mt-1 font-semibold text-[#C9A27E]">
        {formatPrice(item.revenue)}
      </p>
    </div>
  );
}

function ServiceTooltip({
  active,
  payload,
}: ServiceTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#40362C] bg-[#111111] px-4 py-3 shadow-2xl">
      <p className="font-semibold text-white">
        {item.name}
      </p>

      <p className="mt-1 text-sm text-[#C9A27E]">
        {item.reservations} réservation
        {item.reservations > 1 ? "s" : ""}
      </p>
    </div>
  );
}

function EmptyChart({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dashed border-[#333333] bg-[#0C0C0C] px-6 text-center">
      <div>
        <p className="font-semibold text-zinc-300">
          Aucune donnée disponible
        </p>

        <p className="mt-2 text-sm text-zinc-500">
          {message}
        </p>
      </div>
    </div>
  );
}

function RevenueChart({
  data,
}: {
  data: DashboardRevenueData[];
}) {
  const hasRevenue = data.some(
    (item) => item.revenue > 0,
  );

  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Performances
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Chiffre d’affaires
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Prestations terminées sur les six derniers mois
        </p>
      </div>

      <div className="mt-8">
        {!hasRevenue ? (
          <EmptyChart message="Les prestations terminées apparaîtront ici." />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={data}
                margin={{
                  top: 10,
                  right: 10,
                  left: -10,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  stroke="#272727"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#71717A",
                    fontSize: 12,
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#71717A",
                    fontSize: 12,
                  }}
                  tickFormatter={(value: number) =>
                    `${value} €`
                  }
                />

                <Tooltip
                  cursor={{
                    fill: "rgba(201, 162, 126, 0.06)",
                  }}
                  content={<RevenueTooltip />}
                />

                <Bar
                  dataKey="revenue"
                  fill="#C9A27E"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </article>
  );
}

function ServicesChart({
  data,
}: {
  data: DashboardServiceData[];
}) {
  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Prestations
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Services les plus demandés
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Classement hors réservations annulées
        </p>
      </div>

      <div className="mt-8">
        {data.length === 0 ? (
          <EmptyChart message="Les prestations réservées apparaîtront ici." />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={data}
                layout="vertical"
                margin={{
                  top: 0,
                  right: 10,
                  left: 10,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  stroke="#272727"
                  strokeDasharray="4 4"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#71717A",
                    fontSize: 12,
                  }}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#A1A1AA",
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  cursor={{
                    fill: "rgba(201, 162, 126, 0.06)",
                  }}
                  content={<ServiceTooltip />}
                />

                <Bar
                  dataKey="reservations"
                  fill="#C9A27E"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </article>
  );
}

function StatusChart({
  data,
}: {
  data: DashboardChartsData["statuses"];
}) {
  const filteredData = data.filter(
    (item) => item.value > 0,
  );

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Réservations
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Répartition des statuts
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Situation globale des rendez-vous
        </p>
      </div>

      {total === 0 ? (
        <div className="mt-8">
          <EmptyChart message="Les statuts des réservations apparaîtront ici." />
        </div>
      ) : (
        <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1fr_220px]">
          <div className="relative h-[270px]">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={filteredData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="none"
                >
                  {filteredData.map((item) => (
                    <Cell
                      key={item.status}
                      fill={STATUS_COLORS[item.status]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111111",
                    border: "1px solid #40362C",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                  }}
                  formatter={(value) => [
                    Number(value),
                    "Réservations",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-3xl font-semibold text-white">
                  {total}
                </p>

                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-zinc-500">
                  Total
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {data.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-xl border border-[#292929] bg-[#151515] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_COLORS[item.status],
                    }}
                  />

                  <span className="text-sm text-zinc-300">
                    {item.name}
                  </span>
                </div>

                <span className="font-semibold text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default function DashboardCharts({
  data,
}: DashboardChartsProps) {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <RevenueChart data={data.revenue} />

        <ServicesChart data={data.services} />
      </div>

      <StatusChart data={data.statuses} />
    </section>
  );
}