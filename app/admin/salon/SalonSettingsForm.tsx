"use client";

import {
  FormEvent,
  useState,
  useTransition,
} from "react";

import {
  saveSalonSettings,
  uploadHeroImage,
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

  const [
  isUploadingHero,
  setIsUploadingHero,
] = useState(false);

const [
  heroUploadMessage,
  setHeroUploadMessage,
] = useState("");

const [
  heroUploadError,
  setHeroUploadError,
] = useState(false);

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

  async function handleHeroImageUpload(
  file: File,
) {
  setIsUploadingHero(true);
  setHeroUploadMessage("");
  setHeroUploadError(false);

  try {
    const uploadData =
      new FormData();

    uploadData.append(
      "file",
      file,
    );

    const response =
      await uploadHeroImage(
        uploadData,
      );

    if (
      !response.success ||
      !response.url
    ) {
      setHeroUploadError(true);

      setHeroUploadMessage(
        response.message,
      );

      return;
    }

    updateField(
      "heroImageUrl",
      response.url,
    );

    setHeroUploadMessage(
      "Photo prête. Pensez à enregistrer les paramètres.",
    );
  } catch {
    setHeroUploadError(true);

    setHeroUploadMessage(
      "Une erreur est survenue pendant l’envoi.",
    );
  } finally {
    setIsUploadingHero(false);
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

      {/* ========================================
    HERO PAGE D'ACCUEIL
======================================== */}

<section className="rounded-3xl border border-[#40362C] bg-gradient-to-b from-[#19140F] to-[#111111] p-5 shadow-2xl shadow-black/30 sm:p-7">
  <div>
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A27E]">
      Page d&apos;accueil
    </p>

    <h2 className="mt-2 text-xl font-semibold text-white">
      Hero du site
    </h2>

    <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
      Personnalisez la première section que les clientes
      voient lorsqu&apos;elles arrivent sur le site.
    </p>
  </div>

  {/* APERÇU DE L'IMAGE */}

  <div className="mt-7">
    <span className="text-sm font-medium text-zinc-300">
      Photo principale
    </span>

    <div className="relative mt-3 aspect-[16/7] w-full overflow-hidden rounded-2xl border border-[#303030] bg-black">
      {formData.heroImageUrl ? (
       <img
  src={formData.heroImageUrl}
  alt="Aperçu du Hero"
  className={`h-full w-full ${
    formData.heroImageFit === "contain"
      ? "object-contain"
      : "object-cover"
  } ${
    formData.heroImagePosition === "top"
      ? "object-top"
      : formData.heroImagePosition === "bottom"
        ? "object-bottom"
        : "object-center"
  }`}
/>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-zinc-600">
          Aucune image sélectionnée
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/50 via-black/15 to-transparent" />
    </div>
  </div>

  {/* URL IMAGE TEMPORAIRE */}

  <label className="mt-6 block">
    <span className="text-sm font-medium text-zinc-300">
      Image du Hero
    </span>

    <div className="mt-5">
  <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#C9A27E] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#D7B694]">
    {isUploadingHero
      ? "Envoi en cours..."
      : "Choisir une nouvelle photo"}

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      disabled={
        isUploadingHero
      }
      className="hidden"
      onChange={async (
        event,
      ) => {
        const file =
          event.target
            .files?.[0];

        if (!file) {
          return;
        }

        await handleHeroImageUpload(
          file,
        );

        event.target.value =
          "";
      }}
    />
  </label>

  <p className="mt-3 text-xs leading-5 text-zinc-500">
    Formats acceptés :
    JPG, PNG et WebP.
    Taille maximale : 5 Mo.
  </p>

  {heroUploadMessage ? (
    <p
      className={`mt-3 text-sm ${
        heroUploadError
          ? "text-red-400"
          : "text-emerald-400"
      }`}
    >
      {heroUploadMessage}
    </p>
  ) : null}
</div>

    <span className="mt-2 block text-xs leading-5 text-zinc-500">
      L&apos;upload direct d&apos;une nouvelle photo sera
      ajouté à l&apos;étape suivante.
    </span>

    {result.errors?.heroImageUrl ? (
      <span className="mt-2 block text-xs text-red-400">
        {result.errors.heroImageUrl}
      </span>
    ) : null}
  </label>

  {/* TEXTES */}

  {/* RÉGLAGES DU CADRAGE */}

<div className="mt-7 grid gap-6 md:grid-cols-2">
  <div>
    <span className="text-sm font-medium text-zinc-300">
      Affichage de la photo
    </span>

    <div className="mt-3 grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() =>
          updateField(
            "heroImageFit",
            "contain",
          )
        }
        className={`rounded-xl border px-4 py-3 text-sm transition ${
          formData.heroImageFit === "contain"
            ? "border-[#C9A27E] bg-[#C9A27E] text-black"
            : "border-[#303030] bg-[#0C0C0C] text-zinc-400 hover:border-zinc-500"
        }`}
      >
        Photo entière
      </button>

      <button
        type="button"
        onClick={() =>
          updateField(
            "heroImageFit",
            "cover",
          )
        }
        className={`rounded-xl border px-4 py-3 text-sm transition ${
          formData.heroImageFit === "cover"
            ? "border-[#C9A27E] bg-[#C9A27E] text-black"
            : "border-[#303030] bg-[#0C0C0C] text-zinc-400 hover:border-zinc-500"
        }`}
      >
        Remplir l’écran
      </button>
    </div>

    <p className="mt-2 text-xs leading-5 text-zinc-500">
      « Photo entière » évite de couper la photo.
      « Remplir l’écran » peut recadrer certaines parties.
    </p>

    {result.errors?.heroImageFit ? (
      <span className="mt-2 block text-xs text-red-400">
        {result.errors.heroImageFit}
      </span>
    ) : null}
  </div>

  <div>
    <span className="text-sm font-medium text-zinc-300">
      Position de la photo
    </span>

    <div className="mt-3 grid grid-cols-3 gap-2">
      {[
        ["top", "Haut"],
        ["center", "Centre"],
        ["bottom", "Bas"],
      ].map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() =>
            updateField(
              "heroImagePosition",
              value,
            )
          }
          className={`rounded-xl border px-3 py-3 text-sm transition ${
            formData.heroImagePosition === value
              ? "border-[#C9A27E] bg-[#C9A27E] text-black"
              : "border-[#303030] bg-[#0C0C0C] text-zinc-400 hover:border-zinc-500"
          }`}
        >
          {label}
        </button>
      ))}
    </div>

    <p className="mt-2 text-xs leading-5 text-zinc-500">
      Choisissez quelle partie de la photo doit
      rester prioritaire lors du recadrage.
    </p>

    {result.errors?.heroImagePosition ? (
      <span className="mt-2 block text-xs text-red-400">
        {result.errors.heroImagePosition}
      </span>
    ) : null}
  </div>
