import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";

const USERS_PAGE_SIZE = 6;

export async function listUsers(session: CabinetSession, page = 1, search?: string) {
  const where = {
    cabinetId: session.user.cabinetId,
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
      skip: (page - 1) * USERS_PAGE_SIZE,
      take: USERS_PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total, totalPages: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)) };
}

/** Un utilisateur du cabinet de la session (jamais d'un autre cabinet) — pour la page de modification. */
export async function getUserById(session: CabinetSession, id: string) {
  return prisma.user.findFirst({
    where: { id, cabinetId: session.user.cabinetId },
    select: { id: true, name: true, email: true, image: true },
  });
}
