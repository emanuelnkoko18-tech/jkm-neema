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

export async function POST(
  request: NextRequest,
) {
  try {
    const body =
      (await request.json()) as ReviewPayload;

    const name =
      body.name?.trim() ?? "";

    const message =
      body.message?.trim() ?? "";

    const rating =
      Number(body.rating);

    if (name.length < 2) {
      return NextResponse.json(
        {
          error:
            "Veuillez renseigner votre prénom.",
        },
        {
          status: 400,
        },
      );
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        {
          error:
            "La note sélectionnée est invalide.",
        },
        {
          status: 400,
        },
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        {
          error:
            "Votre avis doit contenir au moins 10 caractères.",
        },
        {
          status: 400,
        },
      );
    }

    if (message.length > 1500) {
      return NextResponse.json(
        {
          error:
            "Votre avis est trop long.",
        },
        {
          status: 400,
        },
      );
    }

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
        error,
      );

      return NextResponse.json(
        {
          error:
            "Impossible d’enregistrer votre avis pour le moment.",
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
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Erreur API avis :",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Une erreur est survenue.",
      },
      {
        status: 500,
      },
    );
  }
}