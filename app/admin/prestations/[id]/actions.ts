"use server";

import {
  revalidatePath,
} from "next/cache";

import {
  redirect,
} from "next/navigation";

import {
  requireAdmin,
} from "@/lib/auth/require-admin";

import {
  supabaseAdmin,
} from "@/lib/supabase-admin";

function refreshHairstylePages(
  hairstyleId: string,
) {
  revalidatePath("/");
  revalidatePath(
    "/admin/prestations",
  );

  revalidatePath(
    `/admin/prestations/${hairstyleId}`,
  );

  revalidatePath(
    "/prestations",
  );
}

function getRequiredString(
  formData: FormData,
  key: string,
) {
  return String(
    formData.get(key) ?? "",
  ).trim();
}

function getValidPrice(
  formData: FormData,
) {
  const priceValue =
    getRequiredString(
      formData,
      "price",
    );

  const price =
    Number(priceValue);

  return {
    price,

    isValid:
      priceValue !== "" &&
      Number.isFinite(price) &&
      price >= 0,
  };
}

/* =========================================================
   PRESTATION
========================================================= */

export async function updateHairstyle(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    getRequiredString(
      formData,
      "id",
    );

  const name =
    getRequiredString(
      formData,
      "name",
    );

  const description =
    getRequiredString(
      formData,
      "description",
    );

  const categoryId =
    getRequiredString(
      formData,
      "category_id",
    );

  const image =
    getRequiredString(
      formData,
      "image",
    );

  const isActive =
    formData.get(
      "is_active",
    ) === "on";

  if (!id) {
    throw new Error(
      "L’identifiant de la prestation est manquant.",
    );
  }

  if (!name) {
    redirect(
      `/admin/prestations/${id}?error=missing-name`,
    );
  }

  if (!categoryId) {
    redirect(
      `/admin/prestations/${id}?error=missing-category`,
    );
  }

  const { error } =
    await supabaseAdmin
      .from("hairstyles")
      .update({
        name,

        description:
          description || null,

        category_id:
          categoryId,

        image:
          image || null,

        is_active:
          isActive,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    console.error(
      "Erreur modification prestation :",
      error,
    );

    redirect(
      `/admin/prestations/${id}?error=update-failed`,
    );
  }

  refreshHairstylePages(
    id,
  );

  redirect(
    `/admin/prestations/${id}?success=updated`,
  );
}

/* =========================================================
   TARIFS
========================================================= */

export async function createPrice(
  formData: FormData,
) {
  await requireAdmin();

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  const label =
    getRequiredString(
      formData,
      "label",
    );

  const pricePrefix =
    getRequiredString(
      formData,
      "price_prefix",
    );

  const duration =
    getRequiredString(
      formData,
      "duration",
    );

  const image =
    getRequiredString(
      formData,
      "image",
    );

  const isActive =
    formData.get(
      "is_active",
    ) === "on";

  const {
    price,
    isValid,
  } = getValidPrice(
    formData,
  );

  if (!hairstyleId) {
    throw new Error(
      "L’identifiant de la prestation est manquant.",
    );
  }

  if (!label) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=missing-price-label`,
    );
  }

  if (!isValid) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=invalid-price`,
    );
  }

  const {
    data: lastPrice,
    error: positionError,
  } = await supabaseAdmin
    .from(
      "hairstyle_prices",
    )
    .select("position")
    .eq(
      "hairstyle_id",
      hairstyleId,
    )
    .order("position", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (positionError) {
    console.error(
      "Erreur récupération position tarif :",
      positionError,
    );
  }

  const nextPosition =
    (lastPrice?.position ??
      -1) + 1;

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_prices",
      )
      .insert({
        hairstyle_id:
          hairstyleId,

        label,

        price,

        price_prefix:
          pricePrefix ||
          null,

        duration:
          duration || null,

        image:
          image || null,

        details: {},

        position:
          nextPosition,

        is_active:
          isActive,
      });

  if (error) {
    console.error(
      "Erreur création tarif :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=create-price-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=price-created`,
  );
}

