/*
  Warnings:

  - Added the required column `date_naissance` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `numero` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `prenom` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "date_naissance" TEXT NOT NULL,
ADD COLUMN     "numero" INTEGER NOT NULL,
ADD COLUMN     "prenom" TEXT NOT NULL;
