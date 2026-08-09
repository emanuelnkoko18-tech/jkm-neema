'use client';

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { BookingSelection } from '../sections/Pricing';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSelection?: BookingSelection | null;
}

interface AvailabilitySlot {
  id: string;
  startsAt: string;
  endsAt?: string;
}

interface AvailabilityResponse {
  success: boolean;
  slots?: AvailabilitySlot[];
  message?: string;
}

interface BookingResponse {
  success: boolean;
  message?: string;
  code?: string;
  booking?: {
    id?: string;
    slotId?: string;
    status?: string;
    createdAt?: string;
  };
}

interface CustomerFormData {
  name: string;
  phone: string;
  email: string;
  instagram: string;
  message: string;
}

type BookingStep = 1 | 2 | 3;
type BookingStatus =
  | 'idle'
  | 'loading'
  | 'submitting'
  | 'success';

const SALON_TIME_ZONE = 'Europe/Paris';

const initialCustomerData: CustomerFormData = {
  name: '',
  phone: '',
  email: '',
  instagram: '',
  message: '',
};

function toDateKey(isoDate: string) {
  return new Intl.DateTimeFormat('fr-CA', {
    timeZone: SALON_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(isoDate));
}

function formatLongDate(isoDate: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: SALON_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoDate));
}

function formatTime(isoDate: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: SALON_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

function formatMonthLabel(
  year: number,
  month: number,
) {
  return new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month, 1));
}

function capitalize(value: string) {
  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
}

function buildCalendarDays(
  year: number,
  month: number,
) {
  const firstDay = new Date(year, month, 1);

  const lastDay = new Date(
    year,
    month + 1,
    0,
  );

  const mondayBasedStart =
    (firstDay.getDay() + 6) % 7;

  const totalCells =
    Math.ceil(
      (mondayBasedStart +
        lastDay.getDate()) /
        7,
    ) * 7;

  return Array.from(
    { length: totalCells },
    (_, index) => {
      const dayNumber =
        index - mondayBasedStart + 1;

      if (
        dayNumber < 1 ||
        dayNumber > lastDay.getDate()
      ) {
        return null;
      }

      return {
        dayNumber,

        dateKey: `${year}-${String(
          month + 1,
        ).padStart(2, '0')}-${String(
          dayNumber,
        ).padStart(2, '0')}`,
      };
    },
  );
}

