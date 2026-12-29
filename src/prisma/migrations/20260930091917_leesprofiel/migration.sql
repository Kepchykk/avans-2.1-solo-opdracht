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
CREATE UNIQUE INDEX "Leesprofiel_studentId_key" ON "Leesprofiel"("studentId");

-- AddForeignKey
ALTER TABLE "Leesprofiel" ADD CONSTRAINT "Leesprofiel_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
