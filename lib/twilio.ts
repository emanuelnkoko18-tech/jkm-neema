import twilio, {
  type Twilio,
} from "twilio";

let twilioClient: Twilio | null = null;

function getRequiredEnvironmentVariable(
  name: string,
) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `La variable d’environnement ${name} est manquante.`,
    );
  }

  return value;
}

export function isSmsEnabled() {
  return (
    process.env.SMS_ENABLED
      ?.trim()
      .toLowerCase() === "true"
  );
}

export function getTwilioPhoneNumber() {
  return getRequiredEnvironmentVariable(
    "TWILIO_PHONE_NUMBER",
  );
}

export function getTwilioClient() {
  if (twilioClient) {
    return twilioClient;
  }

  const accountSid =
    getRequiredEnvironmentVariable(
      "TWILIO_ACCOUNT_SID",
    );

  const authToken =
    getRequiredEnvironmentVariable(
      "TWILIO_AUTH_TOKEN",
    );

  twilioClient = twilio(
    accountSid,
    authToken,
    {
      autoRetry: true,
      maxRetries: 3,
    },
  );

  return twilioClient;
}