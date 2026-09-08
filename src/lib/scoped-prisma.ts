import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Accès Patient toujours filtré par cabinetId (jamais fourni par le client) et par deletedAt:null
 * (soft delete). Centralise le filtre pour éviter tout oubli dans les features.
 */
export function scopedPatients(cabinetId: string) {
  return {
    findMany: (args: Omit<Prisma.PatientFindManyArgs, "where"> & { where?: Prisma.PatientWhereInput } = {}) =>
      prisma.patient.findMany({
        ...args,
        where: { ...args.where, cabinetId, deletedAt: null },
      }),
    findById: (id: string) =>
      prisma.patient.findFirst({
        where: { id, cabinetId, deletedAt: null },
      }),
    create: (data: Omit<Prisma.PatientUncheckedCreateInput, "cabinetId">) =>
      prisma.patient.create({ data: { ...data, cabinetId } }),
    update: async (id: string, data: Prisma.PatientUncheckedUpdateInput) => {
      const existing = await prisma.patient.findFirst({ where: { id, cabinetId, deletedAt: null } });
      if (!existing) throw new Error("Patient introuvable pour ce cabinet.");
      return prisma.patient.update({ where: { id }, data });
    },
    softDelete: async (id: string) => {
      const existing = await prisma.patient.findFirst({ where: { id, cabinetId, deletedAt: null } });
      if (!existing) throw new Error("Patient introuvable pour ce cabinet.");
      return prisma.patient.update({ where: { id }, data: { deletedAt: new Date() } });
    },
    count: (where?: Prisma.PatientWhereInput) =>
      prisma.patient.count({ where: { ...where, cabinetId, deletedAt: null } }),
  };
}
