"use client";

import { LayoutGrid, Building2, UserRound, ScrollText, HardDrive, DoorClosed } from "lucide-react";
import { AppSidebar } from "@/components/nav/app-sidebar";

const ITEMS = [
  { href: "/super-admin/dashboard", label: "Tableau de bord", icon: LayoutGrid },
  { href: "/super-admin/cabinets", label: "Cabinets", icon: Building2 },
  { href: "/super-admin/users", label: "Utilisateurs", icon: UserRound },
  { href: "/super-admin/demandes", label: "Demandes", icon: DoorClosed },
  { href: "/super-admin/audit", label: "Journal d'audit", icon: ScrollText },
  { href: "/super-admin/storage", label: "Stockage", icon: HardDrive },
];

export function SuperAdminSidebar() {
  return (
    <AppSidebar
      title="ObstetiCare"
      subtitle="Super administration"
      items={ITEMS}
      footer="Vue globale, lecture seule sur les cabinets."
    />
  );
}
