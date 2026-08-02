export type BookingNotificationStatus =
  | "confirmed"
  | "cancelled"
  | "completed";

export type AvailabilityDayRelation = {
  availability_date: string | null;
};

export type AppointmentSlotRelation = {
  start_time: string | null;
  availability_days:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null;
};

export type BookingNotificationData = {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  service: string | null;
  option_name: string | null;
  estimated_price: number | null;
  status: string | null;
  appointment_slots:
    | AppointmentSlotRelation
    | AppointmentSlotRelation[]
    | null;
};

export function getSingleRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (!relation) {
    return null;
  }

  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

export function getBookingDate(
  booking: BookingNotificationData,
): string | null {
  const appointmentSlot = getSingleRelation(
    booking.appointment_slots,
  );

  const availabilityDay = getSingleRelation(
    appointmentSlot?.availability_days ?? null,
  );

  return availabilityDay?.availability_date ?? null;
}

export function getBookingTime(
  booking: BookingNotificationData,
): string | null {
  const appointmentSlot = getSingleRelation(
    booking.appointment_slots,
  );

  return appointmentSlot?.start_time ?? null;
}

export function formatBookingDate(
  value?: string | null,
): string {
  if (!value) {
    return "Date à confirmer";
  }

  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Date à confirmer";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(date);
}

export function formatBookingTime(
  value?: string | null,
): string {
  if (!value) {
    return "Heure à confirmer";
  }

  return value.slice(0, 5).replace(":", "h");
}

export function formatBookingPrice(
  value?: number | null,
): string {
  if (
    value === null ||
    value === undefined ||
    Number.isNaN(value)
  ) {
    return "À confirmer";
  }

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}