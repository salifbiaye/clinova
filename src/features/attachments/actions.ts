"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { saveEncryptedAttachment, deleteAttachmentFile } from "@/lib/storage/attachments";
import { ALLOWED_ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES } from "./schema";

export async function uploadAttachment(patientId: string, formData: FormData) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);

  const patient = await scopedPatients(session.user.cabinetId).findById(patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("Fichier manquant.");
  if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) throw new Error("Type de fichier non autorisé.");
  if (file.size > MAX_ATTACHMENT_BYTES) throw new Error("Fichier trop volumineux (10 Mo maximum).");

  const buffer = Buffer.from(await file.arrayBuffer());
  const dek = await getCabinetDek(session.user.cabinetId);
  const cheminFichier = await saveEncryptedAttachment(session.user.cabinetId, dek, buffer);

  const attachment = await prisma.patientAttachment.create({
    data: {
      patientId,
      uploadedById: session.user.id,
      nom: file.name.slice(0, 200),
      mimeType: file.type,
      tailleOctets: file.size,
      cheminFichier,
    },
  });

  await logAudit(session.user, "attachment.create", "PatientAttachment", attachment.id);
  revalidatePath(`/patients/${patientId}`);
  return { id: attachment.id, nom: attachment.nom };
}

export async function deleteAttachment(id: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);

  const attachment = await prisma.patientAttachment.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId } },
  });
  if (!attachment) throw new Error("Pièce jointe introuvable pour ce cabinet.");

  await prisma.patientAttachment.delete({ where: { id } });
  await deleteAttachmentFile(attachment.cheminFichier);

  await logAudit(session.user, "attachment.delete", "PatientAttachment", id);
  revalidatePath(`/patients/${attachment.patientId}`);
}
