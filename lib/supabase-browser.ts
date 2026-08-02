import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL;

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl) {
  throw new Error(
    "La variable NEXT_PUBLIC_SUPABASE_URL est manquante.",
  );
}

if (!supabaseAnonKey) {
  throw new Error(
    "La clé publique Supabase est manquante.",
  );
}

export const supabaseBrowser = createClient(
  supabaseUrl,
  supabaseAnonKey,
);