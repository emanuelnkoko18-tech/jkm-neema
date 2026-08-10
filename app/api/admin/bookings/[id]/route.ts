import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/auth/get-admin-user";
import { sendSms } from "@/lib/send-sms";
import { supabaseAdmin } from "@/lib/supabase-admin";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

interface UpdateStatusBody {
  status?: string;
}

interface BookingRow {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  service: string | null;
  appointment_date: string | null;
  start_time: string | null;
  status: string | null;
}

const allowedStatuses = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;

type BookingStatus =
  (typeof allowedStatuses)[number];

function formatDate(
  value: string | null,
): string {
  if (!value) {
    return "à la date prévue";
  }

  const date = new Date(
    `${value}T12:00:00`,
  );

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Paris",
    },
  ).format(date);
}

function formatTime(
  value: string | null,
): string {
  if (!value) {
    return "à l’heure prévue";
  }

  return value
    .slice(0, 5)
    .replace(":", "h");
}

function getFirstName(
  value: string | null,
): string {
  const name =
    value?.trim();

  if (!name) {
    return "";
  }

  return name.split(/\s+/)[0];
}

function buildStatusSms(
  booking: BookingRow,
  status: BookingStatus,
): string | null {
  const firstName =
    getFirstName(
      booking.customer_name,
    );

  const greeting =
    firstName
      ? `Bonjour ${firstName},`
      : "Bonjour,";

  const date =
    formatDate(
      booking.appointment_date,
    );

  const time =
    formatTime(
      booking.start_time,
    );

  const service =
    booking.service ??
    "votre prestation";

  if (
    status === "confirmed"
  ) {
    return [
      greeting,
      `votre rendez-vous JKM NEEMA est confirmé pour le ${date} à ${time}.`,
      `Prestation : ${service}.`,
      "À bientôt.",
    ].join(" ");
  }

  if (
    status === "cancelled"
  ) {
    return [
      greeting,
      `votre rendez-vous JKM NEEMA du ${date} à ${time} a été annulé.`,
      "Vous pouvez réserver un nouveau créneau depuis notre site.",
    ].join(" ");
  }

  if (
    status === "completed"
  ) {
    return [
      greeting,
      `votre rendez-vous JKM NEEMA pour ${service} est terminé.`,
      "Merci pour votre confiance et à bientôt.",
    ].join(" ");
  }

  return null;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // =================================
    // SÉCURITÉ ADMIN
    // =================================

    const adminUser =
      await getAdminUser();

    if (!adminUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Accès non autorisé.",
        },
        {
          status: 401,
        },
      );
    }

    // =================================
    // DONNÉES DE LA REQUÊTE
    // =================================

    const { id } =
      await context.params;

    const body =
      (await request.json()) as UpdateStatusBody;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Réservation introuvable.",
        },
        {
          status: 400,
        },
      );
    }

    if (
      !body.status ||
      !allowedStatuses.includes(
        body.status as BookingStatus,
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Statut invalide.",
        },
        {
          status: 400,
        },
      );
    }

    const newStatus =
      body.status as BookingStatus;

    // =================================
    // RÉCUPÉRATION DE LA RÉSERVATION
    // =================================

    const {
      data: booking,
      error: bookingError,
    } =
      await supabaseAdmin
        .from("bookings")
        .select(
          `
            id,
            customer_name,
            customer_email,
            customer_phone,
            service,
            appointment_date,
            start_time,
            status
          `,
        )
        .eq("id", id)
        .single();

    if (
      bookingError ||
      !booking
    ) {
      console.error(
        "Erreur récupération réservation :",
        bookingError,
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Cette réservation n’existe pas.",
        },
        {
          status: 404,
        },
      );
    }

    const typedBooking =
      booking as BookingRow;

    if (
      typedBooking.status ===
      newStatus
    ) {
      return NextResponse.json({
        success: true,
        message:
          "La réservation possède déjà ce statut.",
        booking: {
          id: typedBooking.id,
          status:
            typedBooking.status,
        },
      });
    }

    // =================================
    // MISE À JOUR DU STATUT
    // =================================

    const {
      data: updatedBooking,
      error: updateError,
    } =
      await supabaseAdmin
        .from("bookings")
        .update({
          status: newStatus,
          updated_at:
            new Date().toISOString(),
        })
        .eq("id", id)
        .select(
          "id, status",
        )
        .single();

    if (
      updateError ||
      !updatedBooking
    ) {
      console.error(
        "Erreur modification statut réservation :",
        updateError,
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Impossible de modifier le statut.",
        },
        {
          status: 500,
        },
      );
    }

    // =================================
    // ENVOI SMS
    // =================================

    let smsSent = false;

    let smsError:
      | string
      | null = null;

    if (
      typedBooking.customer_phone &&
      newStatus !== "pending"
    ) {
      const smsBody =
        buildStatusSms(
          typedBooking,
          newStatus,
        );

      if (smsBody) {
        try {
          await sendSms(
            typedBooking.customer_phone,
            smsBody,
          );

          smsSent = true;

          console.log(
            `SMS ${newStatus} envoyé à ${typedBooking.customer_phone}`,
          );
        } catch (error) {
          smsError =
            error instanceof Error
              ? error.message
              : "Erreur inconnue pendant l’envoi du SMS.";

          console.error(
            "Erreur SMS changement de statut :",
            error,
          );
        }
      }
    }

    // =================================
    // RÉPONSE
    // =================================

    return NextResponse.json({
      success: true,
      message:
        "Le statut a bien été modifié.",
      booking:
        updatedBooking,
      notifications: {
        smsSent,
        smsError,
      },
    });
  } catch (error) {
    console.error(
      "Erreur API statut réservation :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Une erreur interne est survenue.",
      },
      {
        status: 500,
      },
    );
  }
}