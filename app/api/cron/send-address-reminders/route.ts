import { NextRequest, NextResponse } from "next/server";

import { sendAddressReminder } from "@/lib/email/send-address-reminder";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

const SALON_TIME_ZONE = "Europe/Paris";
const REMINDER_WINDOW_START_HOURS = 23;
const REMINDER_WINDOW_END_HOURS = 25;
const MAX_BOOKINGS_PER_RUN = 50;

interface AvailabilityDayRelation {
  availability_date: string;
}

interface AppointmentSlotRelation {
  id: string;
  start_time: string;
  availability_days:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null;
}

interface DueBookingRow {
  id: string;
  customer_name: string;
  customer_email: string;
  service: string;
  status: string;
  address_sent_at: string | null;
  appointment_slots:
    | AppointmentSlotRelation
    | AppointmentSlotRelation[]
    | null;
}

interface SalonSettingsRow {
  salon_name: string;
  address: string;
  city: string;
  postal_code: string;
  phone: string | null;
  email: string | null;
  google_maps_link: string | null;
}

function getFirstRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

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

function parisDateTimeToDate(
  availabilityDate: string,
  startTime: string,
) {
  const [year, month, day] = availabilityDate
    .split("-")
    .map(Number);

  const normalizedTime = startTime
    .split("+")[0]
    .split("Z")[0];

  const [hour = 0, minute = 0, second = 0] =
    normalizedTime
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
    throw new Error("INVALID_APPOINTMENT_DATE");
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

  let utcTimestamp =
    guessedUtcDate.getTime() - firstOffset;

  const correctedDate = new Date(utcTimestamp);

  const correctedOffset =
    getTimeZoneOffsetMilliseconds(
      correctedDate,
      SALON_TIME_ZONE,
    );

  if (correctedOffset !== firstOffset) {
    utcTimestamp =
      guessedUtcDate.getTime() - correctedOffset;
  }

  return new Date(utcTimestamp);
}

function formatAppointmentDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: SALON_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatAppointmentTime(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: SALON_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function isAuthorized(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("CRON_SECRET est absent.");
    return false;
  }

  const authorization =
    request.headers.get("authorization");

  return authorization === `Bearer ${cronSecret}`;
}

