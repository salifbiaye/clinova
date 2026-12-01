-- CreateEnum
CREATE TYPE "StatutDemande" AS ENUM ('EN_ATTENTE', 'REFUSEE');

-- CreateTable
CREATE TABLE "DemandeFermeture" (
    "id" TEXT NOT NULL,
    "cabinetId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "motif" TEXT NOT NULL,
    "statut" "StatutDemande" NOT NULL DEFAULT 'EN_ATTENTE',
    "reponse" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "traiteeLe" TIMESTAMP(3),

    CONSTRAINT "DemandeFermeture_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DemandeFermeture_statut_createdAt_idx" ON "DemandeFermeture"("statut", "createdAt");

-- CreateIndex
CREATE INDEX "DemandeFermeture_cabinetId_idx" ON "DemandeFermeture"("cabinetId");

-- AddForeignKey
ALTER TABLE "DemandeFermeture" ADD CONSTRAINT "DemandeFermeture_cabinetId_fkey" FOREIGN KEY ("cabinetId") REFERENCES "Cabinet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
