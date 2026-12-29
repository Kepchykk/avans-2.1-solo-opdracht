import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prismaMock: {
    user: { findUnique: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
  };
  let jwtMock: { sign: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    prismaMock = { user: { findUnique: vi.fn(), create: vi.fn() } };
    jwtMock = { sign: vi.fn().mockReturnValue('nep-token') };
    service = new AuthService(prismaMock as any, jwtMock as any);
  });

  it('signUp weigert een e-mailadres dat al bestaat', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 1 });

    await expect(
      service.signUp({ naam: 'Test', email: 'a@a.nl', wachtwoord: 'wachtwoord123', rol: 'student' } as any),
    ).rejects.toThrow(ConflictException);
  });

  it('signUp slaat het wachtwoord gehasht op en geeft een token terug', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({ id: 5, rol: 'student' });

    const resultaat = await service.signUp({
      naam: 'Test', email: 'a@a.nl', wachtwoord: 'wachtwoord123', rol: 'student',
    } as any);

    const opgeslagenWachtwoord = prismaMock.user.create.mock.calls[0][0].data.wachtwoord;
    expect(opgeslagenWachtwoord).not.toBe('wachtwoord123');
    expect(resultaat).toEqual({ access_token: 'nep-token' });
  });

  it('login geeft 401 bij een onbekend e-mailadres', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({ email: 'onbekend@a.nl', wachtwoord: 'wachtwoord123' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login geeft 401 bij een fout wachtwoord', async () => {
    const hash = await bcrypt.hash('juist-wachtwoord', 10);
    prismaMock.user.findUnique.mockResolvedValue({ id: 3, rol: 'docent', wachtwoord: hash });

    await expect(
      service.login({ email: 'a@a.nl', wachtwoord: 'fout-wachtwoord' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login zet de rol in het token bij juiste gegevens', async () => {
    const hash = await bcrypt.hash('juist-wachtwoord', 10);
    prismaMock.user.findUnique.mockResolvedValue({ id: 3, rol: 'docent', wachtwoord: hash });

    const resultaat = await service.login({ email: 'a@a.nl', wachtwoord: 'juist-wachtwoord' });

    expect(jwtMock.sign).toHaveBeenCalledWith({ sub: 3, rol: 'docent' });
    expect(resultaat).toEqual({ access_token: 'nep-token' });
  });
});