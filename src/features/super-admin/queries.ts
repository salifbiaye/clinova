import "server-only";
import { prisma } from "@/lib/prisma";

const CABINETS_PAGE_SIZE = 10;
const USERS_PAGE_SIZE = 10;
const AUDIT_PAGE_SIZE = 10;

/** Compteurs agrégés tous cabinets confondus (bypass volontaire de scoped-prisma.ts — lecture globale SUPER_ADMIN). */
export async function getGlobalStats() {
  const [cabinets, users, patients, ordonnances, certificats] = await Promise.all([
    prisma.cabinet.count(),
    prisma.user.count({ where: { role: { not: "SUPER_ADMIN" } } }),
    prisma.patient.count({ where: { deletedAt: null } }),
    prisma.ordonnance.count(),
    prisma.certificat.count(),
  ]);
  return { cabinets, users, patients, ordonnances, certificats };
}

/** Consultations + ordonnances + certificats par jour sur les 7 derniers jours, tous cabinets confondus. */
export async function getGlobalActivity() {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [consultations, ordonnances, certificats] = await Promise.all([
    prisma.consultation.findMany({ where: { date: { gte: since } }, select: { date: true } }),
    prisma.ordonnance.findMany({ where: { date: { gte: since } }, select: { date: true } }),
    prisma.certificat.findMany({ where: { date: { gte: since } }, select: { date: true } }),
  ]);

  const days: { key: string; label: string; consultations: number; ordonnances: number; certificats: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("fr-FR", { weekday: "short" }),
      consultations: 0,
      ordonnances: 0,
      certificats: 0,
    });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));

  for (const c of consultations) {
    const day = byKey.get(c.date.toISOString().slice(0, 10));
    if (day) day.consultations += 1;
  }
  for (const o of ordonnances) {
    const day = byKey.get(o.date.toISOString().slice(0, 10));
    if (day) day.ordonnances += 1;
  }
  for (const c of certificats) {
    const day = byKey.get(c.date.toISOString().slice(0, 10));
    if (day) day.certificats += 1;
  }

  return days;
}

export async function listCabinets(page = 1, search?: string) {
  const where = search
    ? {
        OR: [
          { nom: { contains: search, mode: "insensitive" as const } },
          { ville: { contains: search, mode: "insensitive" as const } },
          { medecin: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : undefined;
  const [items, total] = await Promise.all([
    prisma.cabinet.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { users: true, patients: true } } },
      skip: (page - 1) * CABINETS_PAGE_SIZE,
      take: CABINETS_PAGE_SIZE,
    }),
    prisma.cabinet.count({ where }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / CABINETS_PAGE_SIZE)) };
}

export async function listAllUsers(page = 1, search?: string, role?: string) {
  const where = {
    role: role ? (role as "MEDECIN" | "SECRETAIRE") : { not: "SUPER_ADMIN" as const },
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
            { cabinet: { nom: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
        cabinet: { select: { id: true, nom: true } },
      },
      skip: (page - 1) * USERS_PAGE_SIZE,
      take: USERS_PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)) };
}

/**
 * AuditLog.userId n'a pas de relation FK (juste une colonne string) — impossible de faire un
 * `include`. On assemble donc les noms d'utilisateur avec une seconde requête, comme le fait
 * déjà src/features/audit/queries.ts::listAuditLogs.
 */
export async function listAllAuditLogs(page = 1, action?: string) {
  const where = action ? { action } : {};
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { cabinet: { select: { nom: true } } },
      skip: (page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
  ]);
  const userIds = [...new Set(logs.map((l) => l.userId))];
  const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } });
  const userNames = new Map(users.map((u) => [u.id, u.name]));

  return {
    items: logs.map((log) => ({
      ...log,
      userName: userNames.get(log.userId) ?? "Utilisateur supprimé",
      cabinetNom: log.cabinet.nom,
    })),
    total,
    totalPages: Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE)),
  };
}

/** Un cabinet et son médecin, pour la page de modification du super administrateur. */
export async function getCabinetForAdmin(id: string) {
  const cabinet = await prisma.cabinet.findUnique({
    where: { id },
    include: { _count: { select: { users: true, patients: true } } },
  });
  if (!cabinet) return null;
  const medecin = await prisma.user.findFirst({
    where: { cabinetId: id, role: "MEDECIN" },
    select: { id: true, name: true, email: true, image: true },
  });
  return { cabinet, medecin };
}

/** Demandes de fermeture de cabinet, les plus récentes d'abord (en attente, puis traitées). */
export async function listClosureRequests() {
  return prisma.demandeFermeture.findMany({
    orderBy: [{ statut: "asc" }, { createdAt: "desc" }],
    include: { cabinet: { select: { id: true, nom: true, ville: true, _count: { select: { patients: true, users: true } } } } },
    take: 100,
  });
}

export async function countPendingClosureRequests() {
  return prisma.demandeFermeture.count({ where: { statut: "EN_ATTENTE" } });
}
