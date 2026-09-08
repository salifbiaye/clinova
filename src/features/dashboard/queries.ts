import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";
import { countTodayRendezVous } from "@/features/rendez-vous/queries";

export async function getDashboardStats(session: CabinetSession) {
  const cabinetId = session.user.cabinetId;
  const [patients, consultations, ordonnances, certificats, rdvAujourdhui] = await Promise.all([
    prisma.patient.count({ where: { cabinetId, deletedAt: null } }),
    prisma.consultation.count({ where: { patient: { cabinetId } } }),
    prisma.ordonnance.count({ where: { patient: { cabinetId } } }),
    prisma.certificat.count({ where: { patient: { cabinetId } } }),
    countTodayRendezVous(session),
  ]);
  return { patients, consultations, ordonnances, certificats, rdvAujourdhui };
}

export async function getRecentPatients(session: CabinetSession, take = 5) {
  return prisma.patient.findMany({
    where: { cabinetId: session.user.cabinetId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    take,
  });
}

/** Nombre de consultations + ordonnances + certificats par jour sur les 7 derniers jours. */
export async function getWeeklyActivity(session: CabinetSession) {
  const cabinetId = session.user.cabinetId;
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [consultations, ordonnances, certificats] = await Promise.all([
    prisma.consultation.findMany({
      where: { patient: { cabinetId }, date: { gte: since } },
      select: { date: true },
    }),
    prisma.ordonnance.findMany({
      where: { patient: { cabinetId }, date: { gte: since } },
      select: { date: true },
    }),
    prisma.certificat.findMany({
      where: { patient: { cabinetId }, date: { gte: since } },
      select: { date: true },
    }),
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
    const key = c.date.toISOString().slice(0, 10);
    const day = byKey.get(key);
    if (day) day.consultations += 1;
  }
  for (const o of ordonnances) {
    const key = o.date.toISOString().slice(0, 10);
    const day = byKey.get(key);
    if (day) day.ordonnances += 1;
  }
  for (const c of certificats) {
    const key = c.date.toISOString().slice(0, 10);
    const day = byKey.get(key);
    if (day) day.certificats += 1;
  }

  return days;
}
