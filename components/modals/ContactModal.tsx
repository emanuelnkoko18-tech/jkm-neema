'use client';

import { FormEvent, useState } from 'react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ContactStatus = 'idle' | 'loading' | 'success' | 'error';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const initialContactData: ContactFormData = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactModal({
  isOpen,
  onClose,
}: ContactModalProps) {
  const [contactData, setContactData] =
    useState<ContactFormData>(initialContactData);

  const [contactStatus, setContactStatus] =
    useState<ContactStatus>('idle');

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setContactStatus('idle');
    onClose();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setContactStatus('loading');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (!response.ok) {
        setContactStatus('error');
        return;
      }

      setContactStatus('success');
      setContactData(initialContactData);

      setTimeout(() => {
        setContactStatus('idle');
        onClose();
      }, 4000);
    } catch {
      setContactStatus('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/95 p-4 backdrop-blur-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-sm border border-zinc-800 bg-[#111] p-6 shadow-2xl md:p-10">
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 text-2xl text-zinc-400 transition hover:text-white"
          aria-label="Fermer la fenêtre de contact"
        >
          ✕
        </button>

        <div className="mb-8 text-center">
          <h3
            id="contact-modal-title"
            className="font-serif text-3xl text-white"
          >
            Écrire un message
          </h3>

          <p className="mt-3 text-sm text-zinc-400">
            Une question, une demande de partenariat ou un besoin
            spécifique ? Laissez-moi votre message.
          </p>
        </div>

        {contactStatus === 'success' ? (
          <div className="space-y-4 py-10 text-center">
            <div className="text-5xl">✉️</div>

            <h4 className="text-xl font-bold text-[#c5a880]">
              Message envoyé !
            </h4>

            <p className="text-sm text-zinc-400">
              Merci pour votre message, Neema vous répondra dans
              les plus brefs délais.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 text-sm text-zinc-200"
          >
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1 block text-xs uppercase tracking-wider text-zinc-500"
              >
                Votre nom
              </label>

              <input
                id="contact-name"
                type="text"
                required
                value={contactData.name}
                onChange={(event) =>
                  setContactData((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className="w-full border border-zinc-800 bg-[#1A1A1A] p-4 text-white outline-none transition focus:border-[#c5a880]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1 block text-xs uppercase tracking-wider text-zinc-500"
              >
                Votre e-mail
              </label>

              <input
                id="contact-email"
                type="email"
                required
                value={contactData.email}
                onChange={(event) =>
                  setContactData((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                className="w-full border border-zinc-800 bg-[#1A1A1A] p-4 text-white outline-none transition focus:border-[#c5a880]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1 block text-xs uppercase tracking-wider text-zinc-500"
              >
                Objet du message
              </label>

              <input
                id="contact-subject"
                type="text"
                required
                placeholder="Ex : question sur une prestation..."
                value={contactData.subject}
                onChange={(event) =>
                  setContactData((current) => ({
                    ...current,
                    subject: event.target.value,
                  }))
                }
                className="w-full border border-zinc-800 bg-[#1A1A1A] p-4 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1 block text-xs uppercase tracking-wider text-zinc-500"
              >
                Votre message
              </label>

              <textarea
                id="contact-message"
                rows={4}
                required
                placeholder="Écrivez votre texte ici..."
                value={contactData.message}
                onChange={(event) =>
                  setContactData((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
                className="w-full resize-none border border-zinc-800 bg-[#1A1A1A] p-4 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-[#c5a880]"
              />
            </div>

            {contactStatus === 'error' && (
              <p
                className="text-center text-sm text-red-400"
                role="alert"
              >
                Une erreur est survenue. Veuillez réessayer.
              </p>
            )}

            <button
              type="submit"
              disabled={contactStatus === 'loading'}
              className="w-full rounded-sm bg-[#c5a880] py-4 text-xs font-bold uppercase tracking-widest text-black transition hover:bg-[#b0936b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {contactStatus === 'loading'
                ? 'Envoi en cours...'
                : 'Envoyer mon message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}