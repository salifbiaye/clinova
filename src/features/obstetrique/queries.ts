import "server-only";
import { prisma } from "@/lib/prisma";
import { getCabinetDek, decryptField } from "@/lib/crypto";
import type { CabinetSession } from "@/lib/session";
import { grossesseDataSchema, type GrossesseRecord } from "./schema";

/** Le dossier obstétrical n'est proposé qu'aux cabinets qui l'ont activé dans leurs paramètres. */
export async function isObstetriqueEnabled(session: CabinetSession): Promise<boolean> {
  const cabinet = await prisma.cabinet.findUnique({
    where: { id: session.user.cabinetId },
    select: { moduleObstetrique: true },
  });
  return cabinet?.moduleObstetrique ?? false;
}

/** Grossesses d'une patiente, de la plus récente à la plus ancienne, détail clinique déchiffré. */
export async function listGrossesses(session: CabinetSession, patientId: string): Promise<GrossesseRecord[]> {
  const cabinetId = session.user.cabinetId;
  const rows = await prisma.grossesse.findMany({
    where: { patientId, patient: { cabinetId, deletedAt: null } },
    orderBy: { createdAt: "desc" },
  });
  const dek = await getCabinetDek(cabinetId);
  return rows.map((g) => ({
    id: g.id,
    dpa: g.dpa,
    dateAccouchement: g.dateAccouchement,
    data: grossesseDataSchema.parse(JSON.parse(decryptField(g.data, dek, cabinetId))),
  }));
}
