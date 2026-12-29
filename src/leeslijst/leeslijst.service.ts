import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CatalogusService } from '../catalogus/catalogus.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class LeeslijstService {
  constructor(
    private prisma: PrismaService,
    private catalogusService: CatalogusService,
  ) {}

  async toevoegen(studentId: number, titelId: string, toegevoegdDoorId: number) {
    const titel = await this.catalogusService.findById(titelId);
    if (!titel) {
      throw new NotFoundException('Deze titel bestaat niet in de catalogus');
    }

    const bestaand = await this.prisma.leeslijstItem.findUnique({
      where: { studentId_titelId: { studentId, titelId } },
    });
    if (bestaand) {
      throw new ConflictException('Deze titel staat al op de leeslijst');
    }

    return this.prisma.leeslijstItem.create({
      data: { studentId, titelId, toegevoegdDoorId },
    });
  }

  // Combineert de leeslijst (Postgres) met de titelgegevens (MongoDB).
  async findEigen(studentId: number) {
    const items = await this.prisma.leeslijstItem.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });

    const titels = await this.catalogusService.findByIds(items.map((i) => i.titelId));
    const titelPerId = new Map(titels.map((t) => [t._id.toString(), t]));

    return items.map((item) => {
      const titel = titelPerId.get(item.titelId);
      return {
        id: item.id,
        titelId: item.titelId,
        status: item.status,
        toegevoegdDoorId: item.toegevoegdDoorId,
        titel: titel?.titel ?? 'Titel niet meer beschikbaar',
        auteur: titel?.auteur ?? '',
        beschrijving: titel?.beschrijving ?? '',
        url: titel?.url ?? null,
      };
    });
  }

  async toggleStatus(itemId: number, aanvragerId: number) {
    const item = await this.prisma.leeslijstItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Leeslijst-item niet gevonden');
    if (item.studentId !== aanvragerId) {
      throw new ForbiddenException('Dit is niet jouw leeslijst-item');
    }
    return this.prisma.leeslijstItem.update({
      where: { id: itemId },
      data: { status: item.status === 'gelezen' ? 'niet_gelezen' : 'gelezen' },
    });
  }
}