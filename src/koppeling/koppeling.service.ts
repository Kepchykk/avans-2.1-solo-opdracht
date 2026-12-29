import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { LeeslijstService } from '../leeslijst/leeslijst.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class KoppelingService {
  constructor(
    private prisma: PrismaService,
    private leeslijstService: LeeslijstService,
  ) {}

  // ---------- Student ----------
  findDocenten() {
    return this.prisma.user.findMany({
      where: { rol: 'docent' },
      select: { id: true, naam: true },
      orderBy: { naam: 'asc' },
    });
  }

  async findMijnDocent(studentId: number) {
    const koppeling = await this.prisma.koppeling.findUnique({
      where: { studentId },
      select: { docent: { select: { id: true, naam: true } } },
    });
    return { docent: koppeling?.docent ?? null };
  }

  // Een student koppelt zichzelf. Opnieuw koppelen vervangt de vorige docent
  async koppelStudentAanDocent(studentId: number, docentId: number) {
    const docent = await this.prisma.user.findUnique({ where: { id: docentId } });
    if (!docent || docent.rol !== 'docent') {
      throw new NotFoundException('Docent niet gevonden');
    }
    return this.prisma.koppeling.upsert({
      where: { studentId },
      update: { docentId },
      create: { studentId, docentId },
      select: { docentId: true },
    });
  }

  async ontkoppel(studentId: number) {
    await this.prisma.koppeling.deleteMany({ where: { studentId } });
    return { ontkoppeld: true };
  }

  // ---------- Docent ----------

  // Alle studenten met een leesprofiel. Alleen naam en de vraag of ze aan deze docent gekoppeld zijn.
  async findStudentenMetProfiel(docentId: number) {
    const studenten = await this.prisma.user.findMany({
      where: { rol: 'student', leesprofiel: { isNot: null } },
      select: {
        id: true,
        naam: true,
        koppelingAlsStudent: { select: { docentId: true } },
      },
      orderBy: { naam: 'asc' },
    });
    return studenten.map((student) => ({
      id: student.id,
      naam: student.naam,
      gekoppeld: student.koppelingAlsStudent?.docentId === docentId,
    }));
  }

  findGekoppeldeStudenten(docentId: number) {
    return this.prisma.user.findMany({
      where: { koppelingAlsStudent: { docentId } },
      select: {
        id: true,
        naam: true,
        leesprofiel: {
          select: { taalniveau: true, genre: true, onderwerp: true, lengte: true, leesdoel: true },
        },
      },
      orderBy: { naam: 'asc' },
    });
  }

  private async controleerKoppeling(docentId: number, studentId: number) {
    const koppeling = await this.prisma.koppeling.findUnique({ where: { studentId } });
    if (!koppeling || koppeling.docentId !== docentId) {
      throw new ForbiddenException('Deze student is niet aan jou gekoppeld');
    }
  }

  async findLeeslijstVanStudent(docentId: number, studentId: number) {
    await this.controleerKoppeling(docentId, studentId);
    return this.leeslijstService.findEigen(studentId);
  }

  async voegTitelToeVoorStudent(docentId: number, studentId: number, titelId: string) {
    await this.controleerKoppeling(docentId, studentId);
    return this.leeslijstService.toevoegen(studentId, titelId, docentId);
  }
}