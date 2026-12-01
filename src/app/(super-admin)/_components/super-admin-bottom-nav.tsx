"use client";

import { usePathname } from "next/navigation";
import { LayoutGrid, Building2, UserRound, ScrollText, DoorClosed } from "lucide-react";
import { BottomNavItem, BOTTOM_NAV_CLASS } from "@/components/nav/bottom-nav-item";

const ITEMS = [
  { href: "/super-admin/dashboard", label: "Accueil", icon: LayoutGrid },
  { href: "/super-admin/cabinets", label: "Cabinets", icon: Building2 },
  { href: "/super-admin/users", label: "Utilisateurs", icon: UserRound },
  { href: "/super-admin/audit", label: "Audit", icon: ScrollText },
  // Sur téléphone (5 places), « Demandes » remplace « Stockage », moins utile en mobilité.
  { href: "/super-admin/demandes", label: "Demandes", icon: DoorClosed },
];

export function SuperAdminBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className={BOTTOM_NAV_CLASS}
    >
      {ITEMS.map((item) => (
        <BottomNavItem
          key={item.href}
          href={item.href}
          icon={item.icon}
          label={item.label}
          active={pathname === item.href || pathname.startsWith(item.href + "/")}
        />
      ))}
    </nav>
  );
}
