"use server";

import { revalidatePath } from "next/cache";

import { supabaseAdmin } from "@/lib/supabase-admin";

export async function updateReviewStatus(
  reviewId: string,
  status: "approved" | "rejected",
) {
  const { error } = await supabaseAdmin
    .from("reviews")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", reviewId);

  if (error) {
    console.error(
      "Erreur mise à jour avis :",
      error,
    );

    throw new Error(
      "Impossible de mettre à jour cet avis.",
    );
  }

  revalidatePath("/admin/avis");
  revalidatePath("/");
}