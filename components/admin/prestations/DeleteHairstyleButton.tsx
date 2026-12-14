"use client";

import { useState, useTransition } from "react";

import { deleteHairstyle } from "@/app/admin/prestations/actions";

type DeleteHairstyleButtonProps = {
  id: string;
  name: string;
};

export default function DeleteHairstyleButton({
  id,
  name,
}: DeleteHairstyleButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    const confirmed = window.confirm(
      `Veux-tu vraiment supprimer définitivement la prestation « ${name} » ?\n\nSes tarifs et ses suppléments seront également supprimés.`,
    );

    if (!confirmed) return;

    setError("");

    startTransition(async () => {
      try {
        await deleteHairstyle(id);
      } catch {
        setError("La suppression a échoué. Réessaie.");
      }
    });
  }

  return (
    <div className="flex-1">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="inline-flex min-h-11 w-full items-center justify-center border border-red-500/30 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-red-300 transition hover:border-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Suppression..." : "Supprimer"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}