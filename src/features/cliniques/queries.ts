import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";
import type { CliniqueRecord } from "./schema";

/** Cliniques du cabinet (ordre alphabétique) avec le nombre de patients actifs rattachés. */
export async function listCliniques(session: CabinetSession): Promise<CliniqueRecord[]> {
  const rows = await prisma.clinique.findMany({
    where: { cabinetId: session.user.cabinetId },
    orderBy: { nom: "asc" },
    include: { _count: { select: { patients: { where: { deletedAt: null } } } } },
  });
  return rows.map((c) => ({ id: c.id, nom: c.nom, couleur: c.couleur, patientCount: c._count.patients }));
}
