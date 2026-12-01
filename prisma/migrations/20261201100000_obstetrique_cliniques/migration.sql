-- AlterTable
ALTER TABLE "Cabinet" ADD COLUMN     "moduleObstetrique" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "antecedentsChirurgicaux" TEXT,
ADD COLUMN     "antecedentsObstetricaux" TEXT,
ADD COLUMN     "cliniqueId" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "profession" TEXT,
ADD COLUMN     "situationMatrimoniale" TEXT;

-- CreateTable
CREATE TABLE "Clinique" (
    "id" TEXT NOT NULL,
    "cabinetId" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "couleur" TEXT NOT NULL DEFAULT '#6A38DC',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Clinique_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Grossesse" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "dpa" TIMESTAMP(3),
    "dateAccouchement" TIMESTAMP(3),
    "data" TEXT NOT NULL,
    "keyVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Grossesse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Clinique_cabinetId_idx" ON "Clinique"("cabinetId");

-- CreateIndex
CREATE INDEX "Grossesse_patientId_idx" ON "Grossesse"("patientId");

-- CreateIndex
CREATE INDEX "Patient_cliniqueId_idx" ON "Patient"("cliniqueId");

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_cliniqueId_fkey" FOREIGN KEY ("cliniqueId") REFERENCES "Clinique"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Clinique" ADD CONSTRAINT "Clinique_cabinetId_fkey" FOREIGN KEY ("cabinetId") REFERENCES "Cabinet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Grossesse" ADD CONSTRAINT "Grossesse_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;