export default function BookingModal({
  isOpen,
  onClose,
  initialSelection,
}: BookingModalProps) {
  const [slots, setSlots] = useState<
    AvailabilitySlot[]
  >([]);

  const [selectedDate, setSelectedDate] =
    useState('');

  const [
    selectedSlotId,
    setSelectedSlotId,
  ] = useState('');

  const [customer, setCustomer] =
    useState<CustomerFormData>(
      initialCustomerData,
    );

  const [status, setStatus] =
    useState<BookingStatus>('idle');

  const [step, setStep] =
    useState<BookingStep>(1);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('');

  const [
    bookingReference,
    setBookingReference,
  ] = useState('');

  const [
    displayedMonth,
    setDisplayedMonth,
  ] = useState(() => {
    const now = new Date();

    return {
      year: now.getFullYear(),
      month: now.getMonth(),
    };
  });

  const resetModal = useCallback(() => {
    setSlots([]);
    setSelectedDate('');
    setSelectedSlotId('');
    setCustomer(initialCustomerData);
    setStatus('idle');
    setStep(1);
    setErrorMessage('');
    setBookingReference('');
  }, []);

  const handleClose = useCallback(() => {
    resetModal();
    onClose();
  }, [onClose, resetModal]);

  const loadAvailability =
    useCallback(async () => {
      setStatus('loading');
      setErrorMessage('');

      try {
        const response = await fetch(
          '/api/availability',
          {
            method: 'GET',
            cache: 'no-store',
          },
        );

        const result =
          (await response.json()) as AvailabilityResponse;

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.message ||
              'Impossible de charger les disponibilités.',
          );
        }

        const nextSlots =
          result.slots ?? [];

        setSlots(nextSlots);

        if (nextSlots.length > 0) {
          const firstAvailableDate =
            new Date(
              nextSlots[0].startsAt,
            );

          setDisplayedMonth({
            year: Number(
              new Intl.DateTimeFormat(
                'fr-CA',
                {
                  timeZone:
                    SALON_TIME_ZONE,
                  year: 'numeric',
                },
              ).format(
                firstAvailableDate,
              ),
            ),

            month:
              Number(
                new Intl.DateTimeFormat(
                  'fr-CA',
                  {
                    timeZone:
                      SALON_TIME_ZONE,
                    month: '2-digit',
                  },
                ).format(
                  firstAvailableDate,
                ),
              ) - 1,
          });
        }

        if (
          selectedSlotId &&
          !nextSlots.some(
            (slot) =>
              slot.id ===
              selectedSlotId,
          )
        ) {
          setSelectedSlotId('');
        }

        if (
          selectedDate &&
          !nextSlots.some(
            (slot) =>
              toDateKey(
                slot.startsAt,
              ) === selectedDate,
          )
        ) {
          setSelectedDate('');
        }

        setStatus('idle');
      } catch (error) {
        console.error(
          'Erreur de chargement des disponibilités :',
          error,
        );

        setSlots([]);
        setSelectedDate('');
        setSelectedSlotId('');
        setStatus('idle');

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Impossible de charger les disponibilités.',
        );
      }
    }, [
      selectedDate,
      selectedSlotId,
    ]);

  useEffect(() => {
    if (!isOpen) return;

    void loadAvailability();

    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.body.style.overflow =
      'hidden';

    window.addEventListener(
      'keydown',
      handleEscape,
    );

    return () => {
      document.body.style.overflow =
        '';

      window.removeEventListener(
        'keydown',
        handleEscape,
      );
    };
  }, [
    handleClose,
    isOpen,
    loadAvailability,
  ]);

  const slotsByDate = useMemo(() => {
    const map = new Map<
      string,
      AvailabilitySlot[]
    >();

    for (const slot of slots) {
      const key = toDateKey(
        slot.startsAt,
      );

      const current =
        map.get(key) ?? [];

      current.push(slot);

      map.set(key, current);
    }

    return map;
  }, [slots]);

  const calendarDays = useMemo(
    () =>
      buildCalendarDays(
        displayedMonth.year,
        displayedMonth.month,
      ),
    [
      displayedMonth.year,
      displayedMonth.month,
    ],
  );

  const availableTimes = useMemo(
    () =>
      [
        ...(slotsByDate.get(
          selectedDate,
        ) ?? []),
      ].sort(
        (first, second) =>
          new Date(
            first.startsAt,
          ).getTime() -
          new Date(
            second.startsAt,
          ).getTime(),
      ),
    [selectedDate, slotsByDate],
  );

  const selectedSlot = useMemo(
    () =>
      slots.find(
        (slot) =>
          slot.id ===
          selectedSlotId,
      ) ?? null,
    [selectedSlotId, slots],
  );

  const serviceName =
    initialSelection?.service?.trim() ||
    'Prestation JKM NEEMA';

  const optionName =
    initialSelection?.option?.trim() ||
    '';

  const supplements =
    initialSelection?.supplements ?? [];

  const estimatedPrice =
    initialSelection?.price ?? null;

  const canContinueToInformation =
    Boolean(
      selectedDate &&
        selectedSlotId,
    );

  const canSubmit = Boolean(
    selectedSlotId &&
      customer.name.trim() &&
      customer.phone.trim() &&
      customer.email.trim(),
  );

  const updateCustomerField = <
    Key extends keyof CustomerFormData,
  >(
    key: Key,
    value: CustomerFormData[Key],
  ) => {
    setCustomer((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const changeMonth = (
    direction: -1 | 1,
  ) => {
    setDisplayedMonth((current) => {
      const next = new Date(
        current.year,
        current.month + direction,
        1,
      );

      return {
        year: next.getFullYear(),
        month: next.getMonth(),
      };
    });
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!canSubmit) {
      setErrorMessage(
        'Merci de remplir tous les champs obligatoires.',
      );

      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch(
        '/api/booking',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            slotId: selectedSlotId,

            customerName:
              customer.name.trim(),

            customerEmail:
              customer.email
                .trim()
                .toLowerCase(),

            customerPhone:
              customer.phone.trim(),

            // Instagram est facultatif.
            // Il est maintenant envoyé à
            // /api/booking.
            customerInstagram:
              customer.instagram.trim(),

            service: serviceName,

            optionName,

            supplements,

            estimatedPrice,

            customerMessage:
              customer.message.trim(),
          }),
        },
      );

      const responseText =
        await response.text();

      let result: BookingResponse;

      try {
        result = responseText
          ? (JSON.parse(
              responseText,
            ) as BookingResponse)
          : {
              success: false,

              message: `Réponse vide de l’API (${response.status}).`,
            };
      } catch (parseError) {
        console.error(
          'Réponse API non JSON :',
          {
            status:
              response.status,

            contentType:
              response.headers.get(
                'content-type',
              ),

            body: responseText.slice(
              0,
              500,
            ),

            parseError,
          },
        );

        throw new Error(
          `L’API de réservation a retourné une réponse invalide (${response.status}).`,
        );
      }

      if (
        !response.ok ||
        !result.success
      ) {
        if (
          response.status === 409 ||
          result.code ===
            'SLOT_UNAVAILABLE'
        ) {
          setSelectedSlotId('');
          setStep(1);

          await loadAvailability();

          throw new Error(
            'Ce créneau vient d’être réservé. Merci d’en choisir un autre.',
          );
        }

        throw new Error(
          result.message ||
            'Impossible de confirmer la réservation.',
        );
      }

      setBookingReference(
        result.booking?.id ?? '',
      );

      setStatus('success');
      setStep(3);
    } catch (error) {
      console.error(
        'Erreur de réservation :',
        error,
      );

      setStatus('idle');

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Une erreur est survenue.',
      );
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[150] overflow-y-auto bg-black/90 p-0 backdrop-blur-xl sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={handleClose}
    >
      <div
        className="mx-auto min-h-full w-full max-w-7xl border border-[#CDAE82]/20 bg-[#090706] shadow-[0_30px_100px_rgba(0,0,0,0.75)] sm:min-h-0 sm:rounded-xl"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div className="grid min-h-[790px] lg:grid-cols-[240px_1fr]">
          <aside className="relative hidden border-r border-[#CDAE82]/15 bg-[#0D0907] p-8 lg:block">
            <div>
              <p className="font-serif text-4xl tracking-[0.14em] text-[#CDAE82]">
                JKM
              </p>

              <p className="mt-2 text-xs uppercase tracking-[0.45em] text-[#CDAE82]">
                Neema
              </p>

              <p className="mt-2 text-[9px] uppercase tracking-[0.35em] text-[#6F6258]">
                Hair artist
              </p>
            </div>

            <div className="mt-14 space-y-8">
              {[
                {
                  number: 1,
                  title:
                    'Choisir un créneau',
                  subtitle:
                    'Date et horaire',
                },
                {
                  number: 2,
                  title:
                    'Vos informations',
                  subtitle: 'Coordonnées',
                },
                {
                  number: 3,
                  title: 'Confirmation',
                  subtitle:
                    'Validation finale',
                },
              ].map((item) => {
                const isActive =
                  step === item.number;

                const isDone =
                  step > item.number;

                return (
                  <div
                    key={item.number}
                    className="flex gap-4"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center border text-sm ${
                        isActive
                          ? 'border-[#CDAE82] bg-[#CDAE82] text-black'
                          : isDone
                            ? 'border-[#CDAE82] text-[#CDAE82]'
                            : 'border-[#4B4038] text-[#74665C]'
                      }`}
                    >
                      {isDone
                        ? '✓'
                        : item.number}
                    </div>

                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          isActive
                            ? 'text-[#DFC49C]'
                            : 'text-[#D8CEC2]'
                        }`}
                      >
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#6F6258]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="absolute bottom-8 left-8 right-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D8CEC2]">
                Réservation sécurisée
              </p>

              <p className="mt-2 text-[11px] leading-5 text-[#6F6258]">
                Vos informations restent
                privées et confidentielles.
              </p>
            </div>
          </aside>

          <main className="relative p-5 sm:p-8 lg:p-10">
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center border border-[#CDAE82]/20 bg-[#120D0A] text-xl text-[#F5F0E8] transition hover:bg-[#CDAE82] hover:text-black"
              aria-label="Fermer la réservation"
            >
              ✕
            </button>

            {status === 'success' ? (
              <div className="flex min-h-[690px] items-center justify-center">
                <div className="w-full max-w-xl text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center border border-[#CDAE82]/40 bg-[#CDAE82]/10 text-4xl text-[#DFC49C]">
                    ✓
                  </div>

                  <h2 className="mt-7 font-serif text-4xl text-[#F5F0E8]">
                    Votre rendez-vous est
                    confirmé
                  </h2>

                  <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#A99B90]">
                    Un e-mail de confirmation
                    vient de vous être envoyé.
                    L’adresse exacte vous sera
                    transmise automatiquement 24
                    heures avant le rendez-vous.
                  </p>

                  {selectedSlot && (
                    <div className="mt-8 border border-[#CDAE82]/15 bg-[#120D0A] p-6 text-left">
                      <div className="space-y-4 text-sm">
                        <div className="flex justify-between gap-5">
                          <span className="text-[#8F8176]">
                            Prestation
                          </span>

                          <span className="text-right text-[#F5F0E8]">
                            {serviceName}
                          </span>
                        </div>

                        <div className="flex justify-between gap-5">
                          <span className="text-[#8F8176]">
                            Date
                          </span>

                          <span className="text-right capitalize text-[#F5F0E8]">
                            {formatLongDate(
                              selectedSlot.startsAt,
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between gap-5">
                          <span className="text-[#8F8176]">
                            Horaire
                          </span>

                          <span className="text-[#F5F0E8]">
                            {formatTime(
                              selectedSlot.startsAt,
                            )}
                          </span>
                        </div>

                        {estimatedPrice !==
                          null && (
                          <div className="flex justify-between gap-5">
                            <span className="text-[#8F8176]">
                              Prix estimé
                            </span>

                            <span className="text-[#F5F0E8]">
                              {
                                estimatedPrice
                              }{' '}
                              €
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {bookingReference && (
                    <p className="mt-5 text-xs text-[#6F6258]">
                      Référence :{' '}
                      {bookingReference}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 w-full bg-[#CDAE82] px-5 py-4 text-sm font-bold uppercase tracking-[0.14em] text-black transition hover:bg-[#DFC49C]"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
                <section
                  className={
                    step === 2
                      ? 'hidden xl:block'
                      : 'block'
                  }
                >
                  <div className="pr-14">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#CDAE82]">
                      Réservation en ligne
                    </p>

                    <h2
                      id="booking-modal-title"
                      className="mt-3 font-serif text-3xl text-[#F5F0E8] sm:text-4xl"
                    >
                      Choisissez votre créneau
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-[#8F8176]">
                      Sélectionnez une date
                      disponible, puis l’horaire
                      qui vous convient.
                    </p>
                  </div>

                  <div className="mt-8 border border-[#CDAE82]/15 bg-[#120D0A] p-5 sm:p-6">
                    <div className="flex items-center justify-between border-b border-[#CDAE82]/15 pb-5">
                      <button
                        type="button"
                        onClick={() =>
                          changeMonth(-1)
                        }
                        className="flex h-10 w-10 items-center justify-center border border-[#CDAE82]/15 text-[#D9BE96] transition hover:bg-[#CDAE82] hover:text-black"
                        aria-label="Mois précédent"
                      >
                        ←
                      </button>

                      <div className="text-center">
                        <p className="text-[10px] uppercase tracking-[0.26em] text-[#8F8176]">
                          Calendrier
                        </p>

                        <p className="mt-1 font-serif text-2xl capitalize text-[#F5F0E8]">
                          {formatMonthLabel(
                            displayedMonth.year,
                            displayedMonth.month,
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          changeMonth(1)
                        }
                        className="flex h-10 w-10 items-center justify-center border border-[#CDAE82]/15 text-[#D9BE96] transition hover:bg-[#CDAE82] hover:text-black"
                        aria-label="Mois suivant"
                      >
                        →
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-7 gap-2 text-center">
                      {[
                        'L',
                        'M',
                        'M',
                        'J',
                        'V',
                        'S',
                        'D',
                      ].map(
                        (
                          label,
                          index,
                        ) => (
                          <div
                            key={`${label}-${index}`}
                            className="py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6F6258]"
                          >
                            {label}
                          </div>
                        ),
                      )}

                      {calendarDays.map(
                        (day, index) => {
                          if (!day) {
                            return (
                              <div
                                key={`empty-${index}`}
                              />
                            );
                          }

                          const daySlots =
                            slotsByDate.get(
                              day.dateKey,
                            ) ?? [];

                          const isAvailable =
                            daySlots.length > 0;

                          const isSelected =
                            selectedDate ===
                            day.dateKey;

                          return (
                            <button
                              key={
                                day.dateKey
                              }
                              type="button"
                              disabled={
                                !isAvailable
                              }
                              onClick={() => {
                                setSelectedDate(
                                  day.dateKey,
                                );

                                setSelectedSlotId(
                                  '',
                                );

                                setErrorMessage(
                                  '',
                                );
                              }}
                              className={`relative aspect-square border text-sm font-semibold transition ${
                                isSelected
                                  ? 'border-[#CDAE82] bg-[#CDAE82] text-black'
                                  : isAvailable
                                    ? 'border-[#CDAE82]/25 bg-[#0B0807] text-[#F5F0E8] hover:border-[#CDAE82]/70 hover:bg-[#CDAE82]/10'
                                    : 'cursor-not-allowed border-transparent text-[#433A34]'
                              }`}
                            >
                              {
                                day.dayNumber
                              }

                              {isAvailable &&
                                !isSelected && (
                                  <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 bg-[#CDAE82]" />
                                )}
                            </button>
                          );
                        },
                      )}
                    </div>

                    {status ===
                      'loading' && (
                      <p className="py-10 text-center text-sm text-[#8F8176]">
                        Chargement des
                        disponibilités…
                      </p>
                    )}

                    {status !==
                      'loading' &&
                      slots.length === 0 && (
                        <div className="py-10 text-center">
                          <p className="text-sm text-[#D8CEC2]">
                            Aucun créneau
                            disponible.
                          </p>

                          <p className="mt-2 text-xs text-[#6F6258]">
                            De nouvelles
                            disponibilités seront
                            ajoutées
                            prochainement.
                          </p>
                        </div>
                      )}

                    {selectedDate && (
                      <div className="mt-8 border-t border-[#CDAE82]/15 pt-6">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#CDAE82]">
                              Créneaux
                              disponibles
                            </p>

                            <p className="mt-2 text-sm capitalize text-[#A99B90]">
                              {availableTimes[0]
                                ? formatLongDate(
                                    availableTimes[0]
                                      .startsAt,
                                  )
                                : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              void loadAvailability()
                            }
                            disabled={
                              status ===
                              'loading'
                            }
                            className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#CDAE82] disabled:opacity-40"
                          >
                            Actualiser
                          </button>
                        </div>

                        <div className="mt-5 grid gap-3">
                          {availableTimes.map(
                            (slot) => {
                              const isSelected =
                                selectedSlotId ===
                                slot.id;

                              return (
                                <button
                                  key={
                                    slot.id
                                  }
                                  type="button"
                                  onClick={() => {
                                    setSelectedSlotId(
                                      slot.id,
                                    );

                                    setErrorMessage(
                                      '',
                                    );
                                  }}
                                  className={`flex items-center justify-between border px-5 py-4 text-left transition ${
                                    isSelected
                                      ? 'border-[#CDAE82] bg-[#CDAE82] text-black'
                                      : 'border-[#CDAE82]/20 bg-[#0B0807] text-[#F5F0E8] hover:border-[#CDAE82]/60'
                                  }`}
                                >
                                  <div>
                                    <p className="text-base font-semibold">
                                      {formatTime(
                                        slot.startsAt,
                                      )}
                                    </p>

                                    <p
                                      className={`mt-1 text-xs ${
                                        isSelected
                                          ? 'text-black/60'
                                          : 'text-[#6F6258]'
                                      }`}
                                    >
                                      Heure de
                                      début
                                    </p>
                                  </div>

                                  <span className="text-lg">
                                    {isSelected
                                      ? '✓'
                                      : '→'}
                                  </span>
                                </button>
                              );
                            },
                          )}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          !canContinueToInformation
                        ) {
                          setErrorMessage(
                            'Sélectionnez une date et un créneau avant de continuer.',
                          );

                          return;
                        }

                        setStep(2);
                        setErrorMessage('');

                        window.scrollTo({
                          top: 0,
                          behavior: 'smooth',
                        });
                      }}
                      disabled={
                        !canContinueToInformation
                      }
                      className="mt-7 w-full bg-[#CDAE82] px-5 py-4 text-sm font-bold uppercase tracking-[0.14em] text-black transition hover:bg-[#DFC49C] disabled:cursor-not-allowed disabled:opacity-40 xl:hidden"
                    >
                      Continuer →
                    </button>
                  </div>
                </section>

                <section
                  className={`border border-[#CDAE82]/15 bg-[#120D0A] p-5 sm:p-6 ${
                    step === 1
                      ? 'hidden xl:block'
                      : 'block'
                  }`}
                >
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setStep(1)
                      }
                      className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#CDAE82] xl:hidden"
                    >
                      ← Retour aux créneaux
                    </button>

                    <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#CDAE82]">
                      Étape 2
                    </p>

                    <h3 className="mt-3 font-serif text-3xl text-[#F5F0E8]">
                      Vos informations
                    </h3>

                    <p className="mt-2 text-sm text-[#8F8176]">
                      Merci de remplir tous les
                      champs obligatoires.
                    </p>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="mt-7 space-y-5"
                  >
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#D8CEC2]"
                      >
                        Nom complet *
                      </label>

                      <input
                        id="booking-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={
                          customer.name
                        }
                        onChange={(
                          event,
                        ) =>
                          updateCustomerField(
                            'name',
                            event.target
                              .value,
                          )
                        }
                        placeholder="Ex : Marie Dupont"
                        className="w-full border-x-0 border-t-0 border-b border-[#CDAE82]/25 bg-transparent px-0 py-4 text-sm text-[#F5F0E8] outline-none placeholder:text-[#574C44] focus:border-[#CDAE82]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#D8CEC2]"
                      >
                        Téléphone *
                      </label>

                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={
                          customer.phone
                        }
                        onChange={(
                          event,
                        ) =>
                          updateCustomerField(
                            'phone',
                            event.target
                              .value,
                          )
                        }
                        placeholder="Ex : 06 12 34 56 78"
                        className="w-full border-x-0 border-t-0 border-b border-[#CDAE82]/25 bg-transparent px-0 py-4 text-sm text-[#F5F0E8] outline-none placeholder:text-[#574C44] focus:border-[#CDAE82]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#D8CEC2]"
                      >
                        E-mail *
                      </label>

                      <input
                        id="booking-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={
                          customer.email
                        }
                        onChange={(
                          event,
                        ) =>
                          updateCustomerField(
                            'email',
                            event.target
                              .value,
                          )
                        }
                        placeholder="Ex : marie@email.com"
                        className="w-full border-x-0 border-t-0 border-b border-[#CDAE82]/25 bg-transparent px-0 py-4 text-sm text-[#F5F0E8] outline-none placeholder:text-[#574C44] focus:border-[#CDAE82]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-instagram"
                        className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#D8CEC2]"
                      >
                        Instagram

                        <span className="ml-1 font-normal text-[#6F6258]">
                          (obligatoire)
                        </span>
                      </label>

                      <input
                        id="booking-instagram"
                        type="text"
                        autoComplete="off"
                        value={
                          customer.instagram
                        }
                        onChange={(
                          event,
                        ) =>
                          updateCustomerField(
                            'instagram',
                            event.target
                              .value,
                          )
                        }
                        placeholder="Ex : @mariedupont"
                        className="w-full border-x-0 border-t-0 border-b border-[#CDAE82]/25 bg-transparent px-0 py-4 text-sm text-[#F5F0E8] outline-none placeholder:text-[#574C44] focus:border-[#CDAE82]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-message"
                        className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#D8CEC2]"
                      >
                        Message

                        <span className="ml-1 font-normal text-[#6F6258]">
                          (facultatif)
                        </span>
                      </label>

                      <textarea
                        id="booking-message"
                        rows={4}
                        value={
                          customer.message
                        }
                        onChange={(
                          event,
                        ) =>
                          updateCustomerField(
                            'message',
                            event.target
                              .value,
                          )
                        }
                        placeholder="Informations complémentaires…"
                        className="w-full resize-none border-x-0 border-t-0 border-b border-[#CDAE82]/25 bg-transparent px-0 py-4 text-sm text-[#F5F0E8] outline-none placeholder:text-[#574C44] focus:border-[#CDAE82]"
                      />
                    </div>

                    <div className="border border-[#CDAE82]/15 bg-[#0B0807] p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#F5F0E8]">
                          Votre réservation
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setStep(1)
                          }
                          className="text-xs font-semibold text-[#CDAE82] xl:hidden"
                        >
                          Modifier
                        </button>
                      </div>

                      <div className="mt-5 space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-[#8F8176]">
                            Prestation
                          </span>

                          <span className="text-right text-[#F5F0E8]">
                            {serviceName}
                          </span>
                        </div>

                        {optionName && (
                          <div className="flex justify-between gap-4">
                            <span className="text-[#8F8176]">
                              Option
                            </span>

                            <span className="text-right text-[#F5F0E8]">
                              {optionName}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between gap-4">
                          <span className="text-[#8F8176]">
                            Suppléments
                          </span>

                          <span className="text-right text-[#F5F0E8]">
                            {supplements.length >
                            0
                              ? supplements.join(
                                  ', ',
                                )
                              : 'Aucun'}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-[#8F8176]">
                            Date
                          </span>

                          <span className="text-right capitalize text-[#F5F0E8]">
                            {selectedSlot
                              ? formatLongDate(
                                  selectedSlot.startsAt,
                                )
                              : 'Non sélectionnée'}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-[#8F8176]">
                            Horaire
                          </span>

                          <span className="text-[#F5F0E8]">
                            {selectedSlot
                              ? formatTime(
                                  selectedSlot.startsAt,
                                )
                              : '—'}
                          </span>
                        </div>

                        {estimatedPrice !==
                          null && (
                          <div className="flex justify-between gap-4">
                            <span className="text-[#8F8176]">
                              Prix estimé
                            </span>

                            <span className="text-[#F5F0E8]">
                              {
                                estimatedPrice
                              }{' '}
                              €
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="border border-red-400/20 bg-red-400/10 px-4 py-4 text-sm leading-6 text-red-200"
                      >
                        {errorMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={
                        !canSubmit ||
                        status ===
                          'submitting'
                      }
                      className="w-full bg-[#CDAE82] px-5 py-4 text-sm font-bold uppercase tracking-[0.14em] text-black transition hover:bg-[#DFC49C] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {status ===
                      'submitting'
                        ? 'Confirmation en cours…'
                        : 'Confirmer ma réservation'}
                    </button>

                    <p className="text-center text-[11px] leading-5 text-[#6F6258]">
                      Vous recevrez un e-mail de
                      confirmation. L’adresse sera
                      envoyée automatiquement 24
                      heures avant le rendez-vous.
                    </p>
                  </form>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}