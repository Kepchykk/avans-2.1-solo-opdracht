import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ToevoegenDto } from '../leeslijst/dto/toevoegen.dto.js';
import { KoppelDto } from './dto/koppel.dto.js';
import { KoppelingService } from './koppeling.service.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('koppeling')
export class KoppelingController {
  constructor(private readonly koppelingService: KoppelingService) {}

  // ---------- Student ----------

  @Roles('student')
  @Get('docenten')
  findDocenten() {
    return this.koppelingService.findDocenten();
  }

  @Roles('student')
  @Get('mijn-docent')
  findMijnDocent(@Req() req: { user: { userId: number } }) {
    return this.koppelingService.findMijnDocent(req.user.userId);
  }

  @Roles('student')
  @Post()
  koppel(@Req() req: { user: { userId: number } }, @Body() dto: KoppelDto) {
    return this.koppelingService.koppelStudentAanDocent(req.user.userId, dto.docentId);
  }

  @Roles('student')
  @Delete()
  ontkoppel(@Req() req: { user: { userId: number } }) {
    return this.koppelingService.ontkoppel(req.user.userId);
  }

  // ---------- Docent ----------

  @Roles('docent')
  @Get('studenten-met-profiel')
  findStudentenMetProfiel(@Req() req: { user: { userId: number } }) {
    return this.koppelingService.findStudentenMetProfiel(req.user.userId);
  }

  @Roles('docent')
  @Get('studenten')
  findGekoppeldeStudenten(@Req() req: { user: { userId: number } }) {
    return this.koppelingService.findGekoppeldeStudenten(req.user.userId);
  }

  @Roles('docent')
  @Get('studenten/:studentId/leeslijst')
  findLeeslijst(@Req() req: { user: { userId: number } }, @Param('studentId', ParseIntPipe) studentId: number) {
    return this.koppelingService.findLeeslijstVanStudent(req.user.userId, studentId);
  }

  @Roles('docent')
  @Post('studenten/:studentId/leeslijst')
  voegToe(
    @Req() req: { user: { userId: number } },
    @Param('studentId', ParseIntPipe) studentId: number,
    @Body() dto: ToevoegenDto,
  ) {
    return this.koppelingService.voegTitelToeVoorStudent(req.user.userId, studentId, dto.titelId);
  }
}