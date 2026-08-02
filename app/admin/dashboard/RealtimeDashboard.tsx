"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import type {
  RealtimePostgresChangesPayload,
} from "@supabase/supabase-js";

import { supabaseBrowser } from "@/lib/supabase-browser";

type BookingRealtimeRow = {
  id?: string;
  customer_name?: string;
  service?: string;
  status?: string;
};

type NotificationData = {
  id: string;
  title: string;
  message: string;
};

const REFRESH_DELAY = 5000;
const NOTIFICATION_DURATION = 7000;

function createNotification(
  eventType: "INSERT" | "UPDATE" | "DELETE",
  row: BookingRealtimeRow,
): NotificationData {
  const customerName =
    row.customer_name?.trim() || "Une cliente";

  const service =
    row.service?.trim() || "une prestation";

  if (eventType === "INSERT") {
    return {
      id: crypto.randomUUID(),
      title: "Nouvelle réservation",
      message: `${customerName} vient de réserver ${service}.`,
    };
  }

  if (eventType === "UPDATE") {
    return {
      id: crypto.randomUUID(),
      title: "Réservation mise à jour",
      message: `La réservation de ${customerName} a été modifiée.`,
    };
  }

  return {
    id: crypto.randomUUID(),
    title: "Réservation supprimée",
    message: "Une réservation vient d’être supprimée.",
  };
}

export default function RealtimeDashboard() {
  const router = useRouter();

  const refreshTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  const notificationTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  const [notification, setNotification] =
    useState<NotificationData | null>(null);

  const [connectionStatus, setConnectionStatus] =
    useState<
      "connecting" | "connected" | "disconnected"
    >("connecting");

  useEffect(() => {
    function scheduleRefresh() {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }

      refreshTimeoutRef.current = setTimeout(() => {
        router.refresh();
      }, 400);
    }

    function displayNotification(
      eventType: "INSERT" | "UPDATE" | "DELETE",
      row: BookingRealtimeRow,
    ) {
      const nextNotification =
        createNotification(eventType, row);

      setNotification(nextNotification);

      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }

      notificationTimeoutRef.current = setTimeout(() => {
        setNotification(null);
      }, NOTIFICATION_DURATION);
    }

    function handleChange(
      payload: RealtimePostgresChangesPayload<
        BookingRealtimeRow
      >,
    ) {
      const eventType = payload.eventType;

      const row =
        eventType === "DELETE"
          ? payload.old
          : payload.new;

      displayNotification(
        eventType,
        row as BookingRealtimeRow,
      );

      scheduleRefresh();
    }

    const channel = supabaseBrowser
      .channel("admin-dashboard-bookings")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        handleChange,
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setConnectionStatus("connected");
          return;
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setConnectionStatus("disconnected");
          return;
        }

        setConnectionStatus("connecting");
      });

    const safetyRefresh = setInterval(() => {
      router.refresh();
    }, REFRESH_DELAY * 12);

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }

      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }

      clearInterval(safetyRefresh);

      void supabaseBrowser.removeChannel(channel);
    };
  }, [router]);

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[70]">
        <div className="flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111]/95 px-3 py-2 shadow-2xl backdrop-blur-xl">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connectionStatus === "connected"
                ? "bg-emerald-400"
                : connectionStatus === "connecting"
                  ? "animate-pulse bg-amber-400"
                  : "bg-red-400"
            }`}
          />

          <span className="text-xs font-medium text-zinc-400">
            {connectionStatus === "connected"
              ? "Temps réel actif"
              : connectionStatus === "connecting"
                ? "Connexion…"
                : "Temps réel déconnecté"}
          </span>
        </div>
      </div>

      {notification ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-5 z-[80] w-[calc(100%-2.5rem)] max-w-sm animate-[dashboardNotification_300ms_ease-out] rounded-2xl border border-[#C9A27E]/50 bg-[#111111]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C9A27E] text-lg font-bold text-black">
              !
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">
                {notification.title}
              </p>

              <p className="mt-1 text-sm leading-6 text-zinc-400">
                {notification.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotification(null)}
              aria-label="Fermer la notification"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white/5 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}