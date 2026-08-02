type SmsBookingData = {
  customerName?: string | null;
  appointmentDate?: string | null;
  startTime?: string | null;
  service?: string | null;
};

function formatAppointmentDate(
  value?: string | null,
) {
  if (!value) {
    return "à la date prévue";
  }

  const date = new Date(
    `${value}T12:00:00`,
  );

  if (Number.isNaN(date.getTime())) {
    return "à la date prévue";
  }

  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/Paris",
    },
  ).format(date);
}

function formatAppointmentTime(
  value?: string | null,
) {
  if (!value) {
    return "à l’heure prévue";
  }

  return value
    .slice(0, 5)
    .replace(":", "h");
}

function getFirstName(
  customerName?: string | null,
) {
  const normalizedName =
    customerName?.trim();

  if (!normalizedName) {
    return "";
  }

  return normalizedName.split(/\s+/)[0];
}

export function buildConfirmationSms(
  booking: SmsBookingData,
) {
  const firstName = getFirstName(
    booking.customerName,
  );

  const greeting = firstName
    ? `Bonjour ${firstName},`
    : "Bonjour,";

  const date = formatAppointmentDate(
    booking.appointmentDate,
  );

  const time = formatAppointmentTime(
    booking.startTime,
  );

  return [
    greeting,
    `votre rendez-vous JKM NEEMA est confirmé pour le ${date} à ${time}.`,
    booking.service
      ? `Prestation : ${booking.service}.`
      : null,
    "À bientôt.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildReminderSms(
  booking: SmsBookingData,
) {
  const firstName = getFirstName(
    booking.customerName,
  );

  const greeting = firstName
    ? `Bonjour ${firstName},`
    : "Bonjour,";

  const time = formatAppointmentTime(
    booking.startTime,
  );

  return [
    greeting,
    `petit rappel : votre rendez-vous JKM NEEMA est prévu demain à ${time}.`,
    booking.service
      ? `Prestation : ${booking.service}.`
      : null,
    "À demain.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildCancellationSms(
  booking: SmsBookingData,
) {
  const firstName = getFirstName(
    booking.customerName,
  );

  const greeting = firstName
    ? `Bonjour ${firstName},`
    : "Bonjour,";

  const date = formatAppointmentDate(
    booking.appointmentDate,
  );

  const time = formatAppointmentTime(
    booking.startTime,
  );

  return [
    greeting,
    `votre rendez-vous JKM NEEMA du ${date} à ${time} a été annulé.`,
    "Vous pouvez réserver un nouveau créneau depuis notre site.",
  ].join(" ");
}