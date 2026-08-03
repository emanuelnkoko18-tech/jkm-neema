import {
  Check,
  Clock3,
  Star,
  X,
} from "lucide-react";

import { supabaseAdmin } from "@/lib/supabase-admin";

import {
  updateReviewStatus,
} from "./actions";

export const dynamic =
  "force-dynamic";

type ReviewRow = {
  id: string;
  name: string;
  rating: number;
  message: string;
  status:
    | "pending"
    | "approved"
    | "rejected";
  created_at: string;
};

function formatDate(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(
    new Date(value),
  );
}

function StatusBadge({
  status,
}: {
  status: ReviewRow["status"];
}) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
        <Check size={14} />
        Approuvé
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300">
        <X size={14} />
        Refusé
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
      <Clock3 size={14} />
      En attente
    </span>
  );
}

export default async function ReviewsPage() {
  const {
    data,
    error,
  } = await supabaseAdmin
    .from("reviews")
    .select(`
      id,
      name,
      rating,
      message,
      status,
      created_at
    `)
    .order(
      "created_at",
      {
        ascending: false,
      },
    );

  if (error) {
    console.error(
      "Erreur chargement avis :",
      error,
    );

    throw new Error(
      "Impossible de charger les avis.",
    );
  }

  const reviews =
    (data ?? []) as ReviewRow[];

  const pendingCount =
    reviews.filter(
      (review) =>
        review.status ===
        "pending",
    ).length;

  const approvedCount =
    reviews.filter(
      (review) =>
        review.status ===
        "approved",
    ).length;

  const rejectedCount =
    reviews.filter(
      (review) =>
        review.status ===
        "rejected",
    ).length;

  return (
    <main className="min-h-screen bg-[#0d0d0d] px-5 py-8 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#c5a880]">
              Réputation
            </p>

            <h1 className="mt-3 font-serif text-4xl">
              Avis clientes
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
              Validez les avis avant
              leur publication sur le
              site.
            </p>
          </div>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <div className="border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
              En attente
            </p>

            <p className="mt-2 font-serif text-3xl text-amber-300">
              {pendingCount}
            </p>
          </div>

          <div className="border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
              Approuvés
            </p>

            <p className="mt-2 font-serif text-3xl text-emerald-300">
              {approvedCount}
            </p>
          </div>

          <div className="border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
              Refusés
            </p>

            <p className="mt-2 font-serif text-3xl text-red-300">
              {rejectedCount}
            </p>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">
              Aucun avis pour le
              moment.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map(
              (review) => (
                <article
                  key={
                    review.id
                  }
                  className="border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-serif text-2xl">
                          {
                            review.name
                          }
                        </h2>

                        <StatusBadge
                          status={
                            review.status
                          }
                        />
                      </div>

                      <p className="mt-2 text-xs text-zinc-500">
                        {formatDate(
                          review.created_at,
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 text-[#c5a880]">
                      {Array.from(
                        {
                          length: 5,
                        },
                      ).map(
                        (
                          _,
                          index,
                        ) => (
                          <Star
                            key={
                              index
                            }
                            size={
                              17
                            }
                            fill={
                              index <
                              review.rating
                                ? "currentColor"
                                : "none"
                            }
                            className={
                              index <
                              review.rating
                                ? ""
                                : "text-zinc-700"
                            }
                          />
                        ),
                      )}
                    </div>
                  </div>

                  <p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                    {
                      review.message
                    }
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {review.status !==
                      "approved" && (
                      <form
                        action={async () => {
                          "use server";

                          await updateReviewStatus(
                            review.id,
                            "approved",
                          );
                        }}
                      >
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 bg-emerald-600 px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-emerald-500"
                        >
                          <Check
                            size={
                              16
                            }
                          />
                          Approuver
                        </button>
                      </form>
                    )}

                    {review.status !==
                      "rejected" && (
                      <form
                        action={async () => {
                          "use server";

                          await updateReviewStatus(
                            review.id,
                            "rejected",
                          );
                        }}
                      >
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] text-red-200 transition hover:bg-red-500/20"
                        >
                          <X
                            size={
                              16
                            }
                          />
                          Refuser
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </div>
    </main>
  );
}