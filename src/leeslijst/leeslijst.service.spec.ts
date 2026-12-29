import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { LeeslijstService } from './leeslijst.service.js';

describe('LeeslijstService', () => {
  let service: LeeslijstService;
  let prismaMock: {
    leeslijstItem: {
      findUnique: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };
  let catalogusMock: {
    findById: ReturnType<typeof vi.fn>;
    findByIds: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaMock = {
      leeslijstItem: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
    };
    catalogusMock = { findById: vi.fn(), findByIds: vi.fn() };
    service = new LeeslijstService(prismaMock as never, catalogusMock as never);
  });

  describe('toevoegen', () => {
    it('rejects a title that is not in the catalogus', async () => {
      catalogusMock.findById.mockResolvedValue(null);

      await expect(service.toevoegen(7, 'title-1', 7)).rejects.toThrow(NotFoundException);
      expect(prismaMock.leeslijstItem.findUnique).not.toHaveBeenCalled();
    });

    it('rejects a title that is already on the reading list', async () => {
      catalogusMock.findById.mockResolvedValue({ _id: 'title-1' });
      prismaMock.leeslijstItem.findUnique.mockResolvedValue({ id: 12 });

      await expect(service.toevoegen(7, 'title-1', 7)).rejects.toThrow(ConflictException);
      expect(prismaMock.leeslijstItem.create).not.toHaveBeenCalled();
    });

    it('stores who added a valid title', async () => {
      catalogusMock.findById.mockResolvedValue({ _id: 'title-1' });
      prismaMock.leeslijstItem.findUnique.mockResolvedValue(null);
      prismaMock.leeslijstItem.create.mockResolvedValue({ id: 12 });

      await expect(service.toevoegen(7, 'title-1', 3)).resolves.toEqual({ id: 12 });
      expect(prismaMock.leeslijstItem.create).toHaveBeenCalledWith({
        data: { studentId: 7, titelId: 'title-1', toegevoegdDoorId: 3 },
      });
    });
  });

  it('combines list items with catalog titles and supplies a fallback for removed titles', async () => {
    prismaMock.leeslijstItem.findMany.mockResolvedValue([
      { id: 1, titelId: 'title-1', status: 'gelezen', toegevoegdDoorId: 3 },
      { id: 2, titelId: 'removed-title', status: 'niet_gelezen', toegevoegdDoorId: 7 },
    ]);
    catalogusMock.findByIds.mockResolvedValue([
      { _id: 'title-1', titel: 'Avonturenboek', auteur: 'A. Schrijver', beschrijving: 'Een verhaal', url: 'https://example.com' },
    ]);

    await expect(service.findEigen(7)).resolves.toEqual([
      {
        id: 1,
        titelId: 'title-1',
        status: 'gelezen',
        toegevoegdDoorId: 3,
        titel: 'Avonturenboek',
        auteur: 'A. Schrijver',
        beschrijving: 'Een verhaal',
        url: 'https://example.com',
      },
      {
        id: 2,
        titelId: 'removed-title',
        status: 'niet_gelezen',
        toegevoegdDoorId: 7,
        titel: 'Titel niet meer beschikbaar',
        auteur: '',
        beschrijving: '',
        url: null,
      },
    ]);
    expect(catalogusMock.findByIds).toHaveBeenCalledWith(['title-1', 'removed-title']);
  });

  it('toggles the status of an item owned by the requester', async () => {
    prismaMock.leeslijstItem.findUnique.mockResolvedValue({ id: 12, studentId: 7, status: 'gelezen' });
    prismaMock.leeslijstItem.update.mockResolvedValue({ id: 12, status: 'niet_gelezen' });

    await expect(service.toggleStatus(12, 7)).resolves.toEqual({ id: 12, status: 'niet_gelezen' });
    expect(prismaMock.leeslijstItem.update).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: 'niet_gelezen' },
    });
  });

  it('rejects toggling another student’s item', async () => {
    prismaMock.leeslijstItem.findUnique.mockResolvedValue({ id: 12, studentId: 8, status: 'gelezen' });

    await expect(service.toggleStatus(12, 7)).rejects.toThrow(ForbiddenException);
    expect(prismaMock.leeslijstItem.update).not.toHaveBeenCalled();
  });

  it('returns not found when the requested reading-list item does not exist', async () => {
    prismaMock.leeslijstItem.findUnique.mockResolvedValue(null);

    await expect(service.toggleStatus(12, 7)).rejects.toThrow(NotFoundException);
    expect(prismaMock.leeslijstItem.update).not.toHaveBeenCalled();
  });
});