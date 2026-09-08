"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "better-auth/crypto";
import { requireSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { generateDek, wrapDek } from "@/lib/crypto/envelope";
import { logAuditForCabinet } from "@/lib/audit";
import { sendCredentialsEmail } from "@/lib/mailer";
import { createCabinetSchema, type CreateCabinetInput } from "./schema";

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

  const { sent } = await sendCredentialsEmail({
    to: data.medecinEmail,
    name: data.medecinName,
    password: data.medecinPassword,
    context: `le cabinet ${data.nom}`,
  });

  return { id: cabinet.id, email: data.medecinEmail, password: data.medecinPassword, emailSent: sent };
}
