"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  DashboardHourData,
  DashboardInsightsData,
  DashboardWeekdayData,
} from "./types";

type DashboardInsightsProps = {
  data: DashboardInsightsData;
};

const STATUS_LABELS: Record<
  string,
  string
> = {
  pending: "En attente",
  confirmed: "Confirmée",
  completed: "Terminée",
  cancelled: "Annulée",
};

const STATUS_STYLES: Record<
  string,
  string
> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-300",
  confirmed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  completed:
    "border-blue-500/30 bg-blue-500/10 text-blue-300",
  cancelled:
    "border-red-500/30 bg-red-500/10 text-red-300",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat(
    "fr-FR",
    {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    },
  ).format(value);
}

function formatActivityDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const day = date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    timeZone: "Europe/Paris",
  });

  const hour = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Paris",
  });

  return `${day} • ${hour}`;
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-[#333333] bg-[#0C0C0C] px-6 text-center">
      <div>
        <p className="font-semibold text-zinc-300">
          Aucune donnée
        </p>

        <p className="mt-2 text-sm text-zinc-500">
          {message}
        </p>
      </div>
    </div>
  );
}

function MonthlyGoal({
  data,
}: {
  data: DashboardInsightsData["goal"];
}) {
  const remainingAmount = Math.max(
    data.targetRevenue -
      data.currentRevenue,
    0,
  );

  return (
    <article className="relative overflow-hidden rounded-3xl border border-[#40362C] bg-gradient-to-br from-[#1B1611] to-[#101010] p-6 shadow-2xl shadow-black/30 sm:p-7">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#C9A27E]/10 blur-3xl" />

      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Objectif mensuel
        </p>

        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-semibold text-white">
              {formatPrice(
                data.currentRevenue,
              )}
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Objectif :{" "}
              {formatPrice(
                data.targetRevenue,
              )}
            </p>
          </div>

          <p className="text-2xl font-semibold text-[#C9A27E]">
            {data.percentage} %
          </p>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#29231E]">
          <div
            className="h-full rounded-full bg-[#C9A27E] transition-all duration-700"
            style={{
              width: `${data.percentage}%`,
            }}
          />
        </div>

        <p className="mt-4 text-sm text-zinc-400">
          {remainingAmount > 0
            ? `Il reste ${formatPrice(
                remainingAmount,
              )} pour atteindre l’objectif.`
            : "L’objectif mensuel est atteint."}
        </p>
      </div>
    </article>
  );
}
function RecentActivity({
  data,
}: {
  data: DashboardInsightsData["recentActivity"];
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Réservations
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Activité récente
        </h2>
      </div>

      {data.length === 0 ? (
        <div className="mt-6">
          <EmptyState message="Les dernières réservations apparaîtront ici." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {data.map((activity) => (
            <Link
              key={activity.id}
              href={`/admin/reservations/${activity.id}`}
              className="block rounded-2xl border border-[#292929] bg-[#151515] p-4 transition hover:border-[#C9A27E]/50 hover:bg-[#191919]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">
                    {activity.customerName}
                  </p>

                  <p className="mt-1 text-sm text-zinc-400">
                    {activity.service}
                  </p>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    STATUS_STYLES[
                      activity.status
                    ] ??
                    "border-zinc-700 bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {STATUS_LABELS[
                    activity.status
                  ] ?? activity.status}
                </span>
              </div>

              <p className="mt-3 text-xs text-zinc-600">
  {mounted
    ? formatActivityDate(activity.createdAt)
    : ""}
</p>
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

function LoyalCustomers({
  data,
}: {
  data: DashboardInsightsData["loyalCustomers"];
}) {
  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Fidélité
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Clientes fidèles
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Classement selon les prestations terminées
        </p>
      </div>

      {data.length === 0 ? (
        <div className="mt-6">
          <EmptyState message="Les clientes fidèles apparaîtront ici." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {data.map(
            (customer, index) => (
              <div
                key={customer.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#292929] bg-[#151515] p-4"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#40362C] bg-[#0B0B0B] font-semibold text-[#C9A27E]">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">
                      {customer.customerName}
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      {customer.visits} visite
                      {customer.visits > 1
                        ? "s"
                        : ""}
                    </p>
                  </div>
                </div>

                <p className="shrink-0 font-semibold text-[#C9A27E]">
                  {formatPrice(
                    customer.totalSpent,
                  )}
                </p>
              </div>
            ),
          )}
        </div>
      )}
    </article>
  );
}

function WeekdayTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload: DashboardWeekdayData;
  }>;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#40362C] bg-[#111111] px-4 py-3 shadow-2xl">
      <p className="font-semibold text-white">
        {item.day}
      </p>

      <p className="mt-1 text-sm text-[#C9A27E]">
        {item.reservations} réservation
        {item.reservations > 1
          ? "s"
          : ""}
      </p>
    </div>
  );
}

function HourTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload: DashboardHourData;
  }>;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#40362C] bg-[#111111] px-4 py-3 shadow-2xl">
      <p className="font-semibold text-white">
        {item.hour}
      </p>

      <p className="mt-1 text-sm text-[#C9A27E]">
        {item.reservations} réservation
        {item.reservations > 1
          ? "s"
          : ""}
      </p>
    </div>
  );
}

function WeekdayChart({
  data,
}: {
  data: DashboardInsightsData["weekdays"];
}) {
  const hasData = data.some(
    (item) =>
      item.reservations > 0,
  );

  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Fréquentation
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Jours les plus chargés
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Réservations du mois en cours
        </p>
      </div>

      {!hasData ? (
        <div className="mt-8">
          <EmptyState message="Les réservations du mois apparaîtront ici." />
        </div>
      ) : (
        <div className="mt-8 h-[300px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart data={data}>
              <CartesianGrid
                stroke="#272727"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71717A",
                  fontSize: 12,
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71717A",
                  fontSize: 12,
                }}
              />

              <Tooltip
                cursor={{
                  fill: "rgba(201, 162, 126, 0.06)",
                }}
                content={
                  <WeekdayTooltip />
                }
              />

              <Bar
                dataKey="reservations"
                fill="#C9A27E"
                radius={[8, 8, 2, 2]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

function HourChart({
  data,
}: {
  data: DashboardInsightsData["hours"];
}) {
  return (
    <article className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
          Créneaux
        </p>

        <h2 className="mt-2 text-xl font-semibold text-white">
          Heures les plus réservées
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Réservations du mois en cours
        </p>
      </div>

      {data.length === 0 ? (
        <div className="mt-8">
          <EmptyState message="Les créneaux réservés apparaîtront ici." />
        </div>
      ) : (
        <div className="mt-8 h-[300px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart data={data}>
              <CartesianGrid
                stroke="#272727"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="hour"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71717A",
                  fontSize: 12,
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71717A",
                  fontSize: 12,
                }}
              />

              <Tooltip
                cursor={{
                  fill: "rgba(201, 162, 126, 0.06)",
                }}
                content={<HourTooltip />}
              />

              <Bar
                dataKey="reservations"
                fill="#C9A27E"
                radius={[8, 8, 2, 2]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

export default function DashboardInsights({
  data,
}: DashboardInsightsProps) {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <MonthlyGoal
          data={data.goal}
        />

        <RecentActivity
          data={data.recentActivity}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <LoyalCustomers
          data={data.loyalCustomers}
        />

        <WeekdayChart
          data={data.weekdays}
        />
      </div>

      <HourChart data={data.hours} />
    </section>
  );
}