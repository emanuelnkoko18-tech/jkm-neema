import { NextRequest } from "next/server";

import { generateBookingPdf } from "@/lib/pdf/generate-booking-pdf";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

import type { BookingNotificationData } from "@/lib/notifications/booking-notification-types";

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
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() ||
    "cliente";

  return `rendez-vous-jkm-neema-${normalizedName}.pdf`;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const supabase =
      await createClient();

    const {
      data: { user },
      error: authenticationError,
    } = await supabase.auth.getUser();

    if (
      authenticationError ||
      !user
    ) {
      return Response.json(
        {
          error:
            "Vous devez être connecte pour telecharger ce document.",
        },
        {
          status: 401,
        },
      );
    }

    const { id } =
      await context.params;

    const bookingId = id?.trim();

    if (!bookingId) {
      return Response.json(
        {
          error:
            "La reference de la reservation est manquante.",
        },
        {
          status: 400,
        },
      );
    }

    const { data, error } =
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
        .eq("id", bookingId)
        .single();

    if (error || !data) {
      console.error(
        "Erreur chargement reservation PDF :",
        {
          bookingId,
          message: error?.message,
          code: error?.code,
          details: error?.details,
          hint: error?.hint,
        },
      );

      return Response.json(
        {
          error:
            "Cette reservation est introuvable.",
        },
        {
          status: 404,
        },
      );
    }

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

    return new Response(
      Buffer.from(pdfBytes),
      {
        status: 200,
        headers: {
          "Content-Type":
            "application/pdf",

          "Content-Disposition":
            `attachment; filename="${filename}"`,

          "Cache-Control":
            "private, no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    console.error(
      "Erreur generation PDF :",
      error,
    );

    return Response.json(
      {
        error:
          "Le PDF n'a pas pu etre genere.",
      },
      {
        status: 500,
      },
    );
  }
}