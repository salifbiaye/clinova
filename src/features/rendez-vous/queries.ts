import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";

function dayRange(dateStr: string) {
  const start = new Date(`${dateStr}T00:00:00`);
  const end = new Date(`${dateStr}T00:00:00`);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

/** Rendez-vous d'un cabinet pour une journée donnée (format YYYY-MM-DD), triés par heure. */
export async function listRendezVousForDay(session: CabinetSession, dateStr: string) {
  const { start, end } = dayRange(dateStr);
  return prisma.rendezVous.findMany({
    where: { patient: { cabinetId: session.user.cabinetId }, date: { gte: start, lt: end } },
    include: { patient: { select: { id: true, nom: true, prenom: true, telephone: true } } },
    orderBy: { date: "asc" },
  });
}

/** Rendez-vous d'un cabinet pour une semaine (lundi → dimanche, format YYYY-MM-DD du lundi). */
export async function listRendezVousForWeek(session: CabinetSession, weekStartStr: string) {
  const { start } = dayRange(weekStartStr);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return prisma.rendezVous.findMany({
    where: { patient: { cabinetId: session.user.cabinetId }, date: { gte: start, lt: end } },
    include: { patient: { select: { id: true, nom: true, prenom: true, telephone: true } } },
    orderBy: { date: "asc" },
  });
}

/** Compte des rendez-vous à venir aujourd'hui, pour le tableau de bord. */
export async function countTodayRendezVous(session: CabinetSession) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const { start, end } = dayRange(todayStr);
  return prisma.rendezVous.count({
    where: {
      patient: { cabinetId: session.user.cabinetId },
      date: { gte: start, lt: end },
      statut: { in: ["PLANIFIE", "CONFIRME"] },
    },
  });
}

export async function listUpcomingRendezVousForPatient(
  session: CabinetSession,
  patientId: string,
  take = 5
) {
  return prisma.rendezVous.findMany({
    where: {
      patientId,
      patient: { cabinetId: session.user.cabinetId },
      date: { gte: new Date() },
      statut: { in: ["PLANIFIE", "CONFIRME"] },
    },
    orderBy: { date: "asc" },
    take,
  });
}

export async function getRendezVousById(session: CabinetSession, id: string) {
  return prisma.rendezVous.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId } },
    include: { patient: { select: { id: true, nom: true, prenom: true } } },
  });
}