async function writeNotificationLog(input: {
  bookingId: string;
  recipient: string;
  status: "sent" | "failed" | "skipped";
  providerMessageId?: string | null;
  errorMessage?: string | null;
}) {
  const { error } = await supabaseAdmin
    .from("notification_logs")
    .insert({
      booking_id: input.bookingId,
      channel: "email",
      notification_type: "address_reminder",
      recipient: input.recipient,
      status: input.status,
      provider_message_id:
        input.providerMessageId ?? null,
      error_message: input.errorMessage ?? null,
    });

  if (error) {
    console.error(
      "Impossible d’écrire notification_logs :",
      {
        bookingId: input.bookingId,
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      },
    );
  }
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      {
        success: false,
        message: "Accès refusé.",
      },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const startedAt = new Date();

  const windowStart = new Date(
    startedAt.getTime() +
      REMINDER_WINDOW_START_HOURS *
        60 *
        60 *
        1000,
  );

  const windowEnd = new Date(
    startedAt.getTime() +
      REMINDER_WINDOW_END_HOURS *
        60 *
        60 *
        1000,
  );

  const summary = {
    checked: 0,
    eligible: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
  };

  try {
    const {
      data: salonData,
      error: salonError,
    } = await supabaseAdmin
      .from("salon_settings")
      .select(`
        salon_name,
        address,
        city,
        postal_code,
        phone,
        email,
        google_maps_link
      `)
      .limit(1)
      .maybeSingle();

    if (salonError) {
      throw new Error(
        `SALON_SETTINGS_ERROR: ${salonError.message}`,
      );
    }

    if (!salonData) {
      throw new Error("SALON_SETTINGS_NOT_FOUND");
    }

    const salon =
      salonData as SalonSettingsRow;

    if (
      !salon.salon_name ||
      !salon.address ||
      !salon.city ||
      !salon.postal_code
    ) {
      throw new Error(
        "SALON_SETTINGS_INCOMPLETE",
      );
    }

    const {
      data: bookingsData,
      error: bookingsError,
    } = await supabaseAdmin
      .from("bookings")
      .select(`
        id,
        customer_name,
        customer_email,
        service,
        status,
        address_sent_at,
        appointment_slots!inner (
          id,
          start_time,
          availability_days!inner (
            availability_date
          )
        )
      `)
      .is("address_sent_at", null)
      .in("status", [
        "pending",
        "confirmed",
      ])
      .order("created_at", {
        ascending: true,
      })
      .limit(MAX_BOOKINGS_PER_RUN);

    if (bookingsError) {
      throw new Error(
        `BOOKINGS_QUERY_ERROR: ${bookingsError.message}`,
      );
    }

    const bookings =
      (bookingsData ?? []) as unknown as DueBookingRow[];

    summary.checked = bookings.length;

    for (const booking of bookings) {
      const slot = getFirstRelation(
        booking.appointment_slots,
      );

      const availabilityDay = slot
        ? getFirstRelation(
            slot.availability_days,
          )
        : null;

      if (
        !slot ||
        !availabilityDay ||
        !booking.customer_email
      ) {
        summary.skipped += 1;

        await writeNotificationLog({
          bookingId: booking.id,
          recipient:
            booking.customer_email ?? "",
          status: "skipped",
          errorMessage:
            "Données de rendez-vous incomplètes.",
        });

        continue;
      }

      let appointmentDate: Date;

      try {
        appointmentDate =
          parisDateTimeToDate(
            availabilityDay.availability_date,
            slot.start_time,
          );
      } catch (error) {
        summary.failed += 1;

        await writeNotificationLog({
          bookingId: booking.id,
          recipient: booking.customer_email,
          status: "failed",
          errorMessage:
            error instanceof Error
              ? error.message
              : "Date de rendez-vous invalide.",
        });

        continue;
      }

      if (
        appointmentDate < windowStart ||
        appointmentDate > windowEnd
      ) {
        continue;
      }

      summary.eligible += 1;

      /*
       * On réserve temporairement l’envoi.
       * Cette mise à jour évite que deux appels Cron
       * traitent simultanément la même réservation.
       */
      const {
        data: claimedBooking,
        error: claimError,
      } = await supabaseAdmin
        .from("bookings")
        .update({
          address_email_status: "processing",
        })
        .eq("id", booking.id)
        .is("address_sent_at", null)
        .neq(
          "address_email_status",
          "processing",
        )
        .select("id")
        .maybeSingle();

      if (claimError) {
        summary.failed += 1;

        await writeNotificationLog({
          bookingId: booking.id,
          recipient: booking.customer_email,
          status: "failed",
          errorMessage:
            `Impossible de réserver l’envoi : ${claimError.message}`,
        });

        continue;
      }

      if (!claimedBooking) {
        summary.skipped += 1;
        continue;
      }

      try {
        const result =
          await sendAddressReminder({
            bookingId: booking.id,
            customerName:
              booking.customer_name,
            customerEmail:
              booking.customer_email,
            appointmentDate:
              formatAppointmentDate(
                appointmentDate,
              ),
            appointmentTime:
              formatAppointmentTime(
                appointmentDate,
              ),
            service: booking.service,
            salonName: salon.salon_name,
            salonAddress: salon.address,
            salonCity: salon.city,
            salonPostalCode:
              salon.postal_code,
            salonPhone: salon.phone,
            googleMapsLink:
              salon.google_maps_link,
          });

        const sentAt =
          new Date().toISOString();

        const { error: updateError } =
          await supabaseAdmin
            .from("bookings")
            .update({
              address_sent_at: sentAt,
              address_email_status: "sent",
              reminder_email_sent_at:
                sentAt,
              reminder_status: "sent",
            })
            .eq("id", booking.id);

        if (updateError) {
          throw new Error(
            `BOOKING_UPDATE_ERROR: ${updateError.message}`,
          );
        }

        await writeNotificationLog({
          bookingId: booking.id,
          recipient: booking.customer_email,
          status: "sent",
          providerMessageId: result.id,
        });

        summary.sent += 1;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Erreur inconnue.";

        await supabaseAdmin
          .from("bookings")
          .update({
            address_email_status: "failed",
            reminder_status: "failed",
          })
          .eq("id", booking.id);

        await writeNotificationLog({
          bookingId: booking.id,
          recipient: booking.customer_email,
          status: "failed",
          errorMessage,
        });

        summary.failed += 1;
      }
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Traitement des rappels terminé.",
        window: {
          start: windowStart.toISOString(),
          end: windowEnd.toISOString(),
        },
        summary,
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
      "Erreur Cron adresse :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Le traitement des rappels a échoué.",
        error:
          error instanceof Error
            ? error.message
            : "Erreur inconnue.",
        summary,
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}