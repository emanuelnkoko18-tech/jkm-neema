"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

type SaveAvailabilityInput = {
  date: string;
  isAvailable: boolean;
  slots: string[];
};

function normalizeTime(value: string) {
  const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/);

  if (!match) {
    throw new Error(`Heure invalide : ${value}`);
  }

  return `${match[1]}:${match[2]}:00`;
}

async function requireAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error(
      "Vous devez être connecté pour modifier les disponibilités.",
    );
  }

  return supabase;
}

export async function saveAvailabilityDay(
  input: SaveAvailabilityInput,
) {
  const supabase = await requireAuthenticatedUser();

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(input.date)) {
    throw new Error("La date sélectionnée est invalide.");
  }

  const normalizedSlots = Array.from(
    new Set(
      input.slots
        .filter(Boolean)
        .map(normalizeTime),
    ),
  ).sort();

  const { data: existingDay, error: existingDayError } =
    await supabase
      .from("availability_days")
      .select("id")
      .eq("availability_date", input.date)
      .maybeSingle();

  if (existingDayError) {
    console.error(existingDayError);

    throw new Error(
      "Impossible de vérifier cette journée.",
    );
  }

  let dayId = existingDay?.id as string | undefined;

  if (!dayId) {
    const { data: createdDay, error: createError } =
      await supabase
        .from("availability_days")
        .insert({
          availability_date: input.date,
          is_available: input.isAvailable,
          note: input.isAvailable
            ? null
            : "Indisponible",
        })
        .select("id")
        .single();

    if (createError || !createdDay) {
      console.error(createError);

      throw new Error(
        "La journée n’a pas pu être créée.",
      );
    }

    dayId = createdDay.id;
  }

  const { data: bookedSlots, error: bookedSlotsError } =
    await supabase
      .from("appointment_slots")
      .select("id, start_time")
      .eq("availability_day_id", dayId)
      .eq("status", "booked");

  if (bookedSlotsError) {
    console.error(bookedSlotsError);

    throw new Error(
      "Impossible de vérifier les rendez-vous existants.",
    );
  }

  if (!input.isAvailable && bookedSlots.length > 0) {
    throw new Error(
      "Cette journée contient déjà une réservation. Elle ne peut pas être rendue indisponible.",
    );
  }

  const { error: updateDayError } = await supabase
    .from("availability_days")
    .update({
      is_available: input.isAvailable,
      note: input.isAvailable
        ? null
        : "Indisponible",
    })
    .eq("id", dayId);

  if (updateDayError) {
    console.error(updateDayError);

    throw new Error(
      "La disponibilité de la journée n’a pas pu être modifiée.",
    );
  }

  const { error: deleteSlotsError } = await supabase
    .from("appointment_slots")
    .delete()
    .eq("availability_day_id", dayId)
    .neq("status", "booked");

  if (deleteSlotsError) {
    console.error(deleteSlotsError);

    throw new Error(
      "Les anciens créneaux n’ont pas pu être remplacés.",
    );
  }

  if (input.isAvailable && normalizedSlots.length > 0) {
    const bookedTimes = new Set(
      bookedSlots.map((slot) => slot.start_time),
    );

    const slotsToInsert = normalizedSlots.filter(
      (time) => !bookedTimes.has(time),
    );

    if (slotsToInsert.length > 0) {
      const { error: insertSlotsError } =
        await supabase
          .from("appointment_slots")
          .insert(
            slotsToInsert.map((startTime) => ({
              availability_day_id: dayId,
              start_time: startTime,
              status: "available",
            })),
          );

      if (insertSlotsError) {
        console.error(insertSlotsError);

        throw new Error(
          "Les nouveaux créneaux n’ont pas pu être enregistrés.",
        );
      }
    }
  }

  revalidatePath("/admin/disponibilites");
  revalidatePath("/reservation");

  return {
    success: true,
    message: input.isAvailable
      ? "Disponibilités enregistrées."
      : "Journée marquée comme indisponible.",
  };
}