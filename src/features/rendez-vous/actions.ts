"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { rendezVousSchema, rendezVousStatutSchema, type RendezVousInput } from "./schema";

async function assertOwnedRendezVous(cabinetId: string, id: string) {
  const rdv = await prisma.rendezVous.findFirst({ where: { id, patient: { cabinetId } } });
  if (!rdv) throw new Error("Rendez-vous introuvable pour ce cabinet.");
  return rdv;
}

export async function createRendezVous(input: RendezVousInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const data = rendezVousSchema.parse(input);

  const patient = await scopedPatients(session.user.cabinetId).findById(data.patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const rdv = await prisma.rendezVous.create({
    data: {
      patientId: data.patientId,
      createdById: session.user.id,
      date: new Date(`${data.date}T${data.heure}:00`),
      duree: data.duree,
      motif: data.motif,
      notes: data.notes || null,
    },
  });

  await logAudit(session.user, "rdv.create", "RendezVous", rdv.id);
  revalidatePath("/agenda");
  revalidatePath(`/patients/${data.patientId}`);
  return rdv;
}

export async function updateRendezVous(id: string, input: RendezVousInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const data = rendezVousSchema.parse(input);

  await assertOwnedRendezVous(session.user.cabinetId, id);
  const patient = await scopedPatients(session.user.cabinetId).findById(data.patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const rdv = await prisma.rendezVous.update({
    where: { id },
    data: {
      patientId: data.patientId,
      date: new Date(`${data.date}T${data.heure}:00`),
      duree: data.duree,
      motif: data.motif,
      notes: data.notes || null,
    },
  });

  await logAudit(session.user, "rdv.update", "RendezVous", rdv.id);
  revalidatePath("/agenda");
  revalidatePath(`/patients/${data.patientId}`);
  return rdv;
}

export async function updateRendezVousStatut(id: string, statut: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const parsedStatut = rendezVousStatutSchema.parse(statut);

  const existing = await assertOwnedRendezVous(session.user.cabinetId, id);
  const rdv = await prisma.rendezVous.update({ where: { id }, data: { statut: parsedStatut } });

  await logAudit(
    session.user,
    parsedStatut === "ANNULE" ? "rdv.cancel" : "rdv.update",
    "RendezVous",
    rdv.id
  );
  revalidatePath("/agenda");
  revalidatePath(`/patients/${existing.patientId}`);
  return rdv;
}
