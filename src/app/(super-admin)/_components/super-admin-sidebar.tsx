"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Building2,
  UserRound,
  ScrollText,
  HardDrive,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useSidebarCollapsed } from "@/lib/use-sidebar-collapsed";

const ITEMS = [
  { href: "/super-admin/dashboard", label: "Tableau de bord", icon: LayoutGrid },
  { href: "/super-admin/cabinets", label: "Cabinets", icon: Building2 },
  { href: "/super-admin/users", label: "Utilisateurs", icon: UserRound },
  { href: "/super-admin/audit", label: "Journal d'audit", icon: ScrollText },
  { href: "/super-admin/storage", label: "Stockage", icon: HardDrive },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();
  const [collapsed, toggle] = useSidebarCollapsed();

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col gap-1 bg-pine py-6 transition-[width] duration-200 md:flex ${
        collapsed ? "w-[68px] px-2.5" : "w-60 px-4"
      }`}
    >
      <div className={`flex items-start pb-6 ${collapsed ? "justify-center px-0" : "justify-between px-2"}`}>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate font-display text-xl font-semibold text-[#F5F1E4]">Clinova</div>
            <div className="mt-1 truncate text-[13px] text-[#B9C7BA]">Super administration</div>
          </div>
        )}
        <button
          onClick={toggle}
          aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
          title={collapsed ? "Déplier le menu" : "Replier le menu"}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#CFD9CD] transition-colors duration-200 hover:bg-white/8"
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>
      {ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 rounded-lg py-2.5 text-[14.5px] transition-colors duration-200 ${
              collapsed ? "justify-center px-0" : "px-3"
            } ${
              active
                ? "bg-white/15 font-semibold text-[#FFFDF7]"
                : "font-medium text-[#CFD9CD] hover:bg-white/8"
            }`}
          >
            <Icon size={17} strokeWidth={2} className="shrink-0" />
            {!collapsed && item.label}
          </Link>
        );
      })}
      {!collapsed && (
        <div className="mt-auto px-3 text-[11px] leading-relaxed text-[#8FA290]">
          Vue globale, lecture seule sur les cabinets.
        </div>
      )}
    </aside>
  );
}
