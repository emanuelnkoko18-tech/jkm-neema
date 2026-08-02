import Link from "next/link";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";

type Customer = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  birthday: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  total_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_spent: number;
  first_booking_at: string | null;
  last_booking_created_at: string | null;
  last_service: string | null;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);
}

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default async function CustomersPage() {
  await requireAdmin();

  const supabase = supabaseAdmin;

  const { data, error } = await supabase
    .from("customers")
.select("*")
.limit(5)
    .select("*")
    .order("created_at", {
  ascending: false,
});

  if (error) {
    throw new Error(error.message);
  }

  const customers = (data ?? []) as Customer[];

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#CDAE82]">
            CRM
          </p>

          <h1 className="mt-3 text-4xl font-light">
            Clientes
          </h1>

          <p className="mt-2 text-white/50">
            Gérez toutes vos clientes depuis un seul endroit.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#111] px-6 py-5">
            <p className="text-xs uppercase tracking-wider text-white/40">
              Clientes
            </p>

            <p className="mt-2 text-3xl font-light">
              {customers.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111] px-6 py-5">
            <p className="text-xs uppercase tracking-wider text-white/40">
              Chiffre d'affaires
            </p>

            <p className="mt-2 text-3xl font-light">
              {formatPrice(
                customers.reduce(
                  (sum, customer) =>
                    sum + Number(customer.total_spent ?? 0),
                  0,
                ),
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#111]">
        <table className="w-full">
          <thead className="border-b border-white/10 bg-black/20">
            <tr className="text-left text-xs uppercase tracking-[0.15em] text-white/40">
              <th className="px-6 py-5">Cliente</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Réservations</th>
              <th>Terminées</th>
              <th>Total dépensé</th>
              <th>Dernière visite</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="border-b border-white/5 transition hover:bg-white/[0.03]"
              >
                <td className="px-6 py-5">
                  <div>
                    <p className="font-medium">
                      {customer.full_name}
                    </p>

                    {customer.last_service && (
                      <p className="mt-1 text-xs text-white/40">
                        Dernière prestation : {customer.last_service}
                      </p>
                    )}
                  </div>
                </td>

                <td className="text-white/70">
                  {customer.email ?? "-"}
                </td>

                <td className="text-white/70">
                  {customer.phone ?? "-"}
                </td>

                <td>
                  {customer.total_bookings}
                </td>

                <td>
                  {customer.completed_bookings}
                </td>

                <td className="font-medium text-[#CDAE82]">
                  {formatPrice(customer.total_spent)}
                </td>

                <td>
                  {formatDate(
                    customer.last_booking_created_at,
                  )}
                </td>

                <td className="pr-6 text-right">
                  <Link
                    href={`/admin/clientes/${customer.id}`}
                    className="font-medium text-[#CDAE82] transition hover:text-white"
                  >
                    Voir →
                  </Link>
                </td>
              </tr>
            ))}

            {customers.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-16 text-center text-white/40"
                >
                  Aucune cliente enregistrée.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}