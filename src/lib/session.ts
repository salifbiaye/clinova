import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { Role } from "@/generated/prisma/enums";

export type AppSession = {
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
    cabinetId: string | null;
    image: string | null;
  };
};

/** Session dont on garantit que l'utilisateur appartient à un cabinet (jamais un SUPER_ADMIN). */
export type CabinetSession = AppSession & {
  user: AppSession["user"] & { cabinetId: string };
};

export async function getSession(): Promise<AppSession | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const raw = session as unknown as AppSession;
  return { user: { ...raw.user, cabinetId: raw.user.cabinetId ?? null, image: raw.user.image ?? null } };
}

/** Lève une redirection vers /login si aucune session valide n'existe. À appeler dans chaque Server Action et route protégée. */
export async function requireSession(): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/**
 * Comme requireSession(), mais garantit un cabinetId non nul — à utiliser dans toutes les
 * features scopées à un cabinet (patients, ordonnances, certificats, cabinet, users, audit,
 * dashboard). Un SUPER_ADMIN n'a pas de cabinet et est redirigé vers son propre espace.
 */
export async function requireCabinetSession(): Promise<CabinetSession> {
  const session = await requireSession();
  if (!session.user.cabinetId) redirect("/super-admin/dashboard");
  return session as CabinetSession;
}

/** Lève une erreur si le rôle de l'utilisateur n'est pas autorisé. À appeler après requireSession() dans toute action sensible. */
export function requireRole(session: AppSession, allowed: Role[]): void {
  if (!allowed.includes(session.user.role)) {
    throw new Error("Accès refusé : rôle non autorisé pour cette action.");
  }
}
