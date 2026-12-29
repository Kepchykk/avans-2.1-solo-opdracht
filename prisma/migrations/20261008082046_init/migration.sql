-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('student', 'docent');

-- CreateEnum
CREATE TYPE "LeesStatus" AS ENUM ('gelezen', 'niet_gelezen');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "naam" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "wachtwoord" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeeslijstItem" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "titelId" TEXT NOT NULL,
    "status" "LeesStatus" NOT NULL DEFAULT 'niet_gelezen',
    "toegevoegdDoorId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeeslijstItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Leesprofiel" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "taalniveau" TEXT NOT NULL,
    "genre" TEXT NOT NULL,
    "onderwerp" TEXT NOT NULL,
    "lengte" TEXT NOT NULL,
    "leesdoel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Leesprofiel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "LeeslijstItem_studentId_idx" ON "LeeslijstItem"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "LeeslijstItem_studentId_titelId_key" ON "LeeslijstItem"("studentId", "titelId");

-- CreateIndex
CREATE UNIQUE INDEX "Leesprofiel_studentId_key" ON "Leesprofiel"("studentId");

-- AddForeignKey
ALTER TABLE "LeeslijstItem" ADD CONSTRAINT "LeeslijstItem_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeeslijstItem" ADD CONSTRAINT "LeeslijstItem_toegevoegdDoorId_fkey" FOREIGN KEY ("toegevoegdDoorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Leesprofiel" ADD CONSTRAINT "Leesprofiel_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
