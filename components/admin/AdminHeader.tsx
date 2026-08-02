"use client";

import { Bell, Menu, Search } from "lucide-react";

interface AdminHeaderProps {
  onOpenSidebar: () => void;
}

export default function AdminHeader({
  onOpenSidebar,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d0d0d]/90 backdrop-blur-xl">
      <div className="flex min-h-20 items-center justify-between gap-4 px-5 sm:px-7 lg:px-10">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Ouvrir le menu"
            className="rounded-xl border border-white/10 p-2.5 text-white transition hover:border-[#c8a97e] hover:text-[#c8a97e] lg:hidden"
          >
            <Menu size={21} />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm text-white/45">
              Espace administrateur
            </p>

            <h2 className="truncate text-lg font-semibold text-white">
              Gestion JKM NEEMA
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="hidden min-w-[260px] items-center gap-3 rounded-2xl border border-white/10 bg-[#161616] px-4 py-3 text-white/50 transition focus-within:border-[#c8a97e]/70 md:flex">
            <Search size={18} />

            <input
              type="search"
              placeholder="Rechercher..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
            />
          </label>

          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-2xl border border-white/10 bg-[#161616] p-3 text-white transition hover:border-[#c8a97e] hover:text-[#c8a97e]"
          >
            <Bell size={20} />

            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#c8a97e]" />
          </button>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c8a97e] text-sm font-bold text-black">
              JN
            </div>

            <div className="hidden xl:block">
              <p className="text-sm font-medium text-white">Neema</p>
              <p className="text-xs text-white/45">Administratrice</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}