-- AlterTable
ALTER TABLE "Consultation" ADD COLUMN     "poids" DOUBLE PRECISION,
ADD COLUMN     "taille" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "contactUrgenceNom" TEXT,
ADD COLUMN     "contactUrgenceTelephone" TEXT,
ADD COLUMN     "groupeSanguin" TEXT;
