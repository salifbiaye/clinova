"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "better-auth/crypto";
import { requireSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { generateDek, wrapDek } from "@/lib/crypto/envelope";
import { logAuditForCabinet } from "@/lib/audit";
import { sendCredentialsEmail } from "@/lib/mailer";
import { deleteAttachmentFile } from "@/lib/storage/attachments";
import {
  createCabinetSchema,
  updateCabinetAdminSchema,
  type CreateCabinetInput,
  type UpdateCabinetAdminInput,
} from "./schema";

export async function createCabinet(input: CreateCabinetInput) {
  const session = await requireSession();
  requireRole(session, ["SUPER_ADMIN"]);
  const data = createCabinetSchema.parse(input);

  const existing = await prisma.user.findUnique({ where: { email: data.medecinEmail } });
  if (existing) throw new Error("Un compte existe déjà avec cet email.");

  const cabinet = await prisma.cabinet.create({
    data: {
      nom: data.nom,
      medecin: data.medecin,
      specialite: data.specialite,
      adresse: data.adresse || "",
      ville: data.ville,
      telephone: data.telephone || "",
      ordreNum: data.ordreNum || null,
      autorisationNum: data.autorisationNum || null,
    },
  });

  const dek = generateDek();
  await prisma.cabinetSecret.create({
    data: { cabinetId: cabinet.id, wrappedDek: wrapDek(dek) },
  });

  const medecin = await prisma.user.create({
    data: {
      name: data.medecinName,
      email: data.medecinEmail,
      emailVerified: true,
      role: "MEDECIN",
      cabinetId: cabinet.id,
    },
  });
  const passwordHash = await hashPassword(data.medecinPassword);
  await prisma.account.create({
    data: {
      userId: medecin.id,
      providerId: "credential",
      issuer: "local:credential",
      accountId: medecin.id,
      password: passwordHash,
    },
  });

  await logAuditForCabinet(cabinet.id, session.user.id, "cabinet.create", "Cabinet", cabinet.id);
  revalidatePath("/super-admin/cabinets");
  revalidatePath("/super-admin/dashboard");
  revalidatePath("/super-admin/users");

  const { sent, reason } = await sendCredentialsEmail({
    to: data.medecinEmail,
    name: data.medecinName,
    password: data.medecinPassword,
    context: `le cabinet ${data.nom}`,
  });

  return { id: cabinet.id, email: data.medecinEmail, password: data.medecinPassword, emailSent: sent, emailError: reason };
}

async function requireSuperAdmin() {
  const session = await requireSession();
  requireRole(session, ["SUPER_ADMIN"]);
  return session;
}

function revalidateAdmin(cabinetId?: string) {
  revalidatePath("/super-admin/cabinets");
  revalidatePath("/super-admin/dashboard");
  revalidatePath("/super-admin/users");
  if (cabinetId) revalidatePath(`/super-admin/cabinets/${cabinetId}/edit`);
}

/** Modifie les informations d'un cabinet et le compte (nom, email, photo) de son médecin. */
export async function updateCabinetAdmin(cabinetId: string, input: UpdateCabinetAdminInput) {
  const session = await requireSuperAdmin();
  const data = updateCabinetAdminSchema.parse(input);

  const cabinet = await prisma.cabinet.findUnique({ where: { id: cabinetId } });
  if (!cabinet) throw new Error("Cabinet introuvable.");

  if (data.medecinUserId) {
    const medecin = await prisma.user.findFirst({ where: { id: data.medecinUserId, cabinetId, role: "MEDECIN" } });
    if (!medecin) throw new Error("Médecin introuvable pour ce cabinet.");
    if (data.medecinEmail !== medecin.email) {
      const taken = await prisma.user.findUnique({ where: { email: data.medecinEmail } });
      if (taken) throw new Error("Un compte existe déjà avec cet email.");
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.cabinet.update({
      where: { id: cabinetId },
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
    if (data.medecinUserId) {
      await tx.user.update({
        where: { id: data.medecinUserId },
        data: { name: data.medecinName, email: data.medecinEmail, image: data.medecinImage ?? null },
      });
    }
  });

  await logAuditForCabinet(cabinetId, session.user.id, "cabinet.update", "Cabinet", cabinetId);
  revalidateAdmin(cabinetId);
}

/**
 * Suspend ou réactive un cabinet. Suspendu : plus aucun compte du cabinet ne peut se connecter
 * (sessions en cours révoquées immédiatement) ; toutes les données sont conservées.
 */
export async function setCabinetSuspended(cabinetId: string, suspendu: boolean) {
  const session = await requireSuperAdmin();
  const cabinet = await prisma.cabinet.findUnique({ where: { id: cabinetId } });
  if (!cabinet) throw new Error("Cabinet introuvable.");

  await prisma.cabinet.update({
    where: { id: cabinetId },
    data: { suspendu, suspenduLe: suspendu ? new Date() : null },
  });
  if (suspendu) await prisma.session.deleteMany({ where: { user: { cabinetId } } });

  await logAuditForCabinet(cabinetId, session.user.id, suspendu ? "cabinet.suspend" : "cabinet.reactivate", "Cabinet", cabinetId);
  revalidateAdmin(cabinetId);
}

/**
 * Supprime DÉFINITIVEMENT un cabinet : comptes (médecin, secrétaires), patientes, dossiers,
 * documents, journal d'audit (suppression en cascade en base) et fichiers des pièces jointes sur
 * disque. Le nom exact du cabinet doit être retapé pour confirmer.
 */
export async function deleteCabinet(cabinetId: string, confirmNom: string) {
  await requireSuperAdmin();
  const cabinet = await prisma.cabinet.findUnique({ where: { id: cabinetId } });
  if (!cabinet) throw new Error("Cabinet introuvable.");
  if (confirmNom.trim() !== cabinet.nom.trim()) {
    throw new Error("Le nom saisi ne correspond pas au nom du cabinet.");
  }

  const fichiers = await prisma.patientAttachment.findMany({
    where: { patient: { cabinetId } },
    select: { cheminFichier: true },
  });

  await prisma.cabinet.delete({ where: { id: cabinetId } });
  // Les fichiers sont chiffrés avec la clé du cabinet, désormais détruite : illisibles quoi qu'il
  // arrive. On les efface tout de même pour libérer l'espace disque.
  await Promise.all(fichiers.map((f) => deleteAttachmentFile(f.cheminFichier)));

  console.info(`[super-admin] Cabinet supprimé définitivement : ${cabinet.nom} (${cabinetId})`);
  revalidateAdmin();
}

/**
 * Supprime définitivement le compte d'un utilisateur (secrétaire). Le compte d'un médecin ne se
 * supprime pas seul : il est propriétaire de son cabinet — il faut supprimer le cabinet.
 * Les dossiers saisis par la personne restent dans le cabinet.
 */
export async function deleteUserAsAdmin(userId: string) {
  const session = await requireSuperAdmin();
  if (userId === session.user.id) throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Utilisateur introuvable.");
  if (user.role === "SUPER_ADMIN") throw new Error("Un compte super administrateur ne peut pas être supprimé ici.");
  if (user.role === "MEDECIN") {
    throw new Error("Le médecin est le propriétaire de son cabinet : pour supprimer son compte, supprimez le cabinet.");
  }
  await prisma.user.delete({ where: { id: userId } });
  if (user.cabinetId) await logAuditForCabinet(user.cabinetId, session.user.id, "user.delete", "User", userId);
  revalidateAdmin();
}

/** Refuse une demande de fermeture (le médecin voit la réponse dans son compte). */
export async function refuseClosureRequest(id: string, reponse: string) {
  const session = await requireSuperAdmin();
  const demande = await prisma.demandeFermeture.findUnique({ where: { id } });
  if (!demande || demande.statut !== "EN_ATTENTE") throw new Error("Demande introuvable ou déjà traitée.");
  await prisma.demandeFermeture.update({
    where: { id },
    data: { statut: "REFUSEE", reponse: reponse.trim() || null, traiteeLe: new Date() },
  });
  await logAuditForCabinet(demande.cabinetId, session.user.id, "cabinet.closure_refused", "Cabinet", demande.cabinetId);
  revalidatePath("/super-admin/demandes");
  revalidatePath("/super-admin/dashboard");
}