</div>

{/* TEXTES */}

  <div className="mt-7 grid gap-6 md:grid-cols-2">
    <label className="block">
      <span className="text-sm font-medium text-zinc-300">
        Petit titre
      </span>

      <input
        type="text"
        value={formData.heroEyebrow}
        onChange={(event) =>
          updateField(
            "heroEyebrow",
            event.target.value,
          )
        }
        className={getInputClassName(
          "heroEyebrow",
        )}
        placeholder="JKM NEEMA"
      />

      {result.errors?.heroEyebrow ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroEyebrow}
        </span>
      ) : null}
    </label>

    <label className="block">
      <span className="text-sm font-medium text-zinc-300">
        Verset
      </span>

      <input
        type="text"
        value={formData.heroVerse}
        onChange={(event) =>
          updateField(
            "heroVerse",
            event.target.value,
          )
        }
        className={getInputClassName(
          "heroVerse",
        )}
        placeholder="2 Corinthiens 12:9"
      />

      {result.errors?.heroVerse ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroVerse}
        </span>
      ) : null}
    </label>

    <label className="block">
      <span className="text-sm font-medium text-zinc-300">
        Titre principal
      </span>

      <input
        type="text"
        value={formData.heroTitle}
        onChange={(event) =>
          updateField(
            "heroTitle",
            event.target.value,
          )
        }
        className={getInputClassName(
          "heroTitle",
        )}
        placeholder="La beauté"
      />

      {result.errors?.heroTitle ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroTitle}
        </span>
      ) : null}
    </label>

    <label className="block">
      <span className="text-sm font-medium text-zinc-300">
        Texte doré
      </span>

      <input
        type="text"
        value={formData.heroHighlight}
        onChange={(event) =>
          updateField(
            "heroHighlight",
            event.target.value,
          )
        }
        className={getInputClassName(
          "heroHighlight",
        )}
        placeholder="vient à vous"
      />

      {result.errors?.heroHighlight ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroHighlight}
        </span>
      ) : null}
    </label>

    <label className="block md:col-span-2">
      <span className="text-sm font-medium text-zinc-300">
        Description
      </span>

      <textarea
        rows={5}
        value={formData.heroDescription}
        onChange={(event) =>
          updateField(
            "heroDescription",
            event.target.value,
          )
        }
        className={`${getInputClassName(
          "heroDescription",
        )} resize-none`}
        placeholder="Bienvenue chez JKM NEEMA..."
      />

      {result.errors?.heroDescription ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroDescription}
        </span>
      ) : null}
    </label>

    <label className="block md:col-span-2">
      <span className="text-sm font-medium text-zinc-300">
        Texte du bouton principal
      </span>

      <input
        type="text"
        value={formData.heroButtonLabel}
        onChange={(event) =>
          updateField(
            "heroButtonLabel",
            event.target.value,
          )
        }
        className={getInputClassName(
          "heroButtonLabel",
        )}
        placeholder="Choisir ma prestation"
      />

      {result.errors?.heroButtonLabel ? (
        <span className="mt-2 block text-xs text-red-400">
          {result.errors.heroButtonLabel}
        </span>
      ) : null}
    </label>
  </div>
</section>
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