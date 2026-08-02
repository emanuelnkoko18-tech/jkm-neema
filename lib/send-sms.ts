import twilio from "twilio";

const accountSid =
  process.env.TWILIO_ACCOUNT_SID;

const authToken =
  process.env.TWILIO_AUTH_TOKEN;

const fromNumber =
  process.env.TWILIO_PHONE_NUMBER;

function normalizePhoneNumber(
  value: string,
): string {
  const phone = value
    .trim()
    .replace(/[\s().-]/g, "");

  if (/^\+33[1-9]\d{8}$/.test(phone)) {
    return phone;
  }

  if (/^0033[1-9]\d{8}$/.test(phone)) {
    return `+${phone.slice(2)}`;
  }

  if (/^0[1-9]\d{8}$/.test(phone)) {
    return `+33${phone.slice(1)}`;
  }

  if (/^\+[1-9]\d{7,14}$/.test(phone)) {
    return phone;
  }

  throw new Error(
    "Numéro de téléphone invalide.",
  );
}

export async function sendSms(
  to: string,
  body: string,
) {
  if (
    process.env.SMS_ENABLED?.toLowerCase() !==
    "true"
  ) {
    console.log(
      "SMS non envoyé : SMS_ENABLED n’est pas activé.",
    );

    return null;
  }

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error(
      "Configuration Twilio manquante.",
    );
  }

  const message = body.trim();

  if (!message) {
    throw new Error(
      "Le contenu du SMS est vide.",
    );
  }

  const client = twilio(
    accountSid,
    authToken,
  );

  return client.messages.create({
    from: fromNumber,
    to: normalizePhoneNumber(to),
    body: message,
  });
}