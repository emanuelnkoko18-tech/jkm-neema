import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export default async function AdminLoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (
    user?.email &&
    adminEmail &&
    user.email.trim().toLowerCase() === adminEmail
  ) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 py-12 text-[#F7F1E8]">
      <section className="w-full max-w-md border border-white/10 bg-[#111] p-7 sm:p-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#CDAE82]">
          JKM NEEMA
        </p>

        <h1 className="mt-4 text-3xl font-light">Connexion administrateur</h1>

        <p className="mt-3 text-sm leading-6 text-white/50">
          Connecte-toi pour gérer les réservations et les disponibilités.
        </p>

        <LoginForm />
      </section>
    </main>
  );
}
