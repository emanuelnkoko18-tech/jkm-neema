"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  CircleCheckBig,
  LoaderCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";

type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

interface BookingStatusActionsProps {
  bookingId: string;
  currentStatus: string | null;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

const confirmationMessages: Record<BookingStatus, string> = {
  pending: "Remettre cette réservation en attente ?",
  confirmed: "Confirmer définitivement ce rendez-vous ?",
  cancelled: "Annuler définitivement ce rendez-vous ?",
  completed: "Marquer ce rendez-vous comme terminé ?",
};

export default function BookingStatusActions({
  bookingId,
  currentStatus,
}: BookingStatusActionsProps) {
  const router = useRouter();

  const [loadingStatus, setLoadingStatus] =
    useState<BookingStatus | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const updateStatus = async (status: BookingStatus) => {
    const userConfirmed = window.confirm(
      confirmationMessages[status],
    );

    if (!userConfirmed) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setLoadingStatus(status);

    try {
      const response = await fetch(
        `/api/admin/bookings/${bookingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const responseText = await response.text();

      let result: ApiResponse = {};

      if (responseText) {
        try {
          result = JSON.parse(responseText) as ApiResponse;
        } catch {
          throw new Error(
            "La réponse envoyée par le serveur est invalide.",
          );
        }
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ??
            "Impossible de modifier le statut de la réservation.",
        );
      }

      setSuccessMessage(
        result.message ??
          "Le statut de la réservation a bien été modifié.",
      );

      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant la modification.",
      );
    } finally {
      setLoadingStatus(null);
    }
  };

  const isLoading = loadingStatus !== null;

  const buttonIsLoading = (status: BookingStatus) =>
    loadingStatus === status;

  return (
    <div>
      <div className="grid gap-3">
        {currentStatus !== "confirmed" && (
          <button
            type="button"
            onClick={() => updateStatus("confirmed")}
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {buttonIsLoading("confirmed") ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <CheckCircle2 size={18} />
            )}

            Confirmer
          </button>
        )}

        {currentStatus !== "completed" && (
          <button
            type="button"
            onClick={() => updateStatus("completed")}
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#c8a97e] px-5 text-sm font-semibold text-black transition hover:bg-[#dec29c] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {buttonIsLoading("completed") ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <CircleCheckBig size={18} />
            )}

            Terminer
          </button>
        )}

        {currentStatus !== "cancelled" && (
          <button
            type="button"
            onClick={() => updateStatus("cancelled")}
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {buttonIsLoading("cancelled") ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <XCircle size={18} />
            )}

            Annuler
          </button>
        )}

        {currentStatus !== "pending" && (
          <button
            type="button"
            onClick={() => updateStatus("pending")}
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-white/65 transition hover:border-[#c8a97e]/40 hover:text-[#c8a97e] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {buttonIsLoading("pending") ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <RotateCcw size={18} />
            )}

            Remettre en attente
          </button>
        )}
      </div>

      {successMessage && (
        <p className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {successMessage}
        </p>
      )}

      {errorMessage && (
        <p className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {errorMessage}
        </p>
      )}
    </div>
  );
}