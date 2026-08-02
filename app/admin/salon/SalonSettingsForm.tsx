"use client";

import {
  FormEvent,
  useState,
  useTransition,
} from "react";

import {
  saveSalonSettings,
  type SalonSettingsFormData,
  type SaveSalonSettingsResult,
} from "./actions";

interface SalonSettingsFormProps {
  initialValues: SalonSettingsFormData;
}

const emptyResult: SaveSalonSettingsResult = {
  success: false,
  message: "",
};

export default function SalonSettingsForm({
  initialValues,
}: SalonSettingsFormProps) {
  const [
    formData,
    setFormData,
  ] = useState<SalonSettingsFormData>(
    initialValues,
  );

  const [
    result,
    setResult,
  ] =
    useState<SaveSalonSettingsResult>(
      emptyResult,
    );

  const [
    isPending,
    startTransition,
  ] = useTransition();

  function updateField(
    field: keyof SalonSettingsFormData,
    value: string,
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));

    if (result.errors?.[field]) {
      setResult((current) => ({
        ...current,

        errors: {
          ...current.errors,
          [field]: undefined,
        },
      }));
    }
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setResult(emptyResult);

    startTransition(async () => {
      const response =
        await saveSalonSettings(
          formData,
        );

      setResult(response);
    });
  }

  function getInputClassName(
    field: keyof SalonSettingsFormData,
  ) {
    const hasError = Boolean(
      result.errors?.[field],
    );

    return [
      "mt-2 w-full rounded-xl border bg-[#0C0C0C] px-4 py-3 text-sm text-white outline-none transition",
      "placeholder:text-zinc-600",

      hasError
        ? "border-red-500/70 focus:border-red-400"
        : "border-[#303030] focus:border-[#C9A27E]",
    ].join(" ");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      {/* IDENTITÉ */}

      <section className="rounded-3xl border border-[#292929] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Identité
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Informations du salon
          </h2>

          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Ces informations pourront être utilisées
            sur le site et dans les communications
            envoyées aux clientes.
          </p>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              Nom du salon
            </span>

            <input
              type="text"
              value={
                formData.salonName
              }
              onChange={(event) =>
                updateField(
                  "salonName",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "salonName",
              )}
              placeholder="JKM NEEMA"
              autoComplete="organization"
            />

            {result.errors?.salonName ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors
                    .salonName
                }
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              Téléphone
            </span>

            <input
              type="tel"
              value={formData.phone}
              onChange={(event) =>
                updateField(
                  "phone",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "phone",
              )}
              placeholder="+33 6 00 00 00 00"
              autoComplete="tel"
            />

            {result.errors?.phone ? (
              <span className="mt-2 block text-xs text-red-400">
                {result.errors.phone}
              </span>
            ) : null}
          </label>

          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-zinc-300">
              Adresse e-mail
            </span>

            <input
              type="email"
              value={formData.email}
              onChange={(event) =>
                updateField(
                  "email",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "email",
              )}
              placeholder="contact@jkmneema.fr"
              autoComplete="email"
            />

            {result.errors?.email ? (
              <span className="mt-2 block text-xs text-red-400">
                {result.errors.email}
              </span>
            ) : null}
          </label>
        </div>
      </section>

      {/* RÉSEAUX SOCIAUX */}

      <section className="rounded-3xl border border-[#302C28] bg-[#111111] p-5 shadow-2xl shadow-black/20 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Réseaux sociaux
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Contacts publics
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-500">
            Ces coordonnées pourront être affichées
            sur le site pour permettre aux clientes
            de retrouver JKM NEEMA sur les réseaux
            sociaux.
          </p>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              Instagram
            </span>

            <input
              type="text"
              value={
                formData.instagram
              }
              onChange={(event) =>
                updateField(
                  "instagram",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "instagram",
              )}
              placeholder="@jkm_coiffure_"
              autoComplete="off"
            />

            <span className="mt-2 block text-xs leading-5 text-zinc-500">
              Vous pouvez saisir @compte ou le lien
              Instagram complet.
            </span>

            {result.errors
              ?.instagram ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors
                    .instagram
                }
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              TikTok
            </span>

            <input
              type="text"
              value={formData.tiktok}
              onChange={(event) =>
                updateField(
                  "tiktok",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "tiktok",
              )}
              placeholder="@jkmneema"
              autoComplete="off"
            />

            <span className="mt-2 block text-xs leading-5 text-zinc-500">
              Vous pouvez saisir @compte ou le lien
              TikTok complet.
            </span>

            {result.errors?.tiktok ? (
              <span className="mt-2 block text-xs text-red-400">
                {result.errors.tiktok}
              </span>
            ) : null}
          </label>

          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-zinc-300">
              WhatsApp
            </span>

            <input
              type="tel"
              value={
                formData.whatsapp
              }
              onChange={(event) =>
                updateField(
                  "whatsapp",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "whatsapp",
              )}
              placeholder="+33 6 00 00 00 00"
              autoComplete="tel"
            />

            <span className="mt-2 block text-xs leading-5 text-zinc-500">
              Utilisez de préférence le format
              international, par exemple
              +33612345678.
            </span>

            {result.errors
              ?.whatsapp ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors
                    .whatsapp
                }
              </span>
            ) : null}
          </label>
        </div>
      </section>

      {/* ADRESSE PRIVÉE */}

      <section className="rounded-3xl border border-[#40362C] bg-gradient-to-b from-[#19140F] to-[#111111] p-5 shadow-2xl shadow-black/30 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
            Adresse privée
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Lieu du rendez-vous
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
            Cette adresse n’est pas affichée sur le
            site public. Elle sera envoyée
            automatiquement à la cliente environ
            24 heures avant son rendez-vous.
          </p>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-zinc-300">
              Adresse complète
            </span>

            <input
              type="text"
              value={
                formData.address
              }
              onChange={(event) =>
                updateField(
                  "address",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "address",
              )}
              placeholder="12 rue Exemple"
              autoComplete="street-address"
            />

            {result.errors?.address ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors.address
                }
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              Code postal
            </span>

            <input
              type="text"
              inputMode="numeric"
              maxLength={5}
              value={
                formData.postalCode
              }
              onChange={(event) =>
                updateField(
                  "postalCode",
                  event.target.value.replace(
                    /\D/g,
                    "",
                  ),
                )
              }
              className={getInputClassName(
                "postalCode",
              )}
              placeholder="13008"
              autoComplete="postal-code"
            />

            {result.errors
              ?.postalCode ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors
                    .postalCode
                }
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-300">
              Ville
            </span>

            <input
              type="text"
              value={formData.city}
              onChange={(event) =>
                updateField(
                  "city",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "city",
              )}
              placeholder="Marseille"
              autoComplete="address-level2"
            />

            {result.errors?.city ? (
              <span className="mt-2 block text-xs text-red-400">
                {result.errors.city}
              </span>
            ) : null}
          </label>

          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-zinc-300">
              Lien Google Maps
            </span>

            <input
              type="url"
              value={
                formData.googleMapsLink
              }
              onChange={(event) =>
                updateField(
                  "googleMapsLink",
                  event.target.value,
                )
              }
              className={getInputClassName(
                "googleMapsLink",
              )}
              placeholder="https://maps.google.com/..."
            />

            <span className="mt-2 block text-xs leading-5 text-zinc-500">
              Ouvrez l’adresse dans Google Maps,
              cliquez sur « Partager », puis copiez
              le lien.
            </span>

            {result.errors
              ?.googleMapsLink ? (
              <span className="mt-2 block text-xs text-red-400">
                {
                  result.errors
                    .googleMapsLink
                }
              </span>
            ) : null}
          </label>
        </div>
      </section>

      {/* RÉSULTAT */}

      {result.message ? (
        <div
          role="status"
          className={
            result.success
              ? "rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300"
              : "rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300"
          }
        >
          {result.message}
        </div>
      ) : null}

      {/* ACTIONS */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setFormData(
              initialValues,
            );

            setResult(emptyResult);
          }}
          className="rounded-xl border border-[#303030] px-6 py-3 text-sm font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Annuler les modifications
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#C9A27E] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#D7B694] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? "Enregistrement..."
            : "Enregistrer les paramètres"}
        </button>
      </div>
    </form>
  );
}