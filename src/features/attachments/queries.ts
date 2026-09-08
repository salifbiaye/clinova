import "server-only";
import { prisma } from "@/lib/prisma";
import type { CabinetSession } from "@/lib/session";

export async function listAttachments(session: CabinetSession, patientId: string) {
  return prisma.patientAttachment.findMany({
    where: { patientId, patient: { cabinetId: session.user.cabinetId } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAttachmentForDownload(session: CabinetSession, id: string) {
  return prisma.patientAttachment.findFirst({
    where: { id, patient: { cabinetId: session.user.cabinetId } },
  });
}
