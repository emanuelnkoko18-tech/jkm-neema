import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const adminEmail =
    process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

  const userEmail =
    user?.email
      ?.trim()
      .toLowerCase();

  if (error) {
    console.error(
      "Erreur vérification utilisateur admin :",
      error.message,
    );

    redirect("/admin/login");
  }

  if (!user) {
    redirect("/admin/login");
  }

  if (!adminEmail) {
    console.error(
      "ADMIN_EMAIL n'est pas configuré.",
    );

    redirect("/admin/login");
  }

  if (userEmail !== adminEmail) {
    redirect("/admin/login");
  }

  return user;
}