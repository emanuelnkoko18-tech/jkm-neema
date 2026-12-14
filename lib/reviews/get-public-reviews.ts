import { supabaseAdmin } from "@/lib/supabase-admin";

export type PublicReview = {
  id: string;
  name: string;
  rating: number;
  message: string;
  createdAt: string;
};

type DbReview = {
  id: string;
  name: string;
  rating: number;
  message: string;
  created_at: string;
};

export async function getPublicReviews(): Promise<
  PublicReview[]
> {
  const { data, error } =
    await supabaseAdmin
      .from("reviews")
      .select(`
        id,
        name,
        rating,
        message,
        created_at
      `)
      .eq("status", "approved")
      .order("created_at", {
        ascending: false,
      })
      .limit(12);

  if (error) {
    console.error(
  "Erreur chargement avis publics :",
  {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  },
);

    return [];
  }

  return ((data ?? []) as DbReview[]).map(
    (review) => ({
      id: review.id,
      name: review.name,
      rating: review.rating,
      message: review.message,
      createdAt: review.created_at,
    }),
  );
}