import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { SignUpDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async signUp(signupDto: SignUpDto) {
    const { naam, email, wachtwoord, rol } = signupDto;

    const bestaandeUser = await this.prisma.user.findUnique({ where: { email } });
    if (bestaandeUser) {
      throw new ConflictException('Er bestaat al een account met dit e-mailadres');
    }

    const hashedWachtwoord = await bcrypt.hash(wachtwoord, 10);

    const user = await this.prisma.user.create({
      data: { naam, email, wachtwoord: hashedWachtwoord, rol },
    });

    return this.genereerToken(user.id, user.rol);
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, naam: true, email: true, rol: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }

  async login(loginDto: LoginDto) {
    const { email, wachtwoord } = loginDto;

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Ongeldige inloggegevens');
    }

    const wachtwoordKlopt = await bcrypt.compare(wachtwoord, user.wachtwoord);
    if (!wachtwoordKlopt) {
      throw new UnauthorizedException('Ongeldige inloggegevens');
    }

    return this.genereerToken(user.id, user.rol);
  }

  private genereerToken(userId: number, rol: string) {
    const payload = { sub: userId, rol };
    return { access_token: this.jwtService.sign(payload) };
  }
}