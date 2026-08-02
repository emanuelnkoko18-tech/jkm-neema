"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Clock3,
  House,
  Scissors,
  Settings,
  Users,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: House,
  },
  {
    label: "Réservations",
    href: "/admin/reservations",
    icon: CalendarDays,
  },
  {
    label: "Clientes",
    href: "/admin/clientes",
    icon: Users,
  },
  {
    label: "Disponibilités",
    href: "/admin/disponibilites",
    icon: Clock3,
  },
  {
    label: "Prestations",
    href: "/admin/prestations",
    icon: Scissors,
  },
  {
    label: "Paramètres du salon",
    href: "/admin/salon",
    icon: Settings,
  },
];

export default function AdminSidebar({
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isItemActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  return (
    <>
      {isOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[285px] flex-col border-r border-white/10 bg-[#0d0d0d] transition-transform duration-300 lg:translate-x-0 ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-24 items-center justify-between border-b border-white/10 px-7">
          <Link
            href="/admin"
            onClick={onClose}
          >
            <p className="text-xs uppercase tracking-[0.45em] text-[#c8a97e]">
              Administration
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-[0.18em] text-white">
              JKM NEEMA
            </h1>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="rounded-full border border-white/10 p-2 text-white transition hover:border-[#c8a97e] hover:text-[#c8a97e] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-8">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(
              item.href,
            );

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center gap-4 rounded-2xl px-4 py-3.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#c8a97e] text-black"
                    : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon
                  size={20}
                  className={
                    isActive
                      ? "text-black"
                      : "text-[#c8a97e] transition group-hover:text-white"
                  }
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="rounded-2xl border border-white/10 bg-[#161616] p-4">
            <p className="text-sm font-medium text-white">
              JKM NEEMA
            </p>

            <p className="mt-1 text-xs leading-5 text-white/45">
              Espace professionnel de gestion
              des rendez-vous.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}