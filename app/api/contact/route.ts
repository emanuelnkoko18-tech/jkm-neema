import { NextResponse } from "next/server";
import { Resend } from "resend";

import {
  getPublicSalonSettings,
} from "@/lib/salon/get-public-salon-settings";

export const dynamic = "force-dynamic";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value,
  );
}

function createResponse(
  body: Record<string, unknown>,
  status: number,
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate",
    },
  });
}

export async function POST(
  request: Request,
) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return createResponse(
        {
          success: false,
          error:
            "Les données envoyées sont invalides.",
        },
        400,
      );
    }

    if (
      !body ||
      typeof body !== "object"
    ) {
      return createResponse(
        {
          success: false,
          error:
            "Les données envoyées sont invalides.",
        },
        400,
      );
    }

    const data =
      body as Record<string, unknown>;

    const name =
      typeof data.name === "string"
        ? data.name.trim()
        : "";

    const email =
      typeof data.email === "string"
        ? data.email
            .trim()
            .toLowerCase()
        : "";

    const subject =
      typeof data.subject === "string"
        ? data.subject.trim()
        : "";

    const message =
      typeof data.message === "string"
        ? data.message.trim()
        : "";

    // ================================
    // CHAMPS OBLIGATOIRES
    // ================================

    if (
      !name ||
      !email ||
      !subject ||
      !message
    ) {
      return createResponse(
        {
          success: false,
          error:
            "Tous les champs sont obligatoires.",
        },
        400,
      );
    }

    // ================================
    // VALIDATION E-MAIL
    // ================================

    if (!isValidEmail(email)) {
      return createResponse(
        {
          success: false,
          error:
            "L’adresse e-mail n’est pas valide.",
        },
        400,
      );
    }

    // ================================
    // LIMITES DE TAILLE
    // ================================

    if (name.length > 100) {
      return createResponse(
        {
          success: false,
          error:
            "Le nom est trop long.",
        },
        400,
      );
    }

    if (email.length > 254) {
      return createResponse(
        {
          success: false,
          error:
            "L’adresse e-mail est trop longue.",
        },
        400,
      );
    }

    if (subject.length > 150) {
      return createResponse(
        {
          success: false,
          error:
            "L’objet du message est trop long.",
        },
        400,
      );
    }

    if (message.length > 5000) {
      return createResponse(
        {
          success: false,
          error:
            "Le message est trop long.",
        },
        400,
      );
    }

    // ================================
    // CONFIGURATION
    // ================================

    const apiKey =
      process.env.RESEND_API_KEY;

    const recipient =
      process.env.CONTACT_TO_EMAIL
        ?.trim();

    const fromEmail =
      process.env.RESEND_FROM_EMAIL
        ?.trim();

    if (
      !apiKey ||
      !recipient ||
      !fromEmail
    ) {
      console.error(
        "Configuration du formulaire de contact incomplète.",
      );

      return createResponse(
        {
          success: false,
          error:
            "Le formulaire de contact n’est pas encore configuré.",
        },
        500,
      );
    }

    const salonSettings =
      await getPublicSalonSettings();

    const resend =
      new Resend(apiKey);

    // ================================
    // ÉCHAPPEMENT HTML
    // ================================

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

    // ================================
    // ENVOI
    // ================================

    const {
      error: resendError,
    } = await resend.emails.send({
      from:
        `${salonSettings.salonName} <${fromEmail}>`,

      to: [recipient],

      replyTo: email,

      subject:
        `Message de ${name} - ${subject}`,

      html: `
        <div
          style="
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            padding: 24px;
            border: 1px solid #eeeeee;
            border-radius: 12px;
          "
        >
          <h2
            style="
              color: #b0936b;
              border-bottom: 2px solid #b0936b;
              padding-bottom: 12px;
            "
          >
            Nouveau message de contact
          </h2>

          <table
            style="
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            "
          >
            <tr>
              <td
                style="
                  padding: 8px 0;
                  font-weight: bold;
                  color: #555;
                  width: 120px;
                "
              >
                Nom :
              </td>

              <td>
                ${safeName}
              </td>
            </tr>

            <tr>
              <td
                style="
                  padding: 8px 0;
                  font-weight: bold;
                  color: #555;
                "
              >
                E-mail :
              </td>

              <td>
                <a href="mailto:${safeEmail}">
                  ${safeEmail}
                </a>
              </td>
            </tr>

            <tr>
              <td
                style="
                  padding: 8px 0;
                  font-weight: bold;
                  color: #555;
                "
              >
                Objet :
              </td>

              <td style="font-weight: bold;">
                ${safeSubject}
              </td>
            </tr>
          </table>

          <div
            style="
              margin-top: 20px;
              padding: 15px;
              background: #f9f9f9;
              border-left: 4px solid #b0936b;
              border-radius: 4px;
            "
          >
            <p
              style="
                margin: 0 0 10px;
                font-weight: bold;
                color: #333;
              "
            >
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

      return createResponse(
        {
          success: false,
          error:
            "Le message n’a pas pu être envoyé.",
        },
        500,
      );
    }

    return createResponse(
      {
        success: true,
      },
      200,
    );
  } catch (error) {
    console.error(
      "Erreur API contact :",
      error,
    );

    return createResponse(
      {
        success: false,
        error:
          "Erreur lors de l’envoi du message.",
      },
      500,
    );
  }
}