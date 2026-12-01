"use server";

import { revalidatePath } from "next/cache";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek, encryptField } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { patientSchema, consultationSchema, type PatientInput, type ConsultationInput } from "./schema";

function toDate(value: string | undefined): Date | undefined {
  return value ? new Date(value) : undefined;
}

function toFloat(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function encryptSensitiveFields(input: PatientInput, cabinetId: string) {
  const dek = await getCabinetDek(cabinetId);
  const enc = (value: string | undefined) => (value ? encryptField(value, dek, cabinetId) : null);
  return {
    allergies: enc(input.allergies),
    antecedents: enc(input.antecedents),
    traitementsEnCours: enc(input.traitementsEnCours),
    antecedentsChirurgicaux: enc(input.antecedentsChirurgicaux),
    antecedentsObstetricaux: enc(input.antecedentsObstetricaux),
  };
}

/** Champs non chiffrés ajoutés au dossier : on vérifie que la clinique choisie appartient bien au cabinet. */
async function plainExtras(input: PatientInput, cabinetId: string) {
  let cliniqueId: string | null = null;
  if (input.cliniqueId) {
    const clinique = await prisma.clinique.findFirst({ where: { id: input.cliniqueId, cabinetId } });
    if (!clinique) throw new Error("Clinique introuvable pour ce cabinet.");
    cliniqueId = clinique.id;
  }
  return {
    profession: input.profession || null,
    situationMatrimoniale: input.situationMatrimoniale || null,
    email: input.email || null,
    cliniqueId,
  };
}

export async function createPatient(input: PatientInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const data = patientSchema.parse(input);

  const encrypted = await encryptSensitiveFields(data, session.user.cabinetId);
  const extras = await plainExtras(data, session.user.cabinetId);
  const patient = await scopedPatients(session.user.cabinetId).create({
    prenom: data.prenom,
    nom: data.nom,
    dateNaissance: toDate(data.dateNaissance),
    sexe: data.sexe || null,
    telephone: data.telephone || null,
    adresse: data.adresse || null,
    groupeSanguin: data.groupeSanguin || null,
    contactUrgenceNom: data.contactUrgenceNom || null,
    contactUrgenceTelephone: data.contactUrgenceTelephone || null,
    avatarImage: data.avatarImage ?? null,
    ...extras,
    ...encrypted,
  });

  await logAudit(session.user, "patient.create", "Patient", patient.id);
  revalidatePath("/patients");
  return patient;
}

export async function updatePatient(id: string, input: PatientInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const data = patientSchema.parse(input);

  const encrypted = await encryptSensitiveFields(data, session.user.cabinetId);
  const extras = await plainExtras(data, session.user.cabinetId);
  await scopedPatients(session.user.cabinetId).update(id, {
    prenom: data.prenom,
    nom: data.nom,
    dateNaissance: toDate(data.dateNaissance) ?? null,
    sexe: data.sexe || null,
    telephone: data.telephone || null,
    adresse: data.adresse || null,
    groupeSanguin: data.groupeSanguin || null,
    contactUrgenceNom: data.contactUrgenceNom || null,
    contactUrgenceTelephone: data.contactUrgenceTelephone || null,
    avatarImage: data.avatarImage,
    ...extras,
    ...encrypted,
  });

  await logAudit(session.user, "patient.update", "Patient", id);
  revalidatePath("/patients");
  revalidatePath(`/patients/${id}`);
}

export async function softDeletePatient(id: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);

  await scopedPatients(session.user.cabinetId).softDelete(id);

  await logAudit(session.user, "patient.delete", "Patient", id);
  revalidatePath("/patients");
}

export async function addConsultation(patientId: string, input: ConsultationInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN", "SECRETAIRE"]);
  const data = consultationSchema.parse(input);

  const patient = await scopedPatients(session.user.cabinetId).findById(patientId);
  if (!patient) throw new Error("Patient introuvable pour ce cabinet.");

  const dek = await getCabinetDek(session.user.cabinetId);
  const consultation = await prisma.consultation.create({
    data: {
      patientId,
      authorId: session.user.id,
      motif: data.motif,
      notes: data.notes ? encryptField(data.notes, dek, session.user.cabinetId) : null,
      poids: toFloat(data.poids),
      taille: toFloat(data.taille),
    },
  });

  await logAudit(session.user, "consultation.create", "Consultation", consultation.id);
  revalidatePath(`/patients/${patientId}`);
}
