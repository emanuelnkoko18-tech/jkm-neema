import Link from "next/link";
import type { ReactNode } from "react";

const navigationItems = [
  {
    label: "Tableau de bord",
    href: "/admin",
  },
  {
    label: "Réservations",
    href: "/admin/reservations",
  },
  {
    label: "Disponibilités",
    href: "/admin/disponibilites",
  },
  {
    label: "Clientes",
    href: "/admin/clientes",
  },
  {
    label: "Prestations",
    href: "/admin/prestations",
  },
  {
    label: "Lookbook",
    href: "/admin/lookbook",
  },
  {
    label: "Avis",
    href: "/admin/avis",
  },
  {
    label: "Salon",
    href: "/admin/salon",
  },
];

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F7F1E8]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0d0d0d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <Link
            href="/admin"
            className="group w-fit"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#CDAE82]">
              JKM NEEMA
            </p>

            <p className="mt-2 text-lg font-light text-white transition group-hover:text-[#E9D1AE]">
              Espace administrateur
            </p>
          </Link>

          <nav
            aria-label="Navigation administrateur"
            className="flex flex-wrap gap-3"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/65 transition hover:border-[#CDAE82]/60 hover:bg-[#CDAE82]/10 hover:text-[#E9D1AE]"
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/"
              className="rounded-xl border border-[#CDAE82]/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#E9D1AE] transition hover:bg-[#CDAE82] hover:text-black"
            >
              Voir le site
            </Link>
          </nav>
        </div>
      </header>

      {children}
    </div>
  );
}