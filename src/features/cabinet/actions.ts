"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { cabinetSchema, type CabinetInput } from "./schema";

export async function updateCabinetSettings(input: CabinetInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = cabinetSchema.parse(input);

  await prisma.cabinet.update({
    where: { id: session.user.cabinetId },
    data: {
      nom: data.nom,
      medecin: data.medecin,
      specialite: data.specialite,
      adresse: data.adresse || "",
      ville: data.ville,
      telephone: data.telephone || "",
      ordreNum: data.ordreNum || null,
      autorisationNum: data.autorisationNum || null,
      moduleObstetrique: data.moduleObstetrique,
    },
  });

  await logAudit(session.user, "cabinet.update", "Cabinet", session.user.cabinetId);
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/patients", "layout");
}
