"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "better-auth/crypto";
import { requireCabinetSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { sendCredentialsEmail } from "@/lib/mailer";
import { createUserSchema, updateUserProfileSchema, type CreateUserInput, type UpdateUserProfileInput } from "./schema";

export async function createUser(input: CreateUserInput) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  const data = createUserSchema.parse(input);

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("Un compte existe déjà avec cet email.");

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      emailVerified: true,
      role: "SECRETAIRE",
      cabinetId: session.user.cabinetId,
    },
  });
  const passwordHash = await hashPassword(data.password);
  await prisma.account.create({
    data: {
      userId: user.id,
      providerId: "credential",
      issuer: "local:credential",
      accountId: user.id,
      password: passwordHash,
    },
  });

  await logAudit(session.user, "user.create", "User", user.id);
  revalidatePath("/settings");

  const { sent } = await sendCredentialsEmail({
    to: data.email,
    name: data.name,
    password: data.password,
  });

  return { id: user.id, email: data.email, password: data.password, emailSent: sent };
}

export async function updateUserProfile(input: UpdateUserProfileInput) {
  const session = await requireCabinetSession();
  const data = updateUserProfileSchema.parse(input);

  // Chacun peut modifier son propre profil (nom/email/avatar) quel que soit son rôle ; modifier
  // le profil d'un autre utilisateur reste réservé au médecin (propriétaire du cabinet).
  const isSelf = data.userId === session.user.id;
  if (!isSelf) requireRole(session, ["MEDECIN"]);

  const target = await prisma.user.findFirst({
    where: { id: data.userId, cabinetId: session.user.cabinetId },
  });
  if (!target) throw new Error("Utilisateur introuvable pour ce cabinet.");

  const emailChanged = data.email !== target.email;
  if (emailChanged) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new Error("Un compte existe déjà avec cet email.");
  }

  await prisma.user.update({
    where: { id: data.userId },
    data: { name: data.name, email: data.email, image: data.image },
  });

  await logAudit(session.user, "user.update", "User", data.userId);
  revalidatePath("/settings");
  revalidatePath("/account");

  // Better Auth met en cache la session (dont l'email) dans le cookie pendant 5 min : si on vient
  // de changer son propre email, ce cache devient incohérent avec la base tant qu'il n'expire pas.
  // Le plus simple et le plus sûr est de forcer une reconnexion avec le nouvel email.
  return { selfEmailChanged: emailChanged && data.userId === session.user.id };
}

export async function deleteUser(userId: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);

  if (userId === session.user.id) {
    throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
  }

  const target = await prisma.user.findFirst({
    where: { id: userId, cabinetId: session.user.cabinetId },
  });
  if (!target) throw new Error("Utilisateur introuvable pour ce cabinet.");

  await prisma.user.delete({ where: { id: userId } });

  await logAudit(session.user, "user.delete", "User", userId);
  revalidatePath("/settings");
}
