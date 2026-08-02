'use client';

import { FormEvent, useState } from 'react';

export default function ReviewForm() {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const whatsappNumber = '+33641994727';

    const reviewMessage = `
Nouvel avis client JKM NEEMA

Nom : ${name}
Note : ${rating}/5

Avis :
${message}
    `.trim();

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      reviewMessage,
    )}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="border-t border-white/10 bg-[#12100e] px-6 py-24 text-white md:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div>
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-[#c5a880]">
            Votre expérience
          </span>

          <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
            Partagez votre avis
          </h2>

          <div className="mt-6 h-px w-20 bg-[#c5a880]" />

          <p className="mt-6 max-w-md leading-8 text-zinc-300">
            Votre retour nous aide à améliorer nos prestations et permet aux
            futures clientes de découvrir votre expérience chez JKM NEEMA.
          </p>

          <p className="mt-5 text-sm leading-7 text-zinc-400">
            Après validation, votre avis sera envoyé directement au salon sur
            WhatsApp.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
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
              onChange={(event) => setName(event.target.value)}
              required
              placeholder="Exemple : Sarah"
              className="w-full border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880]"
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
              onChange={(event) => setRating(Number(event.target.value))}
              className="w-full border border-white/10 bg-black px-4 py-4 text-white outline-none transition focus:border-[#c5a880]"
            >
              <option value={5}>5 étoiles — Excellent</option>
              <option value={4}>4 étoiles — Très bien</option>
              <option value={3}>3 étoiles — Bien</option>
              <option value={2}>2 étoiles — Moyen</option>
              <option value={1}>1 étoile — Décevant</option>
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
              onChange={(event) => setMessage(event.target.value)}
              required
              minLength={10}
              rows={6}
              placeholder="Parlez-nous de votre expérience..."
              className="w-full resize-none border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#c5a880] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-black transition hover:bg-[#d5ba96]"
          >
            Envoyer mon avis sur WhatsApp
          </button>

          <p className="text-center text-xs leading-6 text-zinc-500">
            Votre avis ne sera pas publié automatiquement. Il pourra être
            vérifié avant son ajout sur le site.
          </p>
        </form>
      </div>
    </section>
  );
}