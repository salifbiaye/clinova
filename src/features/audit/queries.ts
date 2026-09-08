import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";

const AUDIT_PAGE_SIZE = 10;

export async function listAuditLogs(session: CabinetSession, page = 1, action?: string) {
  const where = { cabinetId: session.user.cabinetId, ...(action ? { action } : {}) };
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
  ]);
  const userIds = [...new Set(logs.map((l) => l.userId))];
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true },
  });
  const userNames = new Map(users.map((u) => [u.id, u.name]));

  return {
    items: logs.map((log) => ({ ...log, userName: userNames.get(log.userId) ?? "Utilisateur supprimé" })),
    total,
    totalPages: Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE)),
  };
}
