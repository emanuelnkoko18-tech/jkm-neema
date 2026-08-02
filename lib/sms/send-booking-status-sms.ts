import { sendSms } from "@/lib/send-sms";

import {
  formatBookingDate,
  formatBookingTime,
  getBookingDate,
  getBookingTime,
  type BookingNotificationData,
  type BookingNotificationStatus,
} from "@/lib/notifications/booking-notification-types";

function getFirstName(
  customerName?: string | null,
): string {
  const normalizedName =
    customerName?.trim();

  if (!normalizedName) {
    return "";
  }

  return normalizedName.split(/\s+/)[0] ?? "";
}

function buildConfirmationSms(
  booking: BookingNotificationData,
): string {
  const firstName = getFirstName(
    booking.customer_name,
  );

  const greeting = firstName
    ? `Bonjour ${firstName},`
    : "Bonjour,";

  const date = formatBookingDate(
    getBookingDate(booking),
  );

  const time = formatBookingTime(
    getBookingTime(booking),
  );

  const service =
    booking.service?.trim() ||
    "votre prestation";

  return [
    greeting,
    `votre rendez-vous JKM NEEMA est confirmé pour le ${date} à ${time}.`,
    `Prestation : ${service}.`,
    "À bientôt.",
  ].join(" ");
}

function buildCancellationSms(
  booking: BookingNotificationData,
): string {
  const firstName = getFirstName(
    booking.customer_name,
  );

  const greeting = firstName
    ? `Bonjour ${firstName},`
    : "Bonjour,";

  const date = formatBookingDate(
    getBookingDate(booking),
  );

  const time = formatBookingTime(
    getBookingTime(booking),
  );

  return [
    greeting,
    `votre rendez-vous JKM NEEMA du ${date} à ${time} a été annulé.`,
    "Vous pouvez réserver un nouveau créneau depuis notre site.",
  ].join(" ");
}

export async function sendBookingStatusSms(
  booking: BookingNotificationData,
  status: BookingNotificationStatus,
): Promise<void> {
  if (
    status !== "confirmed" &&
    status !== "cancelled"
  ) {
    return;
  }

  const recipient =
    booking.customer_phone?.trim();

  if (!recipient) {
    throw new Error(
      "La cliente ne possède aucun numéro de téléphone.",
    );
  }

  const body =
    status === "confirmed"
      ? buildConfirmationSms(booking)
      : buildCancellationSms(booking);

  const message = await sendSms(
    recipient,
    body,
  );

  console.log("SMS de statut traité :", {
    bookingId: booking.id,
    status,
    recipient,
    providerMessageId: message?.sid ?? null,
  });
}