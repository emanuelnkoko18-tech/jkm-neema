import { Resend } from "resend";

interface SendAddressReminderInput {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  service: string;
  salonName: string;
  salonAddress: string;
  salonCity: string;
  salonPostalCode: string;
  salonPhone?: string | null;
  googleMapsLink?: string | null;
}

interface SendAddressReminderResult {
  id: string | null;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendAddressReminder({
  bookingId,
  customerName,
  customerEmail,
  appointmentDate,
  appointmentTime,
  service,
  salonName,
  salonAddress,
  salonCity,
  salonPostalCode,
  salonPhone,
  googleMapsLink,
}: SendAddressReminderInput): Promise<SendAddressReminderResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY_MISSING");
  }

  if (!fromEmail) {
    throw new Error("RESEND_FROM_EMAIL_MISSING");
  }

  const safeName = escapeHtml(customerName);
  const safeService = escapeHtml(service);
  const safeSalonName = escapeHtml(salonName);
  const safeAddress = escapeHtml(salonAddress);
  const safeCity = escapeHtml(salonCity);
  const safePostalCode = escapeHtml(salonPostalCode);
  const safePhone = salonPhone
    ? escapeHtml(salonPhone)
    : null;

  const mapsButton = googleMapsLink
    ? `
      <div style="margin-top:28px;text-align:center">
        <a
          href="${escapeHtml(googleMapsLink)}"
          target="_blank"
          rel="noopener noreferrer"
          style="
            display:inline-block;
            padding:14px 24px;
            border-radius:4px;
            background:#cdae82;
            color:#111111;
            text-decoration:none;
            font-weight:700;
          "
        >
          Ouvrir dans Google Maps
        </a>
      </div>
    `
    : "";

  const phoneBlock = safePhone
    ? `
      <p style="margin:10px 0 0">
        <strong>Téléphone :</strong>
        <a
          href="tel:${safePhone}"
          style="color:#cdae82;text-decoration:none"
        >
          ${safePhone}
        </a>
      </p>
    `
    : "";

  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send(
    {
      from: fromEmail,
      to: [customerEmail],
      subject: `Votre adresse de rendez-vous — ${salonName}`,
      html: `
        <!doctype html>
        <html lang="fr">
          <head>
            <meta charset="utf-8" />
            <meta
              name="viewport"
              content="width=device-width,initial-scale=1"
            />
          </head>

          <body style="margin:0;background:#0b0b0b;padding:0">
            <div
              style="
                width:100%;
                background:#0b0b0b;
                padding:32px 16px;
                box-sizing:border-box;
                font-family:Arial,Helvetica,sans-serif;
                color:#f7f1e8;
              "
            >
              <div
                style="
                  max-width:620px;
                  margin:0 auto;
                  border:1px solid #b99769;
                  background:#111111;
                  padding:34px;
                  box-sizing:border-box;
                "
              >
                <p
                  style="
                    margin:0 0 12px;
                    color:#cdae82;
                    font-size:12px;
                    letter-spacing:3px;
                    text-transform:uppercase;
                  "
                >
                  ${safeSalonName}
                </p>

                <h1
                  style="
                    margin:0 0 24px;
                    font-size:28px;
                    line-height:1.25;
                    font-weight:500;
                  "
                >
                  Votre rendez-vous approche
                </h1>

                <p style="font-size:16px;line-height:1.7">
                  Bonjour ${safeName},
                </p>

                <p style="font-size:16px;line-height:1.7">
                  Votre rendez-vous est prévu demain. Voici
                  maintenant l’adresse complète où vous rendre.
                </p>

                <div
                  style="
                    margin:26px 0;
                    padding:22px;
                    border:1px solid #403528;
                    background:#171410;
                  "
                >
                  <p style="margin:0 0 12px">
                    <strong>Date :</strong>
                    ${appointmentDate}
                  </p>

                  <p style="margin:0 0 12px">
                    <strong>Heure :</strong>
                    ${appointmentTime}
                  </p>

                  <p style="margin:0">
                    <strong>Prestation :</strong>
                    ${safeService}
                  </p>
                </div>

                <div
                  style="
                    margin:26px 0;
                    padding:22px;
                    background:#f4eee4;
                    color:#171410;
                  "
                >
                  <p
                    style="
                      margin:0 0 10px;
                      color:#8b6337;
                      font-size:12px;
                      font-weight:700;
                      letter-spacing:2px;
                      text-transform:uppercase;
                    "
                  >
                    Adresse du rendez-vous
                  </p>

                  <p
                    style="
                      margin:0;
                      font-size:18px;
                      line-height:1.6;
                      font-weight:700;
                    "
                  >
                    ${safeAddress}<br />
                    ${safePostalCode} ${safeCity}
                  </p>

                  ${phoneBlock}
                </div>

                ${mapsButton}

                <p
                  style="
                    margin:30px 0 0;
                    font-size:14px;
                    line-height:1.7;
                    color:#d5c8b6;
                  "
                >
                  Merci d’arriver à l’heure. En cas de retard ou
                  d’empêchement, contactez le salon dès que possible.
                </p>

                <p
                  style="
                    margin:28px 0 0;
                    color:#cdae82;
                    line-height:1.7;
                  "
                >
                  À très bientôt,<br />
                  ${safeSalonName}
                </p>
              </div>
            </div>
          </body>
        </html>
      `,
    },
    {
      idempotencyKey: `address-reminder/${bookingId}`,
    },
  );

  if (error) {
    throw new Error(
      `RESEND_ADDRESS_EMAIL_ERROR: ${error.message}`,
    );
  }

  return {
    id: data?.id ?? null,
  };
}