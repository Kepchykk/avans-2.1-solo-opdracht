-- CreateTable
CREATE TABLE "Koppeling" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "docentId" INTEGER NOT NULL,

    CONSTRAINT "Koppeling_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Koppeling_studentId_key" ON "Koppeling"("studentId");

-- AddForeignKey
ALTER TABLE "Koppeling" ADD CONSTRAINT "Koppeling_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Koppeling" ADD CONSTRAINT "Koppeling_docentId_fkey" FOREIGN KEY ("docentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
