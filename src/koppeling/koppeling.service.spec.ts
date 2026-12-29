import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { KoppelingService } from './koppeling.service.js';

describe('KoppelingService', () => {
  let service: KoppelingService;
  let prismaMock: {
    user: { findMany: ReturnType<typeof vi.fn>; findUnique: ReturnType<typeof vi.fn> };
    koppeling: {
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
    };
  };
  let leeslijstMock: { findEigen: ReturnType<typeof vi.fn>; toevoegen: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    prismaMock = {
      user: { findMany: vi.fn(), findUnique: vi.fn() },
      koppeling: { findUnique: vi.fn(), upsert: vi.fn(), deleteMany: vi.fn() },
    };
    leeslijstMock = { findEigen: vi.fn(), toevoegen: vi.fn() };
    service = new KoppelingService(prismaMock as never, leeslijstMock as never);
  });

  describe('koppelStudentAanDocent', () => {
    it('weigert een id dat niet bestaat', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      await expect(service.koppelStudentAanDocent(1, 99)).rejects.toThrow(NotFoundException);
      expect(prismaMock.koppeling.upsert).not.toHaveBeenCalled();
    });

    it('weigert een gebruiker die geen docent is', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: 2, rol: 'student' });
      await expect(service.koppelStudentAanDocent(1, 2)).rejects.toThrow(NotFoundException);
      expect(prismaMock.koppeling.upsert).not.toHaveBeenCalled();
    });

    it('legt de koppeling vast voor een echte docent', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: 5, rol: 'docent' });
      prismaMock.koppeling.upsert.mockResolvedValue({ docentId: 5 });
      await service.koppelStudentAanDocent(1, 5);
      expect(prismaMock.koppeling.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ where: { studentId: 1 }, create: { studentId: 1, docentId: 5 } }),
      );
    });
  });

  describe('toegang tot leeslijsten (NFR6)', () => {
    it('weigert een docent als de student helemaal niet gekoppeld is', async () => {
      prismaMock.koppeling.findUnique.mockResolvedValue(null);
      await expect(service.findLeeslijstVanStudent(5, 1)).rejects.toThrow(ForbiddenException);
      expect(leeslijstMock.findEigen).not.toHaveBeenCalled();
    });

    it('weigert een docent als de student aan een andere docent gekoppeld is', async () => {
      prismaMock.koppeling.findUnique.mockResolvedValue({ studentId: 1, docentId: 8 });
      await expect(service.findLeeslijstVanStudent(5, 1)).rejects.toThrow(ForbiddenException);
      expect(leeslijstMock.findEigen).not.toHaveBeenCalled();
    });

    it('geeft de leeslijst aan de gekoppelde docent', async () => {
      prismaMock.koppeling.findUnique.mockResolvedValue({ studentId: 1, docentId: 5 });
      leeslijstMock.findEigen.mockResolvedValue([{ id: 1 }]);
      await expect(service.findLeeslijstVanStudent(5, 1)).resolves.toEqual([{ id: 1 }]);
    });

    it('laat een niet-gekoppelde docent geen titel toevoegen', async () => {
      prismaMock.koppeling.findUnique.mockResolvedValue({ studentId: 1, docentId: 8 });
      await expect(service.voegTitelToeVoorStudent(5, 1, 'abc')).rejects.toThrow(ForbiddenException);
      expect(leeslijstMock.toevoegen).not.toHaveBeenCalled();
    });

    it('laat een gekoppelde docent een titel toevoegen en noteert wie het deed', async () => {
      prismaMock.koppeling.findUnique.mockResolvedValue({ studentId: 1, docentId: 5 });
      await service.voegTitelToeVoorStudent(5, 1, 'abc');
      expect(leeslijstMock.toevoegen).toHaveBeenCalledWith(1, 'abc', 5);
    });
  });

  describe('overzichten voor de docent', () => {
    it('geeft nooit het wachtwoord van studenten terug', async () => {
      prismaMock.user.findMany.mockResolvedValue([]);
      await service.findGekoppeldeStudenten(5);
      const { select } = prismaMock.user.findMany.mock.calls[0][0];
      expect(select).toBeDefined();
      expect(select).not.toHaveProperty('wachtwoord');
      expect(select).not.toHaveProperty('email');
    });

    it('markeert welke studenten met een profiel aan deze docent gekoppeld zijn', async () => {
      prismaMock.user.findMany.mockResolvedValue([
        { id: 1, naam: 'Aisha', koppelingAlsStudent: { docentId: 5 } },
        { id: 2, naam: 'Bram', koppelingAlsStudent: { docentId: 8 } },
        { id: 3, naam: 'Chloe', koppelingAlsStudent: null },
      ]);
      const resultaat = await service.findStudentenMetProfiel(5);
      expect(resultaat).toEqual([
        { id: 1, naam: 'Aisha', gekoppeld: true },
        { id: 2, naam: 'Bram', gekoppeld: false },
        { id: 3, naam: 'Chloe', gekoppeld: false },
      ]);
    });
  });

  it('geeft { docent: null } als een student nog niet gekoppeld is', async () => {
    prismaMock.koppeling.findUnique.mockResolvedValue(null);
    await expect(service.findMijnDocent(1)).resolves.toEqual({ docent: null });
  });
});