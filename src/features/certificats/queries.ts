import "server-only";
import { prisma } from "@/lib/prisma";
import { getCabinetDek, decryptField } from "@/lib/crypto";
import type { CabinetSession } from "@/lib/session";

const CERTIFICATS_PAGE_SIZE = 8;

export async function listCertificats(session: CabinetSession, page = 1) {
  const where = { patient: { cabinetId: session.user.cabinetId } };
  const [items, total] = await Promise.all([
    prisma.certificat.findMany({
      where,
      include: { patient: { select: { prenom: true, nom: true, deletedAt: true } } },
      orderBy: { date: "desc" },
      skip: (page - 1) * CERTIFICATS_PAGE_SIZE,
      take: CERTIFICATS_PAGE_SIZE,
    }),
    prisma.certificat.count({ where }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / CERTIFICATS_PAGE_SIZE)) };
}

export async function getCertificatForPdf(session: CabinetSession, id: string) {
  const certificat = await prisma.certificat.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId } },
    include: { patient: true },
  });
  if (!certificat) return null;

  const dek = await getCabinetDek(session.user.cabinetId);
  const medecin = await prisma.user.findUnique({
    where: { id: certificat.medecinId },
    select: { name: true, signatureImage: true },
  });

  return {
    ...certificat,
    texte: decryptField(certificat.texte, dek, session.user.cabinetId),
    medecinName: medecin?.name,
    signatureImage: medecin?.signatureImage,
  };
}
