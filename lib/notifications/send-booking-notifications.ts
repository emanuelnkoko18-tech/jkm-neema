import { sendBookingStatusEmail } from "@/lib/email/send-booking-status-email";
import { sendBookingStatusSms } from "@/lib/sms/send-booking-status-sms";

import type {
  BookingNotificationData,
  BookingNotificationStatus,
} from "@/lib/notifications/booking-notification-types";

export type BookingNotificationResult = {
  email: {
    success: boolean;
    error: string | null;
  };
  sms: {
    success: boolean;
    error: string | null;
  };
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Une erreur inconnue est survenue.";
}

export async function sendBookingNotifications(
  booking: BookingNotificationData,
  status: BookingNotificationStatus,
): Promise<BookingNotificationResult> {
  const [emailResult, smsResult] =
    await Promise.allSettled([
      sendBookingStatusEmail(booking, status),
      sendBookingStatusSms(booking, status),
    ]);

  const result: BookingNotificationResult = {
    email: {
      success: emailResult.status === "fulfilled",
      error:
        emailResult.status === "rejected"
          ? getErrorMessage(emailResult.reason)
          : null,
    },
    sms: {
      success: smsResult.status === "fulfilled",
      error:
        smsResult.status === "rejected"
          ? getErrorMessage(smsResult.reason)
          : null,
    },
  };

  if (!result.email.success) {
    console.error(
      "Échec de la notification e-mail :",
      {
        bookingId: booking.id,
        status,
        error: result.email.error,
      },
    );
  }

  if (!result.sms.success) {
    console.error(
      "Échec de la notification SMS :",
      {
        bookingId: booking.id,
        status,
        error: result.sms.error,
      },
    );
  }

  return result;
}