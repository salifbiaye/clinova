"use server";

import { revalidatePath } from "next/cache";
import { verifyPassword } from "better-auth/crypto";
import { requireSession, requireRole, requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { updateSignatureSchema, type UpdateSignatureInput } from "./schema";

export async function updateSignature(input: UpdateSignatureInput) {
  const session = await requireSession();
  requireRole(session, ["MEDECIN"]);
  const data = updateSignatureSchema.parse(input);

  await prisma.user.update({
    where: { id: session.user.id },
    data: { signatureImage: data.image },
  });
}

export async function getMySignature(): Promise<string | null> {
  const session = await requireSession();
  requireRole(session, ["MEDECIN"]);
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { signatureImage: true },
  });
  return user?.signatureImage ?? null;
}

async function checkPassword(userId: string, password: string) {
  const account = await prisma.account.findFirst({
    where: { userId, providerId: "credential" },
    select: { password: true },
  });
  if (!account?.password || !(await verifyPassword({ hash: account.password, password }))) {
    throw new Error("Mot de passe incorrect.");
  }
}

/**
 * Une secrétaire supprime son propre compte (mot de passe exigé). Les dossiers qu'elle a saisis
 * restent dans le cabinet. Un médecin ne peut pas : son compte porte le cabinet (voir demande de fermeture).
 */
export async function deleteMyAccount(password: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["SECRETAIRE"]);
  await checkPassword(session.user.id, password);
  await logAudit(session.user, "account.delete_self", "User", session.user.id);
  await prisma.user.delete({ where: { id: session.user.id } });
  revalidatePath("/settings");
}

/** Demande de fermeture du cabinet en cours (ou null), pour le médecin. */
export async function getMyClosureRequest() {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  return prisma.demandeFermeture.findFirst({
    where: { cabinetId: session.user.cabinetId },
    orderBy: { createdAt: "desc" },
    select: { id: true, statut: true, motif: true, reponse: true, createdAt: true, traiteeLe: true },
  });
}

/**
 * Le médecin demande la fermeture de son cabinet (mot de passe exigé). Rien n'est supprimé tout
 * de suite : le super administrateur traite la demande depuis /super-admin/demandes.
 */
export async function requestCabinetClosure(motif: string, password: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const texte = motif.trim();
  if (texte.length < 5) throw new Error("Indiquez la raison de la fermeture (quelques mots).");
  if (texte.length > 1000) throw new Error("La raison est trop longue (1000 caractères maximum).");
  await checkPassword(session.user.id, password);

  const pending = await prisma.demandeFermeture.findFirst({
    where: { cabinetId: session.user.cabinetId, statut: "EN_ATTENTE" },
  });
  if (pending) throw new Error("Une demande de fermeture est déjà en attente.");

  await prisma.demandeFermeture.create({
    data: { cabinetId: session.user.cabinetId, userId: session.user.id, userName: session.user.name, motif: texte },
  });
  await logAudit(session.user, "cabinet.closure_request", "Cabinet", session.user.cabinetId);
  revalidatePath("/account");
  revalidatePath("/super-admin/demandes");
}

/** Le médecin annule sa demande tant qu'elle est en attente. */
export async function cancelCabinetClosure() {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const { count } = await prisma.demandeFermeture.deleteMany({
    where: { cabinetId: session.user.cabinetId, statut: "EN_ATTENTE" },
  });
  if (count) await logAudit(session.user, "cabinet.closure_cancel", "Cabinet", session.user.cabinetId);
  revalidatePath("/account");
  revalidatePath("/super-admin/demandes");
}
