import "server-only";
import { prisma } from "@/lib/prisma";

const TABLE_LABELS: Record<string, string> = {
  Patient: "Patients",
  Consultation: "Consultations",
  Ordonnance: "Ordonnances",
  Certificat: "Certificats",
  RendezVous: "Rendez-vous",
  PatientAttachment: "Pièces jointes (métadonnées)",
  AuditLog: "Journal d'audit",
  Cabinet: "Cabinets",
  CabinetSecret: "Clés de chiffrement (cabinets)",
  user: "Utilisateurs",
  session: "Sessions",
  account: "Comptes (identifiants)",
  verification: "Jetons de vérification",
};

type RawTableRow = { name: string; bytes: number | bigint; rows: number | bigint };

/** Taille de chaque table Postgres (approximatif — n_live_tup se stabilise après VACUUM/ANALYZE). */
export async function getTableSizes() {
  const rows = await prisma.$queryRaw<RawTableRow[]>`
    SELECT
      relname AS name,
      pg_total_relation_size(relid)::bigint AS bytes,
      n_live_tup::bigint AS rows
    FROM pg_stat_user_tables
    ORDER BY pg_total_relation_size(relid) DESC
  `;
  return rows.map((r) => ({
    name: r.name,
    label: TABLE_LABELS[r.name] ?? r.name,
    bytes: Number(r.bytes),
    rows: Number(r.rows),
  }));
}

export async function getAttachmentsSummary() {
  const result = await prisma.patientAttachment.aggregate({
    _sum: { tailleOctets: true },
    _count: true,
  });
  return { count: result._count, bytes: result._sum.tailleOctets ?? 0 };
}

export async function getAuditLogSummary() {
  const [count, oldest] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
  ]);
  return { count, oldest: oldest?.createdAt ?? null };
}

export async function countAuditLogsOlderThan(days: number) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return prisma.auditLog.count({ where: { createdAt: { lt: cutoff } } });
}

/** Utilisateurs (hors SUPER_ADMIN) sans session depuis `days` jours, ou n'ayant jamais ouvert de session. */
export async function listInactiveUsers(days = 90) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const [users, lastSessions] = await Promise.all([
    prisma.user.findMany({
      where: { role: { not: "SUPER_ADMIN" } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
        cabinet: { select: { nom: true } },
      },
    }),
    prisma.session.groupBy({ by: ["userId"], _max: { createdAt: true } }),
  ]);

  const lastSeenByUser = new Map(lastSessions.map((s) => [s.userId, s._max.createdAt]));

  return users
    .map((u) => ({ ...u, lastSeen: lastSeenByUser.get(u.id) ?? null }))
    .filter((u) => !u.lastSeen || u.lastSeen < cutoff)
    .sort((a, b) => (a.lastSeen?.getTime() ?? 0) - (b.lastSeen?.getTime() ?? 0));
}
