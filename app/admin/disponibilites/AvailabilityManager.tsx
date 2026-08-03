"use client";

import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  useMemo,
  useState,
  useTransition,
} from "react";

import { saveAvailabilityDay } from "./actions";

type SlotStatus =
  | "available"
  | "booked"
  | "blocked";

type AppointmentSlot = {
  id: string;
  start_time: string;
  status: SlotStatus;
};

type AvailabilityDay = {
  id: string;
  availability_date: string;
  is_available: boolean;
  note: string | null;
  appointment_slots: AppointmentSlot[];
};

type AvailabilityManagerProps = {
  year: number;
  month: number;
  days: AvailabilityDay[];
};

type EditableDay = {
  date: string;
  isAvailable: boolean;
  slots: {
    id: string;
    time: string;
    status: SlotStatus;
  }[];
};

const frenchFormatter = new Intl.DateTimeFormat(
  "fr-FR",
  {
    weekday: "long",
    day: "numeric",
    month: "long",
  },
);

const monthFormatter = new Intl.DateTimeFormat(
  "fr-FR",
  {
    month: "long",
    year: "numeric",
  },
);

function formatTime(value: string) {
  return value.slice(0, 5).replace(":", "h");
}

function getMonthNavigation(
  year: number,
  month: number,
  direction: -1 | 1,
) {
  const date = new Date(
    year,
    month - 1 + direction,
    1,
  );

  const nextYear = date.getFullYear();
  const nextMonth = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  return `/admin/disponibilites?month=${nextYear}-${nextMonth}`;
}