export async function updatePrice(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    getRequiredString(
      formData,
      "id",
    );

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  const label =
    getRequiredString(
      formData,
      "label",
    );

  const pricePrefix =
    getRequiredString(
      formData,
      "price_prefix",
    );

  const duration =
    getRequiredString(
      formData,
      "duration",
    );

  const image =
    getRequiredString(
      formData,
      "image",
    );

  const isActive =
    formData.get(
      "is_active",
    ) === "on";

  const {
    price,
    isValid,
  } = getValidPrice(
    formData,
  );

  if (
    !id ||
    !hairstyleId
  ) {
    throw new Error(
      "Les identifiants du tarif sont manquants.",
    );
  }

  if (!label) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=missing-price-label`,
    );
  }

  if (!isValid) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=invalid-price`,
    );
  }

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_prices",
      )
      .update({
        label,

        price,

        price_prefix:
          pricePrefix ||
          null,

        duration:
          duration || null,

        image:
          image || null,

        is_active:
          isActive,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id)
      .eq(
        "hairstyle_id",
        hairstyleId,
      );

  if (error) {
    console.error(
      "Erreur modification tarif :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=update-price-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=price-updated`,
  );
}

export async function deletePrice(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    getRequiredString(
      formData,
      "id",
    );

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  if (
    !id ||
    !hairstyleId
  ) {
    throw new Error(
      "Les identifiants du tarif sont manquants.",
    );
  }

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_prices",
      )
      .delete()
      .eq("id", id)
      .eq(
        "hairstyle_id",
        hairstyleId,
      );

  if (error) {
    console.error(
      "Erreur suppression tarif :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=delete-price-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=price-deleted`,
  );
}

/* =========================================================
   SUPPLÉMENTS
========================================================= */

export async function createSupplement(
  formData: FormData,
) {
  await requireAdmin();

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  const label =
    getRequiredString(
      formData,
      "label",
    );

  const isActive =
    formData.get(
      "is_active",
    ) === "on";

  const {
    price,
    isValid,
  } = getValidPrice(
    formData,
  );

  if (!hairstyleId) {
    throw new Error(
      "L’identifiant de la prestation est manquant.",
    );
  }

  if (!label) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=missing-supplement-label`,
    );
  }

  if (!isValid) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=invalid-supplement-price`,
    );
  }

  const {
    data: lastSupplement,
    error: positionError,
  } = await supabaseAdmin
    .from(
      "hairstyle_supplements",
    )
    .select("position")
    .eq(
      "hairstyle_id",
      hairstyleId,
    )
    .order("position", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (positionError) {
    console.error(
      "Erreur récupération position supplément :",
      positionError,
    );
  }

  const nextPosition =
    (lastSupplement
      ?.position ?? -1) +
    1;

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_supplements",
      )
      .insert({
        hairstyle_id:
          hairstyleId,

        label,

        price,

        position:
          nextPosition,

        is_active:
          isActive,
      });

  if (error) {
    console.error(
      "Erreur création supplément :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=create-supplement-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=supplement-created`,
  );
}

export async function updateSupplement(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    getRequiredString(
      formData,
      "id",
    );

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  const label =
    getRequiredString(
      formData,
      "label",
    );

  const isActive =
    formData.get(
      "is_active",
    ) === "on";

  const {
    price,
    isValid,
  } = getValidPrice(
    formData,
  );

  if (
    !id ||
    !hairstyleId
  ) {
    throw new Error(
      "Les identifiants du supplément sont manquants.",
    );
  }

  if (!label) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=missing-supplement-label`,
    );
  }

  if (!isValid) {
    redirect(
      `/admin/prestations/${hairstyleId}?error=invalid-supplement-price`,
    );
  }

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_supplements",
      )
      .update({
        label,

        price,

        is_active:
          isActive,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id)
      .eq(
        "hairstyle_id",
        hairstyleId,
      );

  if (error) {
    console.error(
      "Erreur modification supplément :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=update-supplement-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=supplement-updated`,
  );
}

export async function deleteSupplement(
  formData: FormData,
) {
  await requireAdmin();

  const id =
    getRequiredString(
      formData,
      "id",
    );

  const hairstyleId =
    getRequiredString(
      formData,
      "hairstyle_id",
    );

  if (
    !id ||
    !hairstyleId
  ) {
    throw new Error(
      "Les identifiants du supplément sont manquants.",
    );
  }

  const { error } =
    await supabaseAdmin
      .from(
        "hairstyle_supplements",
      )
      .delete()
      .eq("id", id)
      .eq(
        "hairstyle_id",
        hairstyleId,
      );

  if (error) {
    console.error(
      "Erreur suppression supplément :",
      error,
    );

    redirect(
      `/admin/prestations/${hairstyleId}?error=delete-supplement-failed`,
    );
  }

  refreshHairstylePages(
    hairstyleId,
  );

  redirect(
    `/admin/prestations/${hairstyleId}?success=supplement-deleted`,
  );
}