"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { cliniqueSchema, type CliniqueInput } from "./schema";

function revalidate() {
  revalidatePath("/settings");
  revalidatePath("/patients");
}

export async function createClinique(input: CliniqueInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = cliniqueSchema.parse(input);

  const clinique = await prisma.clinique.create({
    data: { cabinetId: session.user.cabinetId, nom: data.nom, couleur: data.couleur },
  });

  await logAudit(session.user, "clinique.create", "Clinique", clinique.id);
  revalidate();
}

export async function updateClinique(id: string, input: CliniqueInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = cliniqueSchema.parse(input);

  const existing = await prisma.clinique.findFirst({ where: { id, cabinetId: session.user.cabinetId } });
  if (!existing) throw new Error("Clinique introuvable pour ce cabinet.");

  await prisma.clinique.update({ where: { id }, data: { nom: data.nom, couleur: data.couleur } });

  await logAudit(session.user, "clinique.update", "Clinique", id);
  revalidate();
}

/** Les patients rattachés ne sont pas supprimés : ils repassent simplement "sans clinique". */
export async function deleteClinique(id: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);

  const existing = await prisma.clinique.findFirst({ where: { id, cabinetId: session.user.cabinetId } });
  if (!existing) throw new Error("Clinique introuvable pour ce cabinet.");

  await prisma.clinique.delete({ where: { id } });

  await logAudit(session.user, "clinique.delete", "Clinique", id);
  revalidate();
}