function getDaysInMonth(
  year: number,
  month: number,
) {
  const numberOfDays = new Date(
    year,
    month,
    0,
  ).getDate();

  const now = new Date();

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  /*
   * Pour le mois courant, on commence
   * directement à aujourd'hui.
   *
   * Pour un mois futur, on commence au 1er.
   */
  const firstVisibleDay =
    year === currentYear &&
    month === currentMonth
      ? currentDay
      : 1;

  return Array.from(
    {
      length:
        numberOfDays - firstVisibleDay + 1,
    },
    (_, index) => {
      const day =
        firstVisibleDay + index;

      return `${year}-${String(
        month,
      ).padStart(2, "0")}-${String(
        day,
      ).padStart(2, "0")}`;
    },
  );
}
export default function AvailabilityManager({
  year,
  month,
  days,
}: AvailabilityManagerProps) {
  const [isPending, startTransition] =
    useTransition();

  const [savingDate, setSavingDate] =
    useState<string | null>(null);

  const [messages, setMessages] = useState<
    Record<
      string,
      {
        type: "success" | "error";
        text: string;
      }
    >
  >({});

  const initialEditableDays = useMemo(() => {
    const databaseDays = new Map(
      days.map((day) => [
        day.availability_date,
        day,
      ]),
    );

    return getDaysInMonth(year, month).map(
      (date): EditableDay => {
        const storedDay = databaseDays.get(date);

        return {
          date,
          isAvailable:
            storedDay?.is_available ?? false,
          slots:
            storedDay?.appointment_slots
              ?.slice()
              .sort((a, b) =>
                a.start_time.localeCompare(
                  b.start_time,
                ),
              )
              .map((slot) => ({
                id: slot.id,
                time: slot.start_time.slice(0, 5),
                status: slot.status,
              })) ?? [],
        };
      },
    );
  }, [days, month, year]);

  const [editableDays, setEditableDays] =
    useState<EditableDay[]>(
      initialEditableDays,
    );

  const selectedMonth = new Date(
    year,
    month - 1,
    1,
  );
  const now = new Date();

const currentMonthStart = new Date(
  now.getFullYear(),
  now.getMonth(),
  1,
);

const isCurrentMonth =
  selectedMonth.getFullYear() ===
    currentMonthStart.getFullYear() &&
  selectedMonth.getMonth() ===
    currentMonthStart.getMonth();

  function updateDay(
    date: string,
    updater: (day: EditableDay) => EditableDay,
  ) {
    setEditableDays((currentDays) =>
      currentDays.map((day) =>
        day.date === date ? updater(day) : day,
      ),
    );

    setMessages((current) => {
      const next = { ...current };
      delete next[date];
      return next;
    });
  }

  function toggleAvailability(date: string) {
    updateDay(date, (day) => {
      const containsBookedSlot = day.slots.some(
        (slot) => slot.status === "booked",
      );

      if (
        day.isAvailable &&
        containsBookedSlot
      ) {
        setMessages((current) => ({
          ...current,
          [date]: {
            type: "error",
            text: "Cette journée contient déjà une réservation.",
          },
        }));

        return day;
      }

      return {
        ...day,
        isAvailable: !day.isAvailable,
      };
    });
  }

  function addSlot(date: string) {
    updateDay(date, (day) => ({
      ...day,
      isAvailable: true,
      slots: [
        ...day.slots,
        {
          id: crypto.randomUUID(),
          time: "",
          status: "available",
        },
      ],
    }));
  }

  function updateSlotTime(
    date: string,
    slotId: string,
    time: string,
  ) {
    updateDay(date, (day) => ({
      ...day,
      slots: day.slots.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              time,
            }
          : slot,
      ),
    }));
  }

  function removeSlot(
    date: string,
    slotId: string,
  ) {
    updateDay(date, (day) => ({
      ...day,
      slots: day.slots.filter(
        (slot) =>
          slot.id !== slotId ||
          slot.status === "booked",
      ),
    }));
  }

  function saveDay(day: EditableDay) {
    const availableTimes = day.slots
      .filter(
        (slot) =>
          slot.status !== "booked" &&
          slot.time,
      )
      .map((slot) => slot.time);

    const uniqueTimes = new Set(availableTimes);

    if (
      uniqueTimes.size !== availableTimes.length
    ) {
      setMessages((current) => ({
        ...current,
        [day.date]: {
          type: "error",
          text: "Un même créneau ne peut pas être ajouté deux fois.",
        },
      }));

      return;
    }

    if (
      day.isAvailable &&
      availableTimes.length === 0 &&
      !day.slots.some(
        (slot) => slot.status === "booked",
      )
    ) {
      setMessages((current) => ({
        ...current,
        [day.date]: {
          type: "error",
          text: "Ajoute au moins une heure ou rends la journée indisponible.",
        },
      }));

      return;
    }

    setSavingDate(day.date);

    startTransition(async () => {
      try {
        const result =
          await saveAvailabilityDay({
            date: day.date,
            isAvailable: day.isAvailable,
            slots: availableTimes,
          });

        setMessages((current) => ({
          ...current,
          [day.date]: {
            type: "success",
            text: result.message,
          },
        }));
      } catch (error) {
        setMessages((current) => ({
          ...current,
          [day.date]: {
            type: "error",
            text:
              error instanceof Error
                ? error.message
                : "Une erreur est survenue.",
          },
        }));
      } finally {
        setSavingDate(null);
      }
    });
  }

  return (
    <div className="space-y-6">
      <section className="border border-white/10 bg-[#111] p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CDAE82]">
              Planning mensuel
            </p>

            <h2 className="mt-2 capitalize text-2xl font-light text-white sm:text-3xl">
              {monthFormatter.format(
                selectedMonth,
              )}
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Ajoute uniquement les heures auxquelles un
              rendez-vous peut commencer.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isCurrentMonth ? (
  <span
    aria-disabled="true"
    title="Impossible de consulter un mois passé"
    className="inline-flex h-12 w-12 cursor-not-allowed items-center justify-center border border-white/5 text-white/15"
  >
    <ChevronLeft size={20} />
  </span>
) : (
  <Link
    href={getMonthNavigation(
      year,
      month,
      -1,
    )}
    aria-label="Mois précédent"
    className="inline-flex h-12 w-12 items-center justify-center border border-white/10 text-white/60 transition hover:border-[#CDAE82] hover:text-[#CDAE82]"
  >
    <ChevronLeft size={20} />
  </Link>
)}
            

            <Link
              href={getMonthNavigation(
                year,
                month,
                1,
              )}
              aria-label="Mois suivant"
              className="inline-flex h-12 w-12 items-center justify-center border border-white/10 text-white/60 transition hover:border-[#CDAE82] hover:text-[#CDAE82]"
            >
              <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {editableDays.map((day) => {
          const date = new Date(
            `${day.date}T12:00:00`,
          );

          const isSaving =
            isPending &&
            savingDate === day.date;

          const message = messages[day.date];

          return (
            <article
              key={day.date}
              className="border border-white/10 bg-[#111] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="capitalize text-lg font-medium text-white">
                    {frenchFormatter.format(date)}
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        day.isAvailable
                          ? "bg-emerald-400"
                          : "bg-red-400"
                      }`}
                    />

                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.13em] ${
                        day.isAvailable
                          ? "text-emerald-300"
                          : "text-red-300"
                      }`}
                    >
                      {day.isAvailable
                        ? "Disponible"
                        : "Indisponible"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toggleAvailability(day.date)
                  }
                  className={`inline-flex min-h-10 items-center justify-center gap-2 border px-4 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                    day.isAvailable
                      ? "border-red-400/30 text-red-300 hover:bg-red-400/10"
                      : "border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10"
                  }`}
                >
                  {day.isAvailable ? (
                    <>
                      <X size={16} />
                      Fermer
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Ouvrir
                    </>
                  )}
                </button>
              </div>

              {day.isAvailable ? (
                <div className="mt-6 space-y-3">
                  {day.slots.length > 0 ? (
                    day.slots.map((slot, index) => {
                      const isBooked =
                        slot.status === "booked";

                      return (
                        <div
                          key={slot.id}
                          className="flex items-center gap-3"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-white/10 bg-black text-[#CDAE82]">
                            <Clock3 size={18} />
                          </div>

                          <div className="flex-1">
                            <label
                              htmlFor={`${day.date}-${slot.id}`}
                              className="sr-only"
                            >
                              Créneau {index + 1}
                            </label>

                            <input
                              id={`${day.date}-${slot.id}`}
                              type="time"
                              value={slot.time}
                              disabled={isBooked}
                              onChange={(event) =>
                                updateSlotTime(
                                  day.date,
                                  slot.id,
                                  event.target.value,
                                )
                              }
                              className="min-h-12 w-full border border-white/10 bg-black px-4 text-sm text-white outline-none transition focus:border-[#CDAE82] disabled:cursor-not-allowed disabled:text-white/40"
                            />
                          </div>

                          {isBooked ? (
                            <span className="inline-flex min-h-12 items-center border border-amber-400/30 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                              Réservé
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                removeSlot(
                                  day.date,
                                  slot.id,
                                )
                              }
                              aria-label={`Supprimer le créneau ${
                                slot.time
                                  ? formatTime(
                                      slot.time,
                                    )
                                  : index + 1
                              }`}
                              className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-red-400/30 text-red-300 transition hover:bg-red-400/10"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="border border-dashed border-white/10 bg-black/40 px-4 py-6 text-center text-sm text-white/30">
                      Aucun créneau ajouté.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      addSlot(day.date)
                    }
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-white/10 text-xs font-semibold uppercase tracking-[0.13em] text-white/60 transition hover:border-[#CDAE82] hover:text-[#CDAE82]"
                  >
                    <Plus size={17} />
                    Ajouter un créneau
                  </button>
                </div>
              ) : (
                <div className="mt-6 border border-red-400/15 bg-red-400/[0.06] px-4 py-5 text-sm leading-6 text-red-200/70">
                  Aucun rendez-vous ne pourra être réservé
                  pendant cette journée.
                </div>
              )}

              {message && (
                <p
                  className={`mt-4 border px-4 py-3 text-xs leading-5 ${
                    message.type === "success"
                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                      : "border-red-400/20 bg-red-400/10 text-red-300"
                  }`}
                >
                  {message.text}
                </p>
              )}

              <button
                type="button"
                disabled={isSaving}
                onClick={() => saveDay(day)}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#CDAE82] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-[#ddc29b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />

                {isSaving
                  ? "Enregistrement..."
                  : "Enregistrer cette journée"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}