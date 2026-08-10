import { NextRequest } from "next/server";

import { getAdminUser } from "@/lib/auth/get-admin-user";
import { generateBookingPdf } from "@/lib/pdf/generate-booking-pdf";
import { supabaseAdmin } from "@/lib/supabase-admin";

import type {
  BookingNotificationData,
} from "@/lib/notifications/booking-notification-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function createSafeFilename(
  customerName?: string | null,
): string {
  const normalizedName =
    customerName
      ?.normalize("NFD")
      .replace(
        /[\u0300-\u036f]/g,
        "",
      )
      .replace(
        /[^a-zA-Z0-9]+/g,
        "-",
      )
      .replace(
        /^-+|-+$/g,
        "",
      )
      .toLowerCase() ||
    "cliente";

  return `rendez-vous-jkm-neema-${normalizedName}.pdf`;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    // =================================
    // SÉCURITÉ ADMIN
    // =================================

    const adminUser =
      await getAdminUser();

    if (!adminUser) {
      return Response.json(
        {
          error:
            "Accès non autorisé.",
        },
        {
          status: 401,
        },
      );
    }

    // =================================
    // ID DE LA RÉSERVATION
    // =================================

    const { id } =
      await context.params;

    const bookingId =
      id?.trim();

    if (!bookingId) {
      return Response.json(
        {
          error:
            "La référence de la réservation est manquante.",
        },
        {
          status: 400,
        },
      );
    }

    // =================================
    // RÉCUPÉRATION DE LA RÉSERVATION
    // =================================

    const {
      data,
      error,
    } =
      await supabaseAdmin
        .from("bookings")
        .select(`
          id,
          customer_name,
          customer_email,
          customer_phone,
          service,
          option_name,
          estimated_price,
          status,
          appointment_slots (
            start_time,
            availability_days (
              availability_date
            )
          )
        `)
        .eq(
          "id",
          bookingId,
        )
        .single();

    if (
      error ||
      !data
    ) {
      console.error(
        "Erreur chargement réservation PDF :",
        {
          bookingId,
          message:
            error?.message,
          code:
            error?.code,
          details:
            error?.details,
          hint:
            error?.hint,
        },
      );

      return Response.json(
        {
          error:
            "Cette réservation est introuvable.",
        },
        {
          status: 404,
        },
      );
    }

    // =================================
    // GÉNÉRATION DU PDF
    // =================================

    const booking =
      data as unknown as BookingNotificationData;

    const pdfBytes =
      await generateBookingPdf(
        booking,
      );

    const filename =
      createSafeFilename(
        booking.customer_name,
      );

    // =================================
    // RÉPONSE PDF
    // =================================

    return new Response(
      Buffer.from(
        pdfBytes,
      ),
      {
        status: 200,

        headers: {
          "Content-Type":
            "application/pdf",

          "Content-Disposition":
            `attachment; filename="${filename}"`,

          "Cache-Control":
            "private, no-store, max-age=0",

          "X-Content-Type-Options":
            "nosniff",
        },
      },
    );
  } catch (error) {
    console.error(
      "Erreur génération PDF :",
      error,
    );

    return Response.json(
      {
        error:
          "Le PDF n'a pas pu être généré.",
      },
      {
        status: 500,
      },
    );
  }
}