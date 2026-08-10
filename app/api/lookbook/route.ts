import {
  NextResponse,
} from "next/server";

import {
  supabaseAdmin,
} from "@/lib/supabase-admin";

export const dynamic =
  "force-dynamic";

export const revalidate = 0;

export async function GET() {
  try {
    const {
      data,
      error,
    } = await supabaseAdmin
      .from("lookbook_images")
      .select(`
        id,
        title,
        alt_text,
        image_url,
        object_position,
        position
      `)
      .eq(
        "is_active",
        true,
      )
      .order(
        "position",
        {
          ascending: true,
        },
      )
      .order(
        "created_at",
        {
          ascending: true,
        },
      )
      .limit(100);

    if (error) {
      console.error(
        "Erreur API Lookbook :",
        {
          message:
            error.message,
          code:
            error.code,
        },
      );

      return NextResponse.json(
        {
          success: false,
          images: [],
        },
        {
          status: 500,
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        images:
          data ?? [],
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error(
      "Erreur inattendue API Lookbook :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        images: [],
      },
      {
        status: 500,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  }
}