import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  supabaseAdmin,
} from "@/lib/supabase-admin";

type ReviewPayload = {
  name?: string;
  rating?: number;
  message?: string;
};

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
  request: NextRequest,
) {
  try {
    let body: ReviewPayload;

    try {
      body =
        (await request.json()) as ReviewPayload;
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

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    const rating =
      Number(body.rating);

    // ================================
    // NOM
    // ================================

    if (name.length < 2) {
      return createResponse(
        {
          success: false,
          error:
            "Veuillez renseigner votre prénom.",
        },
        400,
      );
    }

    if (name.length > 80) {
      return createResponse(
        {
          success: false,
          error:
            "Le prénom renseigné est trop long.",
        },
        400,
      );
    }

    // ================================
    // NOTE
    // ================================

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return createResponse(
        {
          success: false,
          error:
            "La note sélectionnée est invalide.",
        },
        400,
      );
    }

    // ================================
    // MESSAGE
    // ================================

    if (message.length < 10) {
      return createResponse(
        {
          success: false,
          error:
            "Votre avis doit contenir au moins 10 caractères.",
        },
        400,
      );
    }

    if (message.length > 1500) {
      return createResponse(
        {
          success: false,
          error:
            "Votre avis est trop long.",
        },
        400,
      );
    }

    // ================================
    // ENREGISTREMENT
    // ================================

    const {
      error,
    } = await supabaseAdmin
      .from("reviews")
      .insert({
        name,
        rating,
        message,
        status: "pending",
      });

    if (error) {
      console.error(
        "Erreur création avis :",
        {
          message: error.message,
          code: error.code,
        },
      );

      return createResponse(
        {
          success: false,
          error:
            "Impossible d’enregistrer votre avis pour le moment.",
        },
        500,
      );
    }

    return createResponse(
      {
        success: true,
        message:
          "Votre avis a bien été envoyé et sera publié après validation.",
      },
      201,
    );
  } catch (error) {
    console.error(
      "Erreur API avis :",
      error,
    );

    return createResponse(
      {
        success: false,
        error:
          "Une erreur est survenue.",
      },
      500,
    );
  }
}