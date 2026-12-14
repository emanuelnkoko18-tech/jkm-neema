import { supabaseAdmin } from "@/lib/supabase-admin";

import type {
  Hairstyle,
  PriceOption,
  ServiceCategory,
  SupplementOption,
} from "@/data/services";

type DbPrice = {
  id: string;
  label: string;
  price: number | string;
  price_prefix: string | null;
  duration: string | null;
  image: string | null;
  details: string[] | null;
  position: number;
  is_active: boolean;
};

type DbSupplement = {
  id: string;
  label: string;
  price: number | string;
  details: string | null;
  position: number;
  is_active: boolean;
};

type DbHairstyle = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  position: number;
  is_active: boolean;
  hairstyle_prices: DbPrice[] | null;
  hairstyle_supplements:
    | DbSupplement[]
    | null;
};

type DbCategory = {
  id: string;
  name: string;
  description: string | null;
  position: number;
  is_active: boolean;
  hairstyles: DbHairstyle[] | null;
};

export async function getPublicServices(): Promise<
  ServiceCategory[]
> {
  const { data, error } = await supabaseAdmin
    .from("service_categories")
    .select(`
      id,
      name,
      description,
      position,
      is_active,
      hairstyles (
        id,
        name,
        description,
        image,
        position,
        is_active,
        hairstyle_prices (
          id,
          label,
          price,
          price_prefix,
          duration,
          image,
          details,
          position,
          is_active
        ),
        hairstyle_supplements (
  id,
  label,
  price,
  details,
  position,
  is_active
)
      )
    `)
    .eq("is_active", true)
    .order("position", {
      ascending: true,
    });

  if (error) {
    if (error) {
  console.error(
    "Erreur chargement prestations publiques :",
    {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    },
  );

  return [];
}

    return [];
  }

  return ((data ?? []) as DbCategory[])
    .sort(
      (first, second) =>
        first.position - second.position,
    )
    .map((category) => {
      const hairstyles: Hairstyle[] = (
        category.hairstyles ?? []
      )
        .filter(
          (hairstyle) =>
            hairstyle.is_active,
        )
        .sort(
          (first, second) =>
            first.position -
            second.position,
        )
        .map((hairstyle) => {
          const prices: PriceOption[] = (
            hairstyle.hairstyle_prices ??
            []
          )
            .filter(
              (price) =>
                price.is_active,
            )
            .sort(
              (first, second) =>
                first.position -
                second.position,
            )
            .map((price) => ({
              label: price.label,

              price: Number(
                price.price,
              ),

              pricePrefix:
                price.price_prefix ??
                undefined,

              duration:
                price.duration ??
                undefined,

              image:
                price.image ||
                undefined,

              details:
                Array.isArray(
                  price.details,
                ) &&
                price.details.length > 0
                  ? price.details
                  : undefined,
            }));

          const supplements: SupplementOption[] =
            (
              hairstyle.hairstyle_supplements ??
              []
            )
              .filter(
                (supplement) =>
                  supplement.is_active,
              )
              .sort(
                (first, second) =>
                  first.position -
                  second.position,
              )
              .map(
  (supplement) => ({
    label:
      supplement.label,

    price: Number(
      supplement.price,
    ),

    details:
      supplement.details ??
      undefined,
  }),
);

          return {
            id: hairstyle.id,

            name: hairstyle.name,

            description:
              hairstyle.description ??
              "",

            image:
              hairstyle.image ||
              "/images/logo-new.png",

            prices,

            supplements,
          };
        })
        .filter(
          (hairstyle) =>
            hairstyle.prices.length >
            0,
        );

      return {
        id: category.id,

        name: category.name,

        description:
          category.description ??
          undefined,

        hairstyles,
      };
    })
    .filter(
      (category) =>
        category.hairstyles.length >
        0,
    );
}