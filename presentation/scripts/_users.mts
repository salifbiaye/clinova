import "dotenv/config";
import { prisma } from "../../src/lib/prisma";
console.log("cliniques:", await prisma.clinique.count(), "grossesses:", await prisma.grossesse.count());
console.log("cabinets:", await prisma.cabinet.findMany({ select: { nom: true, moduleObstetrique: true } }));
await prisma.$disconnect();
