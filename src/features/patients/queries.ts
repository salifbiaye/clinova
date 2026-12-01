import "server-only";
import { prisma } from "@/lib/prisma";
import { scopedPatients } from "@/lib/scoped-prisma";
import { getCabinetDek, decryptFieldOrNull } from "@/lib/crypto";
import type { CabinetSession } from "@/lib/session";

const PATIENTS_PAGE_SIZE = 10;
const CONSULTATIONS_PAGE_SIZE = 8;

export async function listPatients(session: CabinetSession, search?: string, page = 1, cliniqueId?: string) {
  const where = {
    ...(search
      ? {
          OR: [
            { nom: { contains: search, mode: "insensitive" as const } },
            { prenom: { contains: search, mode: "insensitive" as const } },
            { telephone: { contains: search.replace(/\s+/g, "") } },
          ],
        }
      : {}),
    ...(cliniqueId ? { cliniqueId } : {}),
  };

  const [items, total] = await Promise.all([
    scopedPatients(session.user.cabinetId).findMany({
      where,
      orderBy: { nom: "asc" },
      include: {
        _count: { select: { consultations: true } },
        clinique: { select: { nom: true, couleur: true } },
      },
      skip: (page - 1) * PATIENTS_PAGE_SIZE,
      take: PATIENTS_PAGE_SIZE,
    }),
    scopedPatients(session.user.cabinetId).count(where),
  ]);

  return { items, total, totalPages: Math.max(1, Math.ceil(total / PATIENTS_PAGE_SIZE)) };
}

export async function listRecentPatients(session: CabinetSession, take = 5) {
  return scopedPatients(session.user.cabinetId).findMany({
    orderBy: { updatedAt: "desc" },
    take,
  });
}

/** Liste légère pour les sélecteurs de patient (ordonnances/certificats), avec allergies déchiffrées pour l'alerte. */
export async function listPatientsForSelect(session: CabinetSession) {
  const patients = await scopedPatients(session.user.cabinetId).findMany({
    orderBy: { nom: "asc" },
  });
  const dek = await getCabinetDek(session.user.cabinetId);
  const cabinetId = session.user.cabinetId;
  return patients.map((p) => ({
    id: p.id,
    nom: p.nom,
    prenom: p.prenom,
    dateNaissance: p.dateNaissance,
    allergies: decryptFieldOrNull(p.allergies, dek, cabinetId),
  }));
}

export async function getPatientDetail(session: CabinetSession, id: string) {
  const patient = await scopedPatients(session.user.cabinetId).findById(id);
  if (!patient) return null;

  const dek = await getCabinetDek(session.user.cabinetId);
  const cabinetId = session.user.cabinetId;

  return {
    ...patient,
    allergies: decryptFieldOrNull(patient.allergies, dek, cabinetId),
    antecedents: decryptFieldOrNull(patient.antecedents, dek, cabinetId),
    traitementsEnCours: decryptFieldOrNull(patient.traitementsEnCours, dek, cabinetId),
    antecedentsChirurgicaux: decryptFieldOrNull(patient.antecedentsChirurgicaux, dek, cabinetId),
    antecedentsObstetricaux: decryptFieldOrNull(patient.antecedentsObstetricaux, dek, cabinetId),
  };
}

export async function getPatientConsultations(session: CabinetSession, patientId: string, page = 1) {
  const cabinetId = session.user.cabinetId;
  const where = { patientId, patient: { cabinetId } };
  const [consultations, total] = await Promise.all([
    prisma.consultation.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * CONSULTATIONS_PAGE_SIZE,
      take: CONSULTATIONS_PAGE_SIZE,
    }),
    prisma.consultation.count({ where }),
  ]);

  const dek = await getCabinetDek(cabinetId);
  return {
    items: consultations.map((c) => ({ ...c, notes: decryptFieldOrNull(c.notes, dek, cabinetId) })),
    total,
    totalPages: Math.max(1, Math.ceil(total / CONSULTATIONS_PAGE_SIZE)),
  };
}
