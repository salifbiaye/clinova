"use client";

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
      items={navItemsForRole(role)}
      footer="Données chiffrées, propres à votre cabinet."
    />
  );
}
