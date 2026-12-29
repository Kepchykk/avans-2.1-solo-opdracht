import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { LeesprofielDto } from './dto/leesprofiel.dto.js';

@Injectable()
export class LeesprofielService {
  constructor(private prisma: PrismaService) {}

  async create(studentId: number, dto: LeesprofielDto) {
    const bestaand = await this.prisma.leesprofiel.findUnique({ where: { studentId } });
    if (bestaand) {
      throw new ConflictException('Er bestaat al een leesprofiel voor deze student, gebruik update in plaats van create');
    }
    return this.prisma.leesprofiel.create({ data: { studentId, ...dto } });
  }

  async findEigen(studentId: number) {
    const profiel = await this.prisma.leesprofiel.findUnique({ where: { studentId } });
    if (!profiel) {
      throw new NotFoundException('Nog geen leesprofiel ingevuld');
    }
    return profiel;
  }

  async update(studentId: number, dto: LeesprofielDto) {
    await this.findEigen(studentId); // gooit 404 als het niet bestaat
    return this.prisma.leesprofiel.update({ where: { studentId }, data: dto });
  }
}