"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  CircleCheckBig,
  Eye,
  LoaderCircle,
  Mail,
  Phone,
  Search,
  XCircle,
} from "lucide-react";

import type {
  ReservationItem,
  ReservationStatus,
} from "./types";

type StatusFilter = "all" | ReservationStatus;

interface ReservationsManagerProps {
  initialReservations: ReservationItem[];
}

const statusLabels: Record<ReservationStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  completed: "Terminée",
  cancelled: "Annulée",
};

const statusClasses: Record<ReservationStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  confirmed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  completed: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  cancelled: "border-red-500/30 bg-red-500/10 text-red-300",
};

function formatDate(value: string | null) {
  if (!value) {
    return "Date inconnue";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date inconnue";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string | null) {
  if (!value) {
    return "--:--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatPrice(value: number | null) {
  if (value === null) {
    return "Prix à confirmer";
  }

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export default function ReservationsManager({
  initialReservations,
}: ReservationsManagerProps) {
  const [reservations, setReservations] =
    useState<ReservationItem[]>(initialReservations);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const filteredReservations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return reservations.filter((reservation) => {
      const matchesStatus =
        statusFilter === "all" ||
        reservation.status === statusFilter;

      const searchableText = [
        reservation.customerName,
        reservation.customerEmail,
        reservation.customerPhone,
        reservation.service,
        reservation.optionName ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        normalizedSearch.length === 0 ||
        searchableText.includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [reservations, search, statusFilter]);

  async function updateReservationStatus(
    reservationId: string,
    status: ReservationStatus,
  ) {
    setLoadingId(reservationId);
    setFeedback(null);

    try {
      const response = await fetch(
        `/api/admin/bookings/${reservationId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ??
            "Impossible de modifier cette réservation.",
        );
      }

      setReservations((currentReservations) =>
        currentReservations.map((reservation) =>
          reservation.id === reservationId
            ? {
                ...reservation,
                status,
              }
            : reservation,
        ),
      );

      setFeedback({
        type: "success",
        message: "Le statut a bien été mis à jour.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Une erreur est survenue.",
      });
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <section>
      <div className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.02] p-4 md:grid-cols-[1fr_auto]">
        <label className="flex min-h-12 items-center gap-3 border border-white/10 bg-black/30 px-4 focus-within:border-[#CDAE82]/60">
          <Search size={17} className="text-white/35" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une cliente ou une prestation"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30"
          />
        </label>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          className="min-h-12 border border-white/10 bg-[#111] px-4 text-sm text-white outline-none"
        >
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmées</option>
          <option value="completed">Terminées</option>
          <option value="cancelled">Annulées</option>
        </select>
      </div>

      {feedback && (
        <div
          className={`mt-4 border p-4 text-sm ${
            feedback.type === "error"
              ? "border-red-500/30 bg-red-500/10 text-red-200"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {filteredReservations.length === 0 ? (
          <div className="rounded-3xl border border-white/10 px-6 py-16 text-center">
            <p className="text-lg text-white">
              Aucune réservation trouvée
            </p>

            <p className="mt-2 text-sm text-white/40">
              Modifie ta recherche ou ton filtre.
            </p>
          </div>
        ) : (
          filteredReservations.map((reservation) => {
            const isLoading = loadingId === reservation.id;

            return (
              <article
                key={reservation.id}
                className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6"
              >
                <div className="grid gap-6 lg:grid-cols-[170px_1fr_auto]">
                  <div>
                    <p className="text-sm capitalize text-[#E9D1AE]">
                      {formatDate(reservation.startsAt)}
                    </p>

                    <p className="mt-2 text-3xl font-light text-white">
                      {formatTime(reservation.startsAt)}
                    </p>

                    {reservation.endsAt && (
                      <p className="mt-1 text-xs text-white/35">
                        Jusqu’à {formatTime(reservation.endsAt)}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-medium text-white">
                        {reservation.customerName}
                      </h2>

                      <span
                        className={`border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                          statusClasses[reservation.status]
                        }`}
                      >
                        {statusLabels[reservation.status]}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-white/75">
                      {reservation.service}
                      {reservation.optionName
                        ? ` · ${reservation.optionName}`
                        : ""}
                    </p>

                    {reservation.supplements.length > 0 && (
                      <p className="mt-2 text-xs text-white/45">
                        Suppléments :{" "}
                        {reservation.supplements.join(", ")}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/45">
                      {reservation.customerPhone && (
                        <a
                          href={`tel:${reservation.customerPhone}`}
                          className="inline-flex items-center gap-2 hover:text-[#CDAE82]"
                        >
                          <Phone size={13} />
                          {reservation.customerPhone}
                        </a>
                      )}

                      {reservation.customerEmail && (
                        <a
                          href={`mailto:${reservation.customerEmail}`}
                          className="inline-flex items-center gap-2 hover:text-[#CDAE82]"
                        >
                          <Mail size={13} />
                          {reservation.customerEmail}
                        </a>
                      )}
                    </div>

                    {reservation.customerMessage && (
                      <p className="mt-4 border-l border-[#CDAE82]/40 pl-4 text-sm italic leading-6 text-white/50">
                        {reservation.customerMessage}
                      </p>
                    )}
                  </div>

                  <div className="lg:min-w-[290px] lg:text-right">
                    <p className="text-lg text-[#E9D1AE]">
                      {formatPrice(reservation.estimatedPrice)}
                    </p>

                    <Link
                      href={`/admin/reservations/${reservation.id}`}
                      className="mt-4 inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:border-[#CDAE82]/50 hover:text-[#CDAE82]"
                    >
                      <Eye size={14} />
                      Voir
                    </Link>

                    <div className="mt-5 flex flex-wrap gap-2 lg:justify-end">
                      {reservation.status !== "confirmed" && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            updateReservationStatus(
                              reservation.id,
                              "confirmed",
                            )
                          }
                          className="inline-flex items-center gap-2 border border-emerald-500/40 px-3 py-2 text-[10px] font-semibold uppercase text-emerald-300 disabled:opacity-40"
                        >
                          {isLoading ? (
                            <LoaderCircle
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}
                          Confirmer
                        </button>
                      )}

                      {reservation.status !== "completed" && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            updateReservationStatus(
                              reservation.id,
                              "completed",
                            )
                          }
                          className="inline-flex items-center gap-2 border border-blue-500/40 px-3 py-2 text-[10px] font-semibold uppercase text-blue-300 disabled:opacity-40"
                        >
                          <CircleCheckBig size={14} />
                          Terminer
                        </button>
                      )}

                      {reservation.status !== "cancelled" && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            updateReservationStatus(
                              reservation.id,
                              "cancelled",
                            )
                          }
                          className="inline-flex items-center gap-2 border border-red-500/40 px-3 py-2 text-[10px] font-semibold uppercase text-red-300 disabled:opacity-40"
                        >
                          <XCircle size={14} />
                          Annuler
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}