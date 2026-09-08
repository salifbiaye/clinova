"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek, encryptField } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { certificatSchema, type CertificatInput } from "./schema";

export async function createCertificat(input: CertificatInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = certificatSchema.parse(input);

  const patient = await scopedPatients(session.user.cabinetId).findById(data.patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const dek = await getCabinetDek(session.user.cabinetId);
  const certificat = await prisma.certificat.create({
    data: {
      patientId: data.patientId,
      medecinId: session.user.id,
      date: new Date(data.date),
      type: data.type,
      texte: encryptField(data.texte, dek, session.user.cabinetId),
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
    },
  });

  await logAudit(session.user, "certificat.create", "Certificat", certificat.id);
  revalidatePath("/certificats");
  revalidatePath(`/patients/${data.patientId}`);
  return certificat;
}
