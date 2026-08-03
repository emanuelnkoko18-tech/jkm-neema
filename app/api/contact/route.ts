import { NextResponse } from "next/server";
import { Resend } from "resend";

import {
  getPublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

const resend = new Resend(
  process.env.RESEND_API_KEY,
);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(
  request: Request,
) {
  try {
    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email
            .trim()
            .toLowerCase()
        : "";

    const subject =
      typeof body.subject === "string"
        ? body.subject.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (
      !name ||
      !email ||
      !subject ||
      !message
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Tous les champs sont obligatoires.",
        },
        {
          status: 400,
        },
      );
    }

    const salonSettings =
      await getPublicSalonSettings();

    /*
     * Priorité :
     * 1. e-mail configuré dans Admin → Salon
     * 2. variable CONTACT_TO_EMAIL
     */
    const recipient =
  process.env.CONTACT_TO_EMAIL?.trim();

console.log("CONTACT_TO_EMAIL configuré :", Boolean(recipient));
    if (!recipient) {
      console.error(
        "Aucun e-mail destinataire configuré pour le formulaire de contact.",
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Le formulaire de contact n’est pas encore configuré.",
        },
        {
          status: 500,
        },
      );
    }

    const safeName =
      escapeHtml(name);

    const safeEmail =
      escapeHtml(email);

    const safeSubject =
      escapeHtml(subject);

    const safeMessage =
      escapeHtml(message).replace(
        /\n/g,
        "<br />",
      );

    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      "onboarding@resend.dev";

    const {
      error: resendError,
    } = await resend.emails.send({
      from: `${salonSettings.salonName} <${fromEmail}>`,

      to: recipient,

      replyTo: email,

      subject:
        `✉️ Message de ${name} - ${subject}`,

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          padding: 24px;
          border: 1px solid #eeeeee;
          border-radius: 12px;
        ">
          <h2 style="
            color: #b0936b;
            border-bottom: 2px solid #b0936b;
            padding-bottom: 12px;
          ">
            Nouveau message de contact
          </h2>

          <table style="
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          ">
            <tr>
              <td style="
                padding: 8px 0;
                font-weight: bold;
                color: #555;
                width: 120px;
              ">
                Nom :
              </td>

              <td>
                ${safeName}
              </td>
            </tr>

            <tr>
              <td style="
                padding: 8px 0;
                font-weight: bold;
                color: #555;
              ">
                E-mail :
              </td>

              <td>
                <a href="mailto:${safeEmail}">
                  ${safeEmail}
                </a>
              </td>
            </tr>

            <tr>
              <td style="
                padding: 8px 0;
                font-weight: bold;
                color: #555;
              ">
                Objet :
              </td>

              <td style="font-weight: bold;">
                ${safeSubject}
              </td>
            </tr>
          </table>

          <div style="
            margin-top: 20px;
            padding: 15px;
            background: #f9f9f9;
            border-left: 4px solid #b0936b;
            border-radius: 4px;
          ">
            <p style="
              margin: 0 0 10px;
              font-weight: bold;
              color: #333;
            ">
              Message :
            </p>

            <div>
              ${safeMessage}
            </div>
          </div>
        </div>
      `,
    });

    if (resendError) {
      console.error(
        "Erreur Resend contact :",
        resendError,
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Le message n’a pas pu être envoyé.",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(
      "Erreur API contact :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Erreur lors de l’envoi du message.",
      },
      {
        status: 500,
      },
    );
  }
}