"use server";

import { revalidatePath } from "next/cache";
import { requireSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

/** Purge globale (tous cabinets) des entrées du journal d'audit antérieures à `days` jours. */
export async function purgeOldAuditLogs(days: number) {
  const session = await requireSession();
  requireRole(session, ["SUPER_ADMIN"]);

  if (!Number.isFinite(days) || days < 30) {
    throw new Error("Période invalide (30 jours minimum).");
  }

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const { count } = await prisma.auditLog.deleteMany({ where: { createdAt: { lt: cutoff } } });

  revalidatePath("/super-admin/storage");
  return { count };
}
