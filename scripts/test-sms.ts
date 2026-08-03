import { sendSms } from "../lib/send-sms";

async function main() {
  try {
    const result = await sendSms(
      "+33767836392",
      "Test SMS JKM NEEMA",
    );

    console.log(
      "SMS envoyé avec succès",
      {
        sid: result?.sid,
        status: result?.status,
      },
    );
  } catch (error) {
    console.error(
      "ERREUR TWILIO :",
      error,
    );
  }
}

main();