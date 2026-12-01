"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek, encryptField } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { isObstetriqueEnabled } from "./queries";
import { grossesseInputSchema, type GrossesseInput } from "./schema";

function toDate(value: string): Date | null {
  return value ? new Date(value) : null;
}

async function requireObstetrique() {
  const session = await requireCabinetSession();
  // Données cliniques sensibles : réservées au médecin, comme les ordonnances et certificats.
  requireRole(session, ["MEDECIN"]);
  if (!(await isObstetriqueEnabled(session))) {
    throw new Error("Le module obstétrique n'est pas activé pour ce cabinet.");
  }
  return session;
}

export async function createGrossesse(patientId: string, input: GrossesseInput) {
  const session = await requireObstetrique();
  const data = grossesseInputSchema.parse(input);

  const patient = await scopedPatients(session.user.cabinetId).findById(patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const dek = await getCabinetDek(session.user.cabinetId);
  const grossesse = await prisma.grossesse.create({
    data: {
      patientId,
      dpa: toDate(data.dpa),
      dateAccouchement: toDate(data.dateAccouchement),
      data: encryptField(JSON.stringify(data.data), dek, session.user.cabinetId),
    },
  });

  await logAudit(session.user, "grossesse.create", "Grossesse", grossesse.id);
  revalidatePath(`/patients/${patientId}`);
  return { id: grossesse.id };
}

export async function updateGrossesse(id: string, input: GrossesseInput) {
  const session = await requireObstetrique();
  const data = grossesseInputSchema.parse(input);

  const existing = await prisma.grossesse.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId, deletedAt: null } },
  });
  if (!existing) throw new Error("Grossesse introuvable pour ce cabinet.");

  const dek = await getCabinetDek(session.user.cabinetId);
  await prisma.grossesse.update({
    where: { id },
    data: {
      dpa: toDate(data.dpa),
      dateAccouchement: toDate(data.dateAccouchement),
      data: encryptField(JSON.stringify(data.data), dek, session.user.cabinetId),
    },
  });

  await logAudit(session.user, "grossesse.update", "Grossesse", id);
  revalidatePath(`/patients/${existing.patientId}`);
}

export async function deleteGrossesse(id: string) {
  const session = await requireObstetrique();

  const existing = await prisma.grossesse.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId, deletedAt: null } },
  });
  if (!existing) throw new Error("Grossesse introuvable pour ce cabinet.");

  await prisma.grossesse.delete({ where: { id } });

  await logAudit(session.user, "grossesse.delete", "Grossesse", id);
  revalidatePath(`/patients/${existing.patientId}`);
}
