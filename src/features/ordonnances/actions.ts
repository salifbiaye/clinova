"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek, encryptField } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { ordonnanceSchema, type OrdonnanceInput } from "./schema";

export async function createOrdonnance(input: OrdonnanceInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = ordonnanceSchema.parse(input);

  const patient = await scopedPatients(session.user.cabinetId).findById(data.patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const dek = await getCabinetDek(session.user.cabinetId);
  const ordonnance = await prisma.ordonnance.create({
    data: {
      patientId: data.patientId,
      medecinId: session.user.id,
      date: new Date(data.date),
      medicaments: encryptField(JSON.stringify(data.medicaments), dek, session.user.cabinetId),
    },
  });

  await logAudit(session.user, "ordonnance.create", "Ordonnance", ordonnance.id);
  revalidatePath("/ordonnances");
  revalidatePath(`/patients/${data.patientId}`);
  return ordonnance;
}
