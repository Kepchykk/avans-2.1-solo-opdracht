import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { LeesprofielService } from './leesprofiel.service.js';

describe('LeesprofielService', () => {
  let service: LeesprofielService;
  let prismaMock: {
    leesprofiel: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prismaMock = {
      leesprofiel: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
    };
    service = new LeesprofielService(prismaMock as never);
  });

  it('creates a profile for the requested student', async () => {
    const dto = { taalniveau: '3F', genre: 'fantasy', onderwerp: 'avontuur' } as any;
    const profiel = { studentId: 7, ...dto };
    prismaMock.leesprofiel.findUnique.mockResolvedValue(null);
    prismaMock.leesprofiel.create.mockResolvedValue(profiel);

    await expect(service.create(7, dto)).resolves.toEqual(profiel);
    expect(prismaMock.leesprofiel.create).toHaveBeenCalledWith({ data: { studentId: 7, ...dto } });
  });

  it('rejects creating a second profile for the same student', async () => {
    prismaMock.leesprofiel.findUnique.mockResolvedValue({ studentId: 7 });

    await expect(service.create(7, {} as any)).rejects.toThrow(ConflictException);
    expect(prismaMock.leesprofiel.create).not.toHaveBeenCalled();
  });

  it('throws not found when the student has no profile', async () => {
    prismaMock.leesprofiel.findUnique.mockResolvedValue(null);

    await expect(service.findEigen(7)).rejects.toThrow(NotFoundException);
  });

  it('updates an existing profile by student id', async () => {
    const dto = { taalniveau: '2F', genre: 'stripverhaal' } as any;
    const updatedProfile = { studentId: 7, ...dto };
    prismaMock.leesprofiel.findUnique.mockResolvedValue({ studentId: 7 });
    prismaMock.leesprofiel.update.mockResolvedValue(updatedProfile);

    await expect(service.update(7, dto)).resolves.toEqual(updatedProfile);
    expect(prismaMock.leesprofiel.update).toHaveBeenCalledWith({
      where: { studentId: 7 },
      data: dto,
    });
  });

  it('does not update a profile that does not exist', async () => {
    prismaMock.leesprofiel.findUnique.mockResolvedValue(null);

    await expect(service.update(7, {} as any)).rejects.toThrow(NotFoundException);
    expect(prismaMock.leesprofiel.update).not.toHaveBeenCalled();
  });
});