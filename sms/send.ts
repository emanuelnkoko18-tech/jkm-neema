import {
  getTwilioClient,
  getTwilioPhoneNumber,
  isSmsEnabled,
} from "@/lib/twilio";

type SendSmsInput = {
  to: string;
  body: string;
};

type SendSmsResult =
  | {
      success: true;
      skipped: false;
      messageSid: string;
      status: string;
    }
  | {
      success: true;
      skipped: true;
      reason: string;
    }
  | {
      success: false;
      skipped: false;
      error: string;
    };

function normalizeFrenchPhoneNumber(
  value: string,
) {
  const normalized = value
    .trim()
    .replace(/[.\s()-]/g, "");

  if (!normalized) {
    throw new Error(
      "Le numéro de téléphone est vide.",
    );
  }

  if (/^\+33[1-9]\d{8}$/.test(normalized)) {
    return normalized;
  }

  if (/^0033[1-9]\d{8}$/.test(normalized)) {
    return `+${normalized.slice(2)}`;
  }

  if (/^0[1-9]\d{8}$/.test(normalized)) {
    return `+33${normalized.slice(1)}`;
  }

  if (/^\+[1-9]\d{7,14}$/.test(normalized)) {
    return normalized;
  }

  throw new Error(
    "Le numéro de téléphone est invalide. Exemple attendu : +33612345678.",
  );
}

export async function sendSms({
  to,
  body,
}: SendSmsInput): Promise<SendSmsResult> {
  if (!isSmsEnabled()) {
    console.info(
      "SMS ignoré : SMS_ENABLED est désactivé.",
    );

    return {
      success: true,
      skipped: true,
      reason: "Les SMS sont désactivés.",
    };
  }

  const messageBody = body.trim();

  if (!messageBody) {
    return {
      success: false,
      skipped: false,
      error:
        "Le contenu du SMS est vide.",
    };
  }

  try {
    const recipient =
      normalizeFrenchPhoneNumber(to);

    const client = getTwilioClient();

    const message =
      await client.messages.create({
        from: getTwilioPhoneNumber(),
        to: recipient,
        body: messageBody,
      });

    console.info("SMS Twilio envoyé :", {
      messageSid: message.sid,
      recipient,
      status: message.status,
    });

    return {
      success: true,
      skipped: false,
      messageSid: message.sid,
      status: message.status,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Erreur inconnue pendant l’envoi du SMS.";

    console.error(
      "Erreur d’envoi du SMS Twilio :",
      error,
    );

    return {
      success: false,
      skipped: false,
      error: errorMessage,
    };
  }
}