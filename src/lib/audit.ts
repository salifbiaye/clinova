import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";

export type AuditAction =
  | "connexion"
  | "patient.create"
  | "patient.update"
  | "patient.delete"
  | "consultation.create"
  | "ordonnance.create"
  | "certificat.create"
  | "user.create"
  | "user.update"
  | "user.delete"
  | "user.role_change"
  | "cabinet.update"
  | "cabinet.create"
  | "cabinet.suspend"
  | "cabinet.reactivate"
  | "account.delete_self"
  | "cabinet.closure_request"
  | "cabinet.closure_cancel"
  | "cabinet.closure_refused"
  | "rdv.create"
  | "rdv.update"
  | "rdv.cancel"
  | "attachment.create"
  | "attachment.delete"
  | "grossesse.create"
  | "grossesse.update"
  | "grossesse.delete"
  | "clinique.create"
  | "clinique.update"
  | "clinique.delete";

/**
 * Écrit une entrée d'audit. Échoue silencieusement (log console) pour ne jamais
 * bloquer l'action métier réelle si l'écriture d'audit échoue.
 * Le premier paramètre exige un cabinetId non nul (un SUPER_ADMIN n'a pas de log d'audit "à lui" —
 * voir logAuditForCabinet ci-dessous pour logger une action SUPER_ADMIN contre un cabinet précis).
 */
export async function logAudit(
  session: Pick<CabinetSession["user"], "id" | "cabinetId">,
  action: AuditAction,
  entity: string,
  entityId?: string
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        cabinetId: session.cabinetId,
        userId: session.id,
        action,
        entity,
        entityId,
      },
    });
  } catch (error) {
    console.error("Échec de l'écriture du log d'audit", { action, entity, entityId, error });
  }
}

/** Pour une action SUPER_ADMIN qui concerne un cabinet précis (ex. création de cabinet). */
export async function logAuditForCabinet(
  cabinetId: string,
  userId: string,
  action: AuditAction,
  entity: string,
  entityId?: string
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: { cabinetId, userId, action, entity, entityId },
    });
  } catch (error) {
    console.error("Échec de l'écriture du log d'audit", { action, entity, entityId, error });
  }
}
