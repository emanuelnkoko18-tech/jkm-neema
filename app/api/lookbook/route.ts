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
    .eq("is_active", true)
    .order("position", {
      ascending: true,
    })
    .order("created_at", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Erreur API Lookbook :",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        images: [],
      },
      {
        status: 500,
      },
    );
  }

  return NextResponse.json(
    {
      success: true,
      images: data ?? [],
    },
    {
      headers: {
        "Cache-Control":
          "no-store, max-age=0",
      },
    },
  );
}