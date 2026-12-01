"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "better-auth/crypto";
import { requireCabinetSession, requireRole, requireSession } from "@/lib/session";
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

  const { sent, reason } = await sendCredentialsEmail({
    to: data.email,
    name: data.name,
    password: data.password,
  });

  return { id: user.id, email: data.email, password: data.password, emailSent: sent, emailError: reason };
}

export async function updateUserProfile(input: UpdateUserProfileInput) {
  // Chacun (y compris le super administrateur, sans cabinet) peut modifier son propre profil
  // (nom/email/photo) ; modifier le profil d'un autre utilisateur reste réservé au médecin,
  // et seulement pour un compte de son cabinet.
  const session = await requireSession();
  const data = updateUserProfileSchema.parse(input);
  const isSelf = data.userId === session.user.id;
  if (!isSelf) requireRole(session, ["MEDECIN"]);

  const target = isSelf
    ? await prisma.user.findUnique({ where: { id: data.userId } })
    : session.user.cabinetId
      ? await prisma.user.findFirst({ where: { id: data.userId, cabinetId: session.user.cabinetId } })
      : null;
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

  if (session.user.cabinetId) {
    await logAudit({ id: session.user.id, cabinetId: session.user.cabinetId }, "user.update", "User", data.userId);
  }
  revalidatePath("/settings");
  revalidatePath("/account");
  revalidatePath("/super-admin", "layout");

  // Changer son propre email impose une reconnexion (la session garde l'ancien email).
  return { selfEmailChanged: emailChanged && isSelf };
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
