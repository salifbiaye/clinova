"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Building2, UserRound, ScrollText, HardDrive } from "lucide-react";

const ITEMS = [
  { href: "/super-admin/dashboard", label: "Accueil", icon: LayoutGrid },
  { href: "/super-admin/cabinets", label: "Cabinets", icon: Building2 },
  { href: "/super-admin/users", label: "Utilisateurs", icon: UserRound },
  { href: "/super-admin/audit", label: "Audit", icon: ScrollText },
  { href: "/super-admin/storage", label: "Stockage", icon: HardDrive },
];

export function SuperAdminBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-card/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors duration-200 ${
              active ? "text-pine font-semibold" : "text-ink-400"
            }`}
          >
            <Icon size={20} strokeWidth={active ? 2.4 : 2} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
