"use server";

import { requireCabinetSession, requireRole } from "@/lib/session";
import { listAuditLogs } from "./queries";

export async function getAuditLogPage(page: number, action?: string) {
  const session = await requireCabinetSession();
  requireRole(session, ["MEDECIN"]);
  return listAuditLogs(session, page, action);
}
