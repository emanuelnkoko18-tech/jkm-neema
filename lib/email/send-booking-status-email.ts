import { Resend } from "resend";

import { generateBookingPdf } from "@/lib/pdf/generate-booking-pdf";

import {
  escapeHtml,
  formatBookingDate,
  formatBookingPrice,
  formatBookingTime,
  getBookingDate,
  getBookingTime,
  type BookingNotificationData,
  type BookingNotificationStatus,
} from "@/lib/notifications/booking-notification-types";

type EmailContent = {
  subject: string;
  text: string;
  html: string;
};

type EmailAttachment = {
  filename: string;
  content: string;
};

function getEmailConfiguration() {
  const apiKey =
    process.env.RESEND_API_KEY?.trim();

  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey) {
    throw new Error(
      "La variable RESEND_API_KEY est manquante.",
    );
  }

  if (!fromEmail) {
    throw new Error(
      "La variable RESEND_FROM_EMAIL est manquante.",
    );
  }

  return {
    resend: new Resend(apiKey),
    fromEmail,
  };
}

function sanitizeFilename(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function getBookingPdfFilename(
  booking: BookingNotificationData,
): string {
  const customerName = sanitizeFilename(
    booking.customer_name?.trim() ||
      "cliente",
  );

  const reference = sanitizeFilename(
    booking.id?.trim() || "reservation",
  );

  return `reservation-jkm-neema-${customerName}-${reference}.pdf`;
}

async function buildConfirmationAttachment(
  booking: BookingNotificationData,
): Promise<EmailAttachment> {
  const pdfBytes =
    await generateBookingPdf(booking);

  const base64Content =
    Buffer.from(pdfBytes).toString("base64");

  return {
    filename: getBookingPdfFilename(booking),
    content: base64Content,
  };
}

function buildDetailsHtml(
  booking: BookingNotificationData,
): string {
  const date = escapeHtml(
    formatBookingDate(getBookingDate(booking)),
  );

  const time = escapeHtml(
    formatBookingTime(getBookingTime(booking)),
  );

  const service = escapeHtml(
    booking.service?.trim() ||
      "Prestation de coiffure",
  );

  const optionName = booking.option_name?.trim()
    ? escapeHtml(booking.option_name.trim())
    : null;

  const price = escapeHtml(
    formatBookingPrice(booking.estimated_price),
  );

  return `
    <div
      style="
        margin-top: 28px;
        padding: 24px;
        background: #faf8f5;
        border: 1px solid #eadfce;
      "
    >
      <p
        style="
          margin: 0 0 16px;
          color: #9a7654;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
        "
      >
        Détails du rendez-vous
      </p>

      <p style="margin: 10px 0">
        <strong>Date :</strong> ${date}
      </p>

      <p style="margin: 10px 0">
        <strong>Heure :</strong> ${time}
      </p>

      <p style="margin: 10px 0">
        <strong>Prestation :</strong> ${service}
      </p>

      ${
        optionName
          ? `
            <p style="margin: 10px 0">
              <strong>Option :</strong> ${optionName}
            </p>
          `
          : ""
      }

      <p style="margin: 10px 0">
        <strong>Prix estimé :</strong> ${price}
      </p>
    </div>
  `;
}

function buildEmailLayout(input: {
  title: string;
  customerName: string;
  intro: string;
  details: string;
  notice: string;
  noticeBackground?: string;
  noticeBorder?: string;
}): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
      </head>

      <body
        style="
          margin: 0;
          padding: 0;
          background: #f4f1ed;
          font-family: Arial, Helvetica, sans-serif;
          color: #191919;
        "
      >
        <div
          style="
            width: 100%;
            padding: 32px 16px;
            box-sizing: border-box;
          "
        >
          <div
            style="
              max-width: 620px;
              margin: 0 auto;
              overflow: hidden;
              background: #ffffff;
              border: 1px solid #e8dfd3;
            "
          >
            <div
              style="
                padding: 32px;
                background: #080808;
                text-align: center;
              "
            >
              <p
                style="
                  margin: 0;
                  color: #c9a27e;
                  font-size: 13px;
                  font-weight: 700;
                  letter-spacing: 3px;
                "
              >
                JKM NEEMA
              </p>

              <h1
                style="
                  margin: 14px 0 0;
                  color: #ffffff;
                  font-size: 27px;
                  font-weight: 500;
                "
              >
                ${input.title}
              </h1>
            </div>

            <div style="padding: 32px">
              <p
                style="
                  margin: 0;
                  font-size: 16px;
                  line-height: 1.7;
                "
              >
                Bonjour ${input.customerName},
              </p>

              <p
                style="
                  margin: 16px 0 0;
                  color: #555555;
                  font-size: 16px;
                  line-height: 1.7;
                "
              >
                ${input.intro}
              </p>

              ${input.details}

              <div
                style="
                  margin-top: 24px;
                  padding: 18px;
                  background: ${
                    input.noticeBackground ??
                    "#fff8eb"
                  };
                  border-left: 4px solid ${
                    input.noticeBorder ??
                    "#c9a27e"
                  };
                "
              >
                <p
                  style="
                    margin: 0;
                    color: #695641;
                    font-size: 14px;
                    line-height: 1.6;
                  "
                >
                  ${input.notice}
                </p>
              </div>

              <p
                style="
                  margin: 28px 0 0;
                  color: #555555;
                  font-size: 15px;
                  line-height: 1.7;
                "
              >
                À bientôt,<br />
                <strong>JKM NEEMA</strong>
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

function buildConfirmationEmail(
  booking: BookingNotificationData,
): EmailContent {
  const rawCustomerName =
    booking.customer_name?.trim() ||
    "Madame";

  const customerName = escapeHtml(
    rawCustomerName,
  );

  const date = formatBookingDate(
    getBookingDate(booking),
  );

  const time = formatBookingTime(
    getBookingTime(booking),
  );

  const service =
    booking.service?.trim() ||
    "Prestation de coiffure";

  const price = formatBookingPrice(
    booking.estimated_price,
  );

  const text = [
    `Bonjour ${rawCustomerName},`,
    "",
    "Votre rendez-vous JKM NEEMA est confirmé.",
    "",
    `Date : ${date}`,
    `Heure : ${time}`,
    `Prestation : ${service}`,
    booking.option_name?.trim()
      ? `Option : ${booking.option_name.trim()}`
      : null,
    `Prix estimé : ${price}`,
    "",
    "Votre fiche de réservation est jointe à cet e-mail au format PDF.",
    "",
    "L’adresse complète vous sera communiquée dans l’e-mail de rappel avant le rendez-vous.",
    "",
    "À bientôt,",
    "JKM NEEMA",
  ]
    .filter(
      (
        line,
      ): line is string =>
        typeof line === "string",
    )
    .join("\n");

  return {
    subject:
      "Votre rendez-vous JKM NEEMA est confirmé",

    text,

    html: buildEmailLayout({
      title: "Rendez-vous confirmé",
      customerName,
      intro:
        "Votre rendez-vous a bien été confirmé par JKM NEEMA. Votre fiche de réservation est jointe à cet e-mail au format PDF.",
      details: buildDetailsHtml(booking),
      notice:
        "Conservez votre fiche PDF. L’adresse complète vous sera communiquée dans l’e-mail de rappel envoyé avant votre rendez-vous.",
    }),
  };
}

function buildCancellationEmail(
  booking: BookingNotificationData,
): EmailContent {
  const rawCustomerName =
    booking.customer_name?.trim() ||
    "Madame";

  const customerName = escapeHtml(
    rawCustomerName,
  );

  const date = formatBookingDate(
    getBookingDate(booking),
  );

  const time = formatBookingTime(
    getBookingTime(booking),
  );

  const service =
    booking.service?.trim() ||
    "Prestation de coiffure";

  const text = [
    `Bonjour ${rawCustomerName},`,
    "",
    "Votre rendez-vous JKM NEEMA a été annulé.",
    "",
    `Date initialement prévue : ${date}`,
    `Heure : ${time}`,
    `Prestation : ${service}`,
    "",
    "Le créneau a été libéré. Vous pouvez effectuer une nouvelle réservation depuis notre site.",
    "",
    "JKM NEEMA",
  ].join("\n");

  return {
    subject:
      "Annulation de votre rendez-vous JKM NEEMA",

    text,

    html: buildEmailLayout({
      title: "Rendez-vous annulé",
      customerName,
      intro:
        "Nous vous informons que votre rendez-vous JKM NEEMA a été annulé.",
      details: buildDetailsHtml(booking),
      notice:
        "Le créneau est désormais libéré. Vous pouvez effectuer une nouvelle réservation depuis notre site.",
      noticeBackground: "#fff8f8",
      noticeBorder: "#a34c4c",
    }),
  };
}

export async function sendBookingStatusEmail(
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
    booking.customer_email?.trim();

  if (!recipient) {
    throw new Error(
      "La cliente ne possède aucune adresse e-mail.",
    );
  }

  const { resend, fromEmail } =
    getEmailConfiguration();

  const content =
    status === "confirmed"
      ? buildConfirmationEmail(booking)
      : buildCancellationEmail(booking);

  /*
   * Le PDF est joint uniquement lors
   * de la confirmation.
   *
   * L'e-mail d'annulation ne contient
   * aucune pièce jointe.
   */
  const attachments =
    status === "confirmed"
      ? [
          await buildConfirmationAttachment(
            booking,
          ),
        ]
      : undefined;

  const { data, error } =
    await resend.emails.send({
      from: fromEmail,
      to: recipient,
      subject: content.subject,
      text: content.text,
      html: content.html,
      attachments,
    });

  if (error) {
    throw new Error(
      `L’e-mail n’a pas pu être envoyé : ${error.message}`,
    );
  }

  console.log("E-mail de statut envoyé :", {
    bookingId: booking.id,
    status,
    recipient,
    hasPdfAttachment:
      status === "confirmed",
    providerMessageId: data?.id ?? null,
  });
}