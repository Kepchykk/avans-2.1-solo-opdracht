import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AdviesService } from './advies.service.js';
import { LeesprofielService } from '../leesprofiel/leesprofiel.service.js';

@UseGuards(JwtAuthGuard)
@Controller('advies')
export class AdviesController {
  constructor(
    private adviesService: AdviesService,
    private leesprofielService: LeesprofielService,
  ) {}

  @Get()
  async getAdvies(@Req() req: Request & { user: { userId: number } }) {
    const profiel = await this.leesprofielService.findEigen(req.user.userId);
    return this.adviesService.genereerAdvies(profiel);
  }
}