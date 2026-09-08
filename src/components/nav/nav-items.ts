import type { LucideIcon } from "lucide-react";
import { LayoutGrid, Users, CalendarDays, FileText, Stamp, Settings } from "lucide-react";
import type { Role } from "@/generated/prisma/enums";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutGrid },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/ordonnances", label: "Ordonnances", icon: FileText },
  { href: "/certificats", label: "Certificats", icon: Stamp },
  { href: "/settings", label: "Cabinet", icon: Settings, roles: ["MEDECIN"] },
];

export function navItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role));
}
