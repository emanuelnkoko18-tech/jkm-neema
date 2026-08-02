import { createClient } from "@/lib/supabase/server";

export default async function AdminAccount() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="text-right">
        <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
          Compte administrateur
        </p>
        <p className="mt-1 text-xs text-[#E9D1AE]">{user.email}</p>
      </div>

      <form action="/admin/logout" method="post">
        <button
          type="submit"
          className="border border-red-500/30 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-red-300 transition hover:bg-red-500/10"
        >
          Déconnexion
        </button>
      </form>
    </div>
  );
}
