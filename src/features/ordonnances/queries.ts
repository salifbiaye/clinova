import "server-only";
import { prisma } from "@/lib/prisma";
import { getCabinetDek, decryptField } from "@/lib/crypto";
import type { CabinetSession } from "@/lib/session";
import type { Medicament } from "./schema";

const ORDONNANCES_PAGE_SIZE = 8;

export async function listOrdonnances(session: CabinetSession, page = 1) {
  const where = { patient: { cabinetId: session.user.cabinetId } };
  const [items, total] = await Promise.all([
    prisma.ordonnance.findMany({
      where,
      include: { patient: { select: { prenom: true, nom: true, deletedAt: true } } },
      orderBy: { date: "desc" },
      skip: (page - 1) * ORDONNANCES_PAGE_SIZE,
      take: ORDONNANCES_PAGE_SIZE,
    }),
    prisma.ordonnance.count({ where }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / ORDONNANCES_PAGE_SIZE)) };
}

export async function getOrdonnanceForPdf(session: CabinetSession, id: string) {
  const ordonnance = await prisma.ordonnance.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId } },
    include: { patient: true },
  });
  if (!ordonnance) return null;

  const dek = await getCabinetDek(session.user.cabinetId);
  const medicaments: Medicament[] = JSON.parse(
    decryptField(ordonnance.medicaments, dek, session.user.cabinetId)
  );
  const medecin = await prisma.user.findUnique({
    where: { id: ordonnance.medecinId },
    select: { name: true, signatureImage: true },
  });

  return {
    ...ordonnance,
    medicaments,
    medecinName: medecin?.name,
    signatureImage: medecin?.signatureImage,
  };
}
