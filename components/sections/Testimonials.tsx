"use client";

import {
  FormEvent,
  useState,
} from "react";

import {
  Quote,
  Star,
} from "lucide-react";

import type {
  PublicReview,
} from "@/lib/reviews/get-public-reviews";

type SubmitStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

interface TestimonialsProps {
  reviews: PublicReview[];
}

function ReviewStars({
  rating,
}: {
  rating: number;
}) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} étoiles sur 5`}
    >
      {Array.from({
        length: 5,
      }).map((_, index) => (
        <Star
          key={index}
          size={16}
          fill={
            index < rating
              ? "currentColor"
              : "none"
          }
          className={
            index < rating
              ? "text-[#c5a880]"
              : "text-zinc-700"
          }
        />
      ))}
    </div>
  );
}

function formatReviewDate(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      month: "long",
      year: "numeric",
    },
  ).format(new Date(value));
}

export default function Testimonials({
  reviews,
}: TestimonialsProps) {
  const [name, setName] =
    useState("");

  const [rating, setRating] =
    useState(5);

  const [message, setMessage] =
    useState("");

  const [
    submitStatus,
    setSubmitStatus,
  ] =
    useState<SubmitStatus>(
      "idle",
    );

  const [
    feedbackMessage,
    setFeedbackMessage,
  ] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSubmitStatus("loading");
    setFeedbackMessage("");

    try {
      const response =
        await fetch(
          "/api/reviews",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              name,
              rating,
              message,
            }),
          },
        );

      const result =
        (await response.json()) as {
          success?: boolean;
          error?: string;
        };

      if (!response.ok) {
        throw new Error(
          result.error ||
            "Impossible d’envoyer votre avis.",
        );
      }

      setSubmitStatus(
        "success",
      );

      setFeedbackMessage(
        "Merci ! Votre avis a bien été envoyé. Il apparaîtra sur le site après validation par le salon.",
      );

      setName("");
      setRating(5);
      setMessage("");
    } catch (error) {
      setSubmitStatus(
        "error",
      );

      setFeedbackMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue.",
      );
    }
  }

  const isSubmitting =
    submitStatus ===
    "loading";

  return (
    <section
      id="avis"
      className="border-t border-white/10 bg-[#12100e] px-6 py-24 text-white md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* =========================
            TITRE
        ========================== */}

        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#c5a880]">
            Elles nous font confiance
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl">
            Vos expériences
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400 md:text-base">
            Découvrez les retours de
            clientes ayant confié leur
            coiffure à JKM NEEMA.
          </p>
        </div>

        {/* =========================
            AVIS APPROUVÉS
        ========================== */}

        {reviews.length > 0 ? (
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map(
              (review) => (
                <article
                  key={review.id}
                  className="relative flex min-h-[260px] flex-col border border-white/10 bg-white/[0.035] p-6 transition duration-300 hover:border-[#c5a880]/40 sm:p-7"
                >
                  <Quote
                    size={28}
                    className="text-[#c5a880]/60"
                  />

                  <div className="mt-5">
                    <ReviewStars
                      rating={
                        review.rating
                      }
                    />
                  </div>

                  <blockquote className="mt-5 flex-1 text-sm leading-7 text-zinc-300">
                    “{review.message}”
                  </blockquote>

                  <div className="mt-7 border-t border-white/10 pt-5">
                    <p className="font-serif text-lg text-white">
                      {review.name}
                    </p>

                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                      {formatReviewDate(
                        review.createdAt,
                      )}
                    </p>
                  </div>
                </article>
              ),
            )}
          </div>
        ) : (
          <div className="mx-auto mt-14 max-w-2xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center">
            <p className="text-sm leading-7 text-zinc-400">
              Les premiers avis clientes
              seront bientôt publiés ici.
            </p>
          </div>
        )}

        {/* =========================
            FORMULAIRE
        ========================== */}

        <div className="mt-20 grid gap-14 border-t border-white/10 pt-16 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.3em] text-[#c5a880]">
              Votre expérience
            </span>

            <h3 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              Partagez votre avis
            </h3>

            <div className="mt-6 h-px w-20 bg-[#c5a880]" />

            <p className="mt-6 max-w-md leading-8 text-zinc-300">
              Votre retour nous aide à
              améliorer nos prestations
              et permet aux futures
              clientes de découvrir
              votre expérience chez JKM
              NEEMA.
            </p>

            <p className="mt-5 text-sm leading-7 text-zinc-400">
              Chaque avis est vérifié
              par le salon avant
              publication.
            </p>
          </div>

          <form
            onSubmit={
              handleSubmit
            }
            className="space-y-6 border border-white/10 bg-white/[0.03] p-6 sm:p-8"
          >
            <div>
              <label
                htmlFor="review-name"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-zinc-300"
              >
                Votre prénom
              </label>

              <input
                id="review-name"
                type="text"
                value={name}
                onChange={(
                  event,
                ) =>
                  setName(
                    event.target
                      .value,
                  )
                }
                required
                minLength={2}
                maxLength={80}
                placeholder="Exemple : Sarah"
                disabled={
                  isSubmitting
                }
                className="w-full border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880] disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="review-rating"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-zinc-300"
              >
                Votre note
              </label>

              <select
                id="review-rating"
                value={rating}
                onChange={(
                  event,
                ) =>
                  setRating(
                    Number(
                      event.target
                        .value,
                    ),
                  )
                }
                disabled={
                  isSubmitting
                }
                className="w-full border border-white/10 bg-black px-4 py-4 text-white outline-none transition focus:border-[#c5a880] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value={5}>
                  5 étoiles —
                  Excellent
                </option>

                <option value={4}>
                  4 étoiles —
                  Très bien
                </option>

                <option value={3}>
                  3 étoiles — Bien
                </option>

                <option value={2}>
                  2 étoiles —
                  Moyen
                </option>

                <option value={1}>
                  1 étoile —
                  Décevant
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="review-message"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-zinc-300"
              >
                Votre avis
              </label>

              <textarea
                id="review-message"
                value={message}
                onChange={(
                  event,
                ) =>
                  setMessage(
                    event.target
                      .value,
                  )
                }
                required
                minLength={10}
                maxLength={1500}
                rows={6}
                placeholder="Parlez-nous de votre expérience..."
                disabled={
                  isSubmitting
                }
                className="w-full resize-none border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880] disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {feedbackMessage && (
              <div
                className={`border px-4 py-4 text-sm leading-6 ${
                  submitStatus ===
                  "success"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-red-500/30 bg-red-500/10 text-red-200"
                }`}
                role="status"
              >
                {feedbackMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={
                isSubmitting
              }
              className="w-full bg-[#c5a880] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-black transition hover:bg-[#d5ba96] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Envoi en cours..."
                : "Envoyer mon avis"}
            </button>

            <p className="text-center text-xs leading-6 text-zinc-500">
              Votre avis ne sera jamais
              publié automatiquement.
              Il devra être validé par
              le salon.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}