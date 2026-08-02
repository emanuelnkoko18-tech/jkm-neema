import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SALON_TIME_ZONE = "Europe/Paris";

interface AvailabilityDayRelation {
  availability_date: string;
  is_available: boolean;
}

interface AppointmentSlotRow {
  id: string;
  start_time: string;
  status: string;
  availability_days:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null;
}

function getParisDateKey() {
  return new Intl.DateTimeFormat("fr-CA", {
    timeZone: SALON_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getAvailabilityDay(
  relation:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null,
) {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

/**
 * Calcule le décalage horaire réel d'un fuseau pour une date donnée.
 * Cela prend également en compte le changement heure d'été / heure d'hiver.
 */
function getTimeZoneOffsetMilliseconds(
  date: Date,
  timeZone: string,
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  const utcEquivalent = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return utcEquivalent - date.getTime();
}

/**
 * Transforme une date et une heure de Paris en date ISO UTC.
 *
 * Exemple :
 * availability_date = "2026-08-12"
 * start_time = "15:30:00"
 *
 * Résultat :
 * "2026-08-12T13:30:00.000Z" en heure d'été.
 */
function parisDateTimeToIso(
  availabilityDate: string,
  startTime: string,
) {
  const [year, month, day] = availabilityDate
    .split("-")
    .map(Number);

  const normalizedTime = startTime.split("+")[0].split("Z")[0];

  const [hour = 0, minute = 0, second = 0] = normalizedTime
    .split(":")
    .map((value) => Number.parseInt(value, 10));

  if (
    !year ||
    !month ||
    !day ||
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    Number.isNaN(second)
  ) {
    throw new Error(
      `Date ou heure invalide : ${availabilityDate} ${startTime}`,
    );
  }

  const guessedUtcDate = new Date(
    Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second,
    ),
  );

  const firstOffset = getTimeZoneOffsetMilliseconds(
    guessedUtcDate,
    SALON_TIME_ZONE,
  );

  let utcTimestamp = guessedUtcDate.getTime() - firstOffset;

  const correctedDate = new Date(utcTimestamp);

  const correctedOffset = getTimeZoneOffsetMilliseconds(
    correctedDate,
    SALON_TIME_ZONE,
  );

  if (correctedOffset !== firstOffset) {
    utcTimestamp = guessedUtcDate.getTime() - correctedOffset;
  }

  return new Date(utcTimestamp).toISOString();
}

export async function GET() {
  try {
    const todayInParis = getParisDateKey();
    const nowTimestamp = Date.now();

    const { data, error } = await supabaseAdmin
      .from("appointment_slots")
      .select(`
        id,
        start_time,
        status,
        availability_days!inner (
          availability_date,
          is_available
        )
      `)
      .eq("status", "available")
      .eq("availability_days.is_available", true)
      .gte(
        "availability_days.availability_date",
        todayInParis,
      )
      .order("start_time", {
        ascending: true,
      });

    if (error) {
      console.error(
        "Erreur récupération des disponibilités :",
        {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
        },
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Impossible de récupérer les créneaux disponibles.",
        },
        {
          status: 500,
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        },
      );
    }

    const rows = (data ?? []) as unknown as AppointmentSlotRow[];

    const availableSlots = rows
      .map((slot) => {
        const availabilityDay = getAvailabilityDay(
          slot.availability_days,
        );

        if (
          !availabilityDay ||
          !availabilityDay.is_available ||
          !availabilityDay.availability_date
        ) {
          return null;
        }

        try {
          const startsAt = parisDateTimeToIso(
            availabilityDay.availability_date,
            slot.start_time,
          );

          return {
            id: slot.id,
            startsAt,
          };
        } catch (conversionError) {
          console.error(
            `Créneau ignoré à cause d'une date invalide : ${slot.id}`,
            conversionError,
          );

          return null;
        }
      })
      .filter(
        (
          slot,
        ): slot is {
          id: string;
          startsAt: string;
        } => Boolean(slot),
      )
      .filter(
        (slot) =>
          new Date(slot.startsAt).getTime() > nowTimestamp,
      )
      .sort(
        (first, second) =>
          new Date(first.startsAt).getTime() -
          new Date(second.startsAt).getTime(),
      );

    return NextResponse.json(
      {
        success: true,
        slots: availableSlots,
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error(
      "Erreur inattendue dans /api/availability :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Une erreur interne est survenue lors du chargement des disponibilités.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  }
}