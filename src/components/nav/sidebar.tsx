"use client";

import { UserRound } from "lucide-react";
import { navItemsForRole } from "./nav-items";
import { AppSidebar } from "./app-sidebar";
import type { Role } from "@/generated/prisma/enums";

export function Sidebar({
  cabinetNom,
  medecin,
  role,
}: {
  cabinetNom: string;
  medecin: string;
  role: Role;
}) {
  return (
    <AppSidebar
      title={cabinetNom}
      subtitle={medecin}
      // « Mon compte » seulement dans la sidebar : en mobile, on y accède par l'avatar de la barre du haut.
      items={[...navItemsForRole(role), { href: "/account", label: "Mon compte", icon: UserRound }]}
      footer="Données chiffrées, propres à votre cabinet."
    />
  );
}
