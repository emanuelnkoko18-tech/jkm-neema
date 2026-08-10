import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SALON_TIME_ZONE = "Europe/Paris";

interface BookingRequestBody {
  slotId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerInstagram?: string;
  service?: string;
  optionName?: string;
  supplements?: string[];
  estimatedPrice?: number | null;
  customerMessage?: string;
}

interface AvailabilityDayRelation {
  availability_date: string;
  is_available: boolean;
}

interface AppointmentSlotRow {
  id: string;
  start_time: string;
  status: string;
  availability_days:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null;
}

interface CreatedBooking {
  id?: string;
  appointment_slot_id?: string;
  status?: string;
  created_at?: string;
}

function getAvailabilityDay(
  relation:
    | AvailabilityDayRelation
    | AvailabilityDayRelation[]
    | null,
) {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeSupplements(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is string =>
        typeof item === "string",
    )
    .map((item) => item.trim())
    .filter(Boolean);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value: string) {
  const normalized = value.replace(/[^\d+]/g, "");

  return normalized.length >= 8 && normalized.length <= 16;
}

function normalizeInstagram(value: string) {
  let normalized = value.trim();

  if (!normalized) {
    return "";
  }

  /*
   * Accepte également une URL Instagram complète :
   *
   * https://instagram.com/mariedupont
   * https://www.instagram.com/mariedupont/
   */
  normalized = normalized.replace(
    /^https?:\/\/(www\.)?instagram\.com\//i,
    "",
  );

  /*
   * Supprime :
   * - @ éventuel
   * - slash final
   * - query string
   * - fragment
   */
  normalized = normalized
    .split(/[/?#]/)[0]
    .replace(/^@/, "")
    .trim();

  if (!normalized) {
    return "";
  }

  return `@${normalized}`;
}

function isValidInstagram(value: string) {
  if (!value) {
    return false;
  }

  const username = value.replace(/^@/, "");

  return /^[A-Za-z0-9._]{1,30}$/.test(
    username,
  );
}

function formatPrice(price?: number | null) {
  if (typeof price !== "number") {
    return "À confirmer";
  }

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

function getTimeZoneOffsetMilliseconds(
  date: Date,
  timeZone: string,
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  const utcEquivalent = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return utcEquivalent - date.getTime();
}

function parisDateTimeToDate(
  availabilityDate: string,
  startTime: string,
) {
  const [year, month, day] = availabilityDate
    .split("-")
    .map(Number);

  const normalizedTime = startTime
    .split("+")[0]
    .split("Z")[0];

  const [hour = 0, minute = 0, second = 0] =
    normalizedTime
      .split(":")
      .map((value) => Number.parseInt(value, 10));

  if (
    !year ||
    !month ||
    !day ||
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    Number.isNaN(second)
  ) {
    throw new Error("INVALID_APPOINTMENT_DATE");
  }

  const guessedUtcDate = new Date(
    Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second,
    ),
  );

  const firstOffset = getTimeZoneOffsetMilliseconds(
    guessedUtcDate,
    SALON_TIME_ZONE,
  );

  let utcTimestamp =
    guessedUtcDate.getTime() - firstOffset;

  const correctedDate = new Date(utcTimestamp);

  const correctedOffset =
    getTimeZoneOffsetMilliseconds(
      correctedDate,
      SALON_TIME_ZONE,
    );

  if (correctedOffset !== firstOffset) {
    utcTimestamp =
      guessedUtcDate.getTime() - correctedOffset;
  }

  return new Date(utcTimestamp);
}

function formatAppointmentDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: SALON_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatAppointmentTime(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: SALON_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function createNoStoreResponse(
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

export async function POST(request: NextRequest) {
  try {
    let body: BookingRequestBody;

    try {
      body =
        (await request.json()) as BookingRequestBody;
    } catch {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "Les données envoyées sont invalides.",
        },
        400,
      );
    }

    const {
      slotId,
      customerName,
      customerEmail,
      customerPhone,
      customerInstagram = "",
      service,
      optionName = "",
      estimatedPrice = null,
      customerMessage = "",
    } = body;

    const supplements = normalizeSupplements(
      body.supplements,
    );

   if (
  !slotId?.trim() ||
  !customerName?.trim() ||
  !customerEmail?.trim() ||
  !customerPhone?.trim() ||
  !customerInstagram?.trim() ||
  !service?.trim()
) {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "Veuillez remplir tous les champs obligatoires.",
        },
        400,
      );
    }

    const normalizedSlotId = slotId.trim();
    const normalizedName = customerName.trim();

    const normalizedEmail = customerEmail
      .trim()
      .toLowerCase();

    const normalizedPhone = customerPhone.trim();

    const normalizedInstagram =
      normalizeInstagram(customerInstagram);

    const normalizedService = service.trim();
    const normalizedOption = optionName.trim();
    const normalizedMessage = customerMessage.trim();

    // ================================
// LIMITES DE SÉCURITÉ
// ================================

if (normalizedName.length > 100) {
  return createNoStoreResponse(
    {
      success: false,
      message: "Le nom renseigné est trop long.",
    },
    400,
  );
}

if (normalizedEmail.length > 254) {
  return createNoStoreResponse(
    {
      success: false,
      message: "L’adresse e-mail est trop longue.",
    },
    400,
  );
}

if (normalizedPhone.length > 30) {
  return createNoStoreResponse(
    {
      success: false,
      message: "Le numéro de téléphone est trop long.",
    },
    400,
  );
}

if (normalizedService.length > 150) {
  return createNoStoreResponse(
    {
      success: false,
      message: "La prestation sélectionnée est invalide.",
    },
    400,
  );
}

if (normalizedOption.length > 150) {
  return createNoStoreResponse(
    {
      success: false,
      message: "L’option sélectionnée est invalide.",
    },
    400,
  );
}

if (normalizedMessage.length > 2000) {
  return createNoStoreResponse(
    {
      success: false,
      message: "Votre message est trop long.",
    },
    400,
  );
}

if (supplements.length > 20) {
  return createNoStoreResponse(
    {
      success: false,
      message: "Trop de suppléments ont été sélectionnés.",
    },
    400,
  );
}

if (
  supplements.some(
    (supplement) => supplement.length > 150,
  )
) {
  return createNoStoreResponse(
    {
      success: false,
      message: "Un supplément sélectionné est invalide.",
    },
    400,
  );
}

    if (!isValidEmail(normalizedEmail)) {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "L’adresse e-mail n’est pas valide.",
        },
        400,
      );
    }

    if (!isValidPhone(normalizedPhone)) {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "Le numéro de téléphone n’est pas valide.",
        },
        400,
      );
    }

    if (!isValidInstagram(normalizedInstagram)) {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "Le nom d’utilisateur Instagram n’est pas valide.",
        },
        400,
      );
    }

    if (
      estimatedPrice !== null &&
      (
        typeof estimatedPrice !== "number" ||
        !Number.isFinite(estimatedPrice) ||
        estimatedPrice < 0
      )
    ) {
      return createNoStoreResponse(
        {
          success: false,
          message:
            "Le prix estimé transmis est invalide.",
        },
        400,
      );
    }

    /*
     * Cette première lecture sert à afficher la date dans les
     * e-mails. La protection réelle contre les doubles
     * réservations est effectuée dans la fonction SQL.
     */
    const {
      data: slotData,
      error: slotError,
    } = await supabaseAdmin
      .from("appointment_slots")
      .select(`
        id,
        start_time,
        status,
        availability_days!inner (
          availability_date,
          is_available
        )
      `)
      .eq("id", normalizedSlotId)
      .maybeSingle();

    if (slotError) {
      console.error(
        "Erreur récupération du créneau :",
        {
          message: slotError.message,
          code: slotError.code,
          details: slotError.details,
          hint: slotError.hint,
        },
      );

      return createNoStoreResponse(
        {
          success: false,
          message:
            "Impossible de vérifier ce créneau.",
        },
        500,
      );
    }

    if (!slotData) {
      return createNoStoreResponse(
        {
          success: false,
          code: "SLOT_NOT_FOUND",
          message:
            "Ce créneau n’existe plus.",
        },
        404,
      );
    }

    const slot =
      slotData as unknown as AppointmentSlotRow;

    const availabilityDay = getAvailabilityDay(
      slot.availability_days,
    );

    if (
      !availabilityDay ||
      !availabilityDay.is_available ||
      slot.status !== "available"
    ) {
      return createNoStoreResponse(
        {
          success: false,
          code: "SLOT_UNAVAILABLE",
          message:
            "Ce créneau n’est plus disponible.",
        },
        409,
      );
    }

    let appointmentDate: Date;

    try {
      appointmentDate = parisDateTimeToDate(
        availabilityDay.availability_date,
        slot.start_time,
      );
    } catch (conversionError) {
      console.error(
        "Date du rendez-vous invalide :",
        conversionError,
      );

      return createNoStoreResponse(
        {
          success: false,
          message:
            "La date associée à ce créneau est invalide.",
        },
        500,
      );
    }

    if (
      Number.isNaN(appointmentDate.getTime()) ||
      appointmentDate.getTime() <= Date.now()
    ) {
      return createNoStoreResponse(
        {
          success: false,
          code: "SLOT_UNAVAILABLE",
          message:
            "Ce créneau n’est plus disponible.",
        },
        409,
      );
    }

    /*
     * IMPORTANT :
     *
     * On ne transmet pas Instagram à ce RPC pour l'instant,
     * afin de ne pas casser la fonction SQL existante.
     */
    const {
      data: bookingData,
      error: bookingError,
    } = await supabaseAdmin.rpc(
      "create_appointment_booking",
      {
        requested_slot_id: normalizedSlotId,
        requested_customer_name: normalizedName,
        requested_customer_email: normalizedEmail,
        requested_customer_phone: normalizedPhone,
        requested_service: normalizedService,
        requested_option_name: normalizedOption,
        requested_supplements: supplements,
        requested_estimated_price:
          estimatedPrice ?? null,
        requested_customer_message:
          normalizedMessage,
      },
    );

    if (bookingError) {
      console.error(
        "Erreur create_appointment_booking :",
        {
          message: bookingError.message,
          code: bookingError.code,
          details: bookingError.details,
          hint: bookingError.hint,
        },
      );

      const errorMessage =
        bookingError.message.toUpperCase();

      if (
        errorMessage.includes("SLOT_UNAVAILABLE") ||
        errorMessage.includes(
          "SLOT_ALREADY_BOOKED",
        ) ||
        bookingError.code === "23505"
      ) {
        return createNoStoreResponse(
          {
            success: false,
            code: "SLOT_UNAVAILABLE",
            message:
              "Ce créneau vient d’être réservé. Veuillez en choisir un autre.",
          },
          409,
        );
      }

      if (
        errorMessage.includes("SLOT_NOT_FOUND")
      ) {
        return createNoStoreResponse(
          {
            success: false,
            code: "SLOT_NOT_FOUND",
            message:
              "Ce créneau n’existe plus.",
          },
          404,
        );
      }

      return createNoStoreResponse(
        {
          success: false,
          message:
            "Impossible d’enregistrer la réservation.",
        },
        500,
      );
    }

    const booking = (
      Array.isArray(bookingData)
        ? bookingData[0]
        : bookingData
    ) as CreatedBooking | null;

    if (!booking?.id) {
      console.error(
        "Réservation créée sans référence :",
        bookingData,
      );

      return createNoStoreResponse(
        {
          success: false,
          message:
            "La réservation a été créée, mais sa référence est introuvable.",
        },
        500,
      );
    }

    /*
     * Enregistrement Instagram.
     *
     * La réservation principale est déjà créée.
     * Si l'enregistrement Instagram échoue, cela
     * ne doit pas annuler la réservation.
     */
    if (normalizedInstagram) {
      const {
        data: bookingCustomer,
        error: instagramBookingError,
      } = await supabaseAdmin
        .from("bookings")
        .update({
          customer_instagram: normalizedInstagram,
        })
        .eq("id", booking.id)
        .select("customer_id")
        .maybeSingle();

      if (instagramBookingError) {
        console.error(
          "Erreur enregistrement Instagram réservation :",
          {
            message: instagramBookingError.message,
            code: instagramBookingError.code,
            details: instagramBookingError.details,
            hint: instagramBookingError.hint,
          },
        );
      } else if (bookingCustomer?.customer_id) {
        const {
          error: instagramCustomerError,
        } = await supabaseAdmin
          .from("customers")
          .update({
            instagram: normalizedInstagram,
          })
          .eq(
            "id",
            bookingCustomer.customer_id,
          );

        if (instagramCustomerError) {
          console.error(
            "Erreur synchronisation Instagram cliente :",
            {
              message:
                instagramCustomerError.message,
              code: instagramCustomerError.code,
              details:
                instagramCustomerError.details,
              hint: instagramCustomerError.hint,
            },
          );
        }
      }
    }

    const appointmentDateText =
      formatAppointmentDate(appointmentDate);

    const appointmentTimeText =
      formatAppointmentTime(appointmentDate);

    const estimatedPriceText =
      formatPrice(estimatedPrice);

    const safeName = escapeHtml(normalizedName);
    const safeEmail = escapeHtml(normalizedEmail);
    const safePhone = escapeHtml(normalizedPhone);

    const safeInstagram = escapeHtml(
      normalizedInstagram,
    );

    const safeService = escapeHtml(
      normalizedService,
    );

    const safeOption = escapeHtml(
      normalizedOption,
    );

    const safeMessage = escapeHtml(
      normalizedMessage,
    );

    const safeSupplements =
      supplements.map(escapeHtml);

    /*
     * Une erreur d'e-mail ne doit pas annuler la réservation.
     * La réservation est déjà enregistrée en base.
     */

    const apiKey = process.env.RESEND_API_KEY;

    const fromEmail =
      process.env.RESEND_FROM_EMAIL;

    const bookingTo = process.env.BOOKING_TO;

    if (!apiKey || !fromEmail || !bookingTo) {
      console.warn(
        "E-mails non envoyés : vérifiez RESEND_API_KEY, RESEND_FROM_EMAIL et BOOKING_TO.",
      );
    } else {
      const resend = new Resend(apiKey);

      const supplementsHtml =
        safeSupplements.length > 0
          ? `
            <p>
              <strong>Suppléments :</strong>
              ${safeSupplements.join(", ")}
            </p>
          `
          : "";

      const optionHtml = safeOption
        ? `
          <p>
            <strong>Option :</strong>
            ${safeOption}
          </p>
        `
        : "";

      const messageHtml = safeMessage
        ? `
          <p>
            <strong>Message :</strong><br />
            ${safeMessage}
          </p>
        `
        : "";

      const instagramUsername =
        normalizedInstagram.replace(/^@/, "");

      const instagramHtml = safeInstagram
        ? `
          <p>
            <strong>Instagram :</strong>
            <a
              href="https://www.instagram.com/${encodeURIComponent(
                instagramUsername,
              )}/"
              target="_blank"
              rel="noreferrer"
            >
              ${safeInstagram}
            </a>
          </p>
        `
        : "";

      try {
        const {
          data: clientEmailData,
          error: clientEmailError,
        } = await resend.emails.send({
          from: fromEmail,
          to: [normalizedEmail],
          subject:
            "Confirmation de votre réservation — JKM NEEMA",
          html: `
            <div style="margin:0;background:#0b0b0b;padding:32px 16px;font-family:Arial,sans-serif;color:#f7f1e8">
              <div style="max-width:620px;margin:0 auto;border:1px solid #b99769;background:#111;padding:34px">
                <p style="margin:0 0 10px;color:#cdae82;font-size:12px;letter-spacing:3px;text-transform:uppercase">
                  JKM NEEMA
                </p>

                <h1 style="margin:0 0 24px;font-size:28px;font-weight:500">
                  Votre demande de réservation a bien été reçue
                </h1>

                <p>Bonjour ${safeName},</p>

                <p>
                  Merci pour votre confiance. Votre demande de rendez-vous a bien été enregistrée.
                </p>

                <div style="margin:26px 0;padding:22px;border:1px solid #403528;background:#171410">
                  <p>
                    <strong>Date :</strong>
                    ${appointmentDateText}
                  </p>

                  <p>
                    <strong>Heure :</strong>
                    ${appointmentTimeText}
                  </p>

                  <p>
                    <strong>Prestation :</strong>
                    ${safeService}
                  </p>

                  ${optionHtml}
                  ${supplementsHtml}

                  <p>
                    <strong>Prix estimé :</strong>
                    ${estimatedPriceText}
                  </p>

                  <p>
                    <strong>Référence :</strong>
                    ${booking.id}
                  </p>
                </div>

                <p>
                  Vous recevrez un nouvel e-mail lorsque votre rendez-vous sera confirmé.
                </p>

                <p style="margin-top:28px;color:#cdae82">
                  À très bientôt,<br />
                  JKM NEEMA
                </p>
              </div>
            </div>
          `,
        });

        if (clientEmailError) {
          console.error(
            "Erreur e-mail cliente :",
            clientEmailError,
          );
        } else {
          console.log(
            "E-mail cliente envoyé :",
            {
              id: clientEmailData?.id,
              to: normalizedEmail,
            },
          );
        }
      } catch (clientEmailException) {
        console.error(
          "Exception e-mail cliente :",
          clientEmailException,
        );
      }

      try {
        const {
          data: adminEmailData,
          error: adminEmailError,
        } = await resend.emails.send({
          from: fromEmail,
          to: [bookingTo],
          replyTo: normalizedEmail,
          subject: `Nouvelle réservation — ${normalizedName}`,
          html: `
            <div style="margin:0;background:#f4f0e9;padding:32px 16px;font-family:Arial,sans-serif;color:#1b1b1b">
              <div style="max-width:650px;margin:0 auto;background:#fff;padding:34px;border-top:5px solid #b99769">
                <p style="margin:0 0 10px;color:#9a7546;font-size:12px;letter-spacing:3px;text-transform:uppercase">
                  JKM NEEMA — Nouvelle réservation
                </p>

                <h1 style="margin:0 0 24px;font-size:28px">
                  ${safeName}
                </h1>

                <div style="padding:20px;background:#f8f5f0">
                  <p>
                    <strong>Date :</strong>
                    ${appointmentDateText}
                  </p>

                  <p>
                    <strong>Heure :</strong>
                    ${appointmentTimeText}
                  </p>

                  <p>
                    <strong>Prestation :</strong>
                    ${safeService}
                  </p>

                  ${optionHtml}
                  ${supplementsHtml}

                  <p>
                    <strong>Prix estimé :</strong>
                    ${estimatedPriceText}
                  </p>
                </div>

                <h2 style="margin-top:28px;font-size:18px">
                  Coordonnées
                </h2>

                <p>
                  <strong>Téléphone :</strong>
                  <a href="tel:${safePhone}">
                    ${safePhone}
                  </a>
                </p>

                <p>
                  <strong>E-mail :</strong>
                  <a href="mailto:${safeEmail}">
                    ${safeEmail}
                  </a>
                </p>

                ${instagramHtml}

                ${messageHtml}

                <p style="margin-top:26px;color:#666">
                  Référence : ${booking.id}
                </p>
              </div>
            </div>
          `,
        });

        if (adminEmailError) {
          console.error(
            "Erreur e-mail administratrice :",
            adminEmailError,
          );
        } else {
          console.log(
            "E-mail administratrice envoyé :",
            {
              id: adminEmailData?.id,
              to: bookingTo,
            },
          );
        }
      } catch (adminEmailException) {
        console.error(
          "Exception e-mail administratrice :",
          adminEmailException,
        );
      }
    }

    return createNoStoreResponse(
      {
        success: true,
        message:
          "Votre demande de réservation a bien été enregistrée.",
        booking: {
          id: booking.id,
          slotId:
            booking.appointment_slot_id ??
            normalizedSlotId,
          status: booking.status ?? "pending",
          createdAt: booking.created_at,
        },
      },
      201,
    );
  } catch (error) {
    console.error(
      "Erreur inattendue dans /api/booking :",
      error,
    );

    return createNoStoreResponse(
      {
        success: false,
        message:
          "Une erreur interne est survenue.",
      },
      500,
    );
  }
}