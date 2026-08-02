"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        throw new Error("Adresse e-mail ou mot de passe incorrect.");
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de vous connecter.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <div>
        <label
          htmlFor="admin-email"
          className="mb-2 block text-xs uppercase tracking-[0.16em] text-white/55"
        >
          Adresse e-mail
        </label>

        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-12 w-full border border-white/15 bg-black/40 px-4 text-white outline-none transition focus:border-[#CDAE82]"
          placeholder="admin@jkmneema.fr"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-xs uppercase tracking-[0.16em] text-white/55"
        >
          Mot de passe
        </label>

        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="min-h-12 w-full border border-white/15 bg-black/40 px-4 text-white outline-none transition focus:border-[#CDAE82]"
          placeholder="••••••••••••"
        />
      </div>

      {errorMessage && (
        <p className="border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="min-h-12 w-full bg-[#CDAE82] px-5 text-xs font-bold uppercase tracking-[0.18em] text-black transition hover:bg-[#E1C49C] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
