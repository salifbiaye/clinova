-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'SUPER_ADMIN';

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "cabinetId" DROP NOT NULL;
