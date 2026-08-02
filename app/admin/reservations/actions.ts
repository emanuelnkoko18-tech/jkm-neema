"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { sendBookingNotifications } from "@/lib/notifications/send-booking-notifications";

import type {
  BookingNotificationData,
  BookingNotificationStatus,
} from "@/lib/notifications/booking-notification-types";

type ReservationStatus =
  BookingNotificationStatus;

const allowedStatuses =
  new Set<ReservationStatus>([
    "confirmed",
    "cancelled",
    "completed",
  ]);

async function requireAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error(
      "Vous devez être connecté pour modifier cette réservation.",
    );
  }
}

async function getBookingForNotifications(
  bookingId: string,
): Promise<BookingNotificationData> {
  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(`
      id,
      customer_name,
      customer_email,
      customer_phone,
      service,
      option_name,
      supplements,
      estimated_price,
      customer_message,
      status,
      created_at,
      updated_at,
      appointment_slots (
        id,
        start_time,
        status,
        availability_days (
          availability_date,
          is_available,
          note
        )
      )
    `)
    .eq("id", bookingId)
    .single();

  if (error || !data) {
    console.error(
      "Erreur chargement réservation pour notifications :",
      {
        message: error?.message,
        code: error?.code,
        details: error?.details,
        hint: error?.hint,
      },
    );

    throw new Error(
      "Le statut a été modifié, mais les informations nécessaires aux notifications sont introuvables.",
    );
  }

  return data as unknown as BookingNotificationData;
}

function revalidateReservationPaths(
  bookingId: string,
) {
  revalidatePath("/admin");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/reservations");

  revalidatePath(
    `/admin/reservations/${bookingId}`,
  );

  revalidatePath("/admin/disponibilites");
  revalidatePath("/admin/calendrier");
  revalidatePath("/admin/clientes");
  revalidatePath("/reservation");
  revalidatePath("/");
}

export async function updateReservationStatus(
  formData: FormData,
) {
  await requireAuthenticatedUser();

  const bookingId = String(
    formData.get("bookingId") ?? "",
  ).trim();

  const requestedStatus = String(
    formData.get("status") ?? "",
  ).trim() as ReservationStatus;

  if (!bookingId) {
    throw new Error(
      "La référence de la réservation est manquante.",
    );
  }

  if (!allowedStatuses.has(requestedStatus)) {
    throw new Error(
      "Le nouveau statut de la réservation est invalide.",
    );
  }

  const {
    data: previousBooking,
    error: previousBookingError,
  } = await supabaseAdmin
    .from("bookings")
    .select("id, status")
    .eq("id", bookingId)
    .single();

  if (
    previousBookingError ||
    !previousBooking
  ) {
    throw new Error(
      "Cette réservation n’existe plus.",
    );
  }

  if (
    previousBooking.status === requestedStatus
  ) {
    revalidateReservationPaths(bookingId);
    return;
  }

  const { error } = await supabaseAdmin.rpc(
    "update_booking_status",
    {
      requested_booking_id: bookingId,
      requested_status: requestedStatus,
    },
  );

  if (error) {
    console.error(
      "Erreur update_booking_status :",
      {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      },
    );

    if (
      error.message.includes(
        "BOOKING_NOT_FOUND",
      )
    ) {
      throw new Error(
        "Cette réservation n’existe plus.",
      );
    }

    if (
      error.message.includes(
        "CANCELLED_BOOKING_CANNOT_BE_CONFIRMED",
      )
    ) {
      throw new Error(
        "Une réservation annulée ne peut pas être confirmée.",
      );
    }

    throw new Error(
      "Impossible de modifier cette réservation.",
    );
  }

  /*
   * La mise à jour du statut est déjà
   * enregistrée dans Supabase à ce stade.
   *
   * Une panne de Resend, Twilio ou du
   * générateur PDF ne doit donc pas annuler
   * le changement de statut.
   */
  if (
    requestedStatus === "confirmed" ||
    requestedStatus === "cancelled"
  ) {
    try {
      const booking =
        await getBookingForNotifications(
          bookingId,
        );

      const notificationResult =
        await sendBookingNotifications(
          booking,
          requestedStatus,
        );

      console.log(
        "Résultat des notifications :",
        {
          bookingId,
          requestedStatus,
          notificationResult,
        },
      );
    } catch (notificationError) {
      console.error(
        "Le statut a été enregistré, mais les notifications n’ont pas toutes pu être traitées :",
        notificationError,
      );
    }
  }

  revalidateReservationPaths(bookingId);
}