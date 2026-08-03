import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import AvailabilityManager from "./AvailabilityManager";

type AvailabilityPageProps = {
  searchParams: Promise<{
    month?: string;
  }>;
};

type SlotStatus =
  | "available"
  | "booked"
  | "blocked";

type AppointmentSlot = {
  id: string;
  start_time: string;
  status: SlotStatus;
};

type AvailabilityDay = {
  id: string;
  availability_date: string;
  is_available: boolean;
  note: string | null;
  appointment_slots: AppointmentSlot[];
};

function resolveMonth(value?: string) {
  const now = new Date();

  if (!value) {
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    };
  }

  const match = value.match(
    /^(\d{4})-(0[1-9]|1[0-2])$/,
  );

  if (!match) {
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    };
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
  };
}

function formatDateForDatabase(
  date: Date,
) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonthLimits(
  year: number,
  month: number,
) {
  const firstDay = `${year}-${String(
    month,
  ).padStart(2, "0")}-01`;

  const lastDayNumber = new Date(
    year,
    month,
    0,
  ).getDate();

  const lastDay = `${year}-${String(
    month,
  ).padStart(2, "0")}-${String(
    lastDayNumber,
  ).padStart(2, "0")}`;

  return {
    firstDay,
    lastDay,
  };
}

export default async function AvailabilityPage({
  searchParams,
}: AvailabilityPageProps) {
  const params = await searchParams;

  const { year, month } = resolveMonth(
    params.month,
  );

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { firstDay, lastDay } =
    getMonthLimits(year, month);

  const now = new Date();

  const currentYear =
    now.getFullYear();

  const currentMonth =
    now.getMonth() + 1;

  const today =
    formatDateForDatabase(now);

  /*
   * Si on consulte le mois courant :
   * on commence à aujourd'hui.
   *
   * Si on consulte un mois futur :
   * on commence au premier jour du mois.
   */
  const minimumDate =
    year === currentYear &&
    month === currentMonth
      ? today
      : firstDay;

  const { data, error } = await supabase
    .from("availability_days")
    .select(
      `
        id,
        availability_date,
        is_available,
        note,
        appointment_slots (
          id,
          start_time,
          status
        )
      `,
    )
    .gte(
      "availability_date",
      minimumDate,
    )
    .lte(
      "availability_date",
      lastDay,
    )
    .order(
      "availability_date",
      {
        ascending: true,
      },
    );

  if (error) {
    console.error(
      "Erreur chargement disponibilités :",
      error,
    );
  }

  const days =
    (data as AvailabilityDay[] | null) ??
    [];

  return (
    <main className="space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDAE82]">
          Gestion du planning
        </p>

        <h1 className="mt-3 text-3xl font-light text-white sm:text-4xl">
          Disponibilités
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
          Définis les jours disponibles et les heures
          précises auxquelles les clientes peuvent prendre
          rendez-vous.
        </p>
      </header>

      {error && (
        <div className="border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
          Les disponibilités n’ont pas pu être chargées.
          Vérifie la connexion à Supabase.
        </div>
      )}

      <AvailabilityManager
        key={`${year}-${month}`}
        year={year}
        month={month}
        days={days}
      />
    </main>
  );
}