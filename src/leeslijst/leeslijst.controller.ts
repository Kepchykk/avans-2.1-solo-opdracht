import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { LeeslijstService } from './leeslijst.service.js';
import { ToevoegenDto } from './dto/toevoegen.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('leeslijst')
export class LeeslijstController {
  constructor(private readonly leeslijstService: LeeslijstService) {}

  @Post()
  toevoegen(@Req() req: { user: { userId: number } }, @Body() dto: ToevoegenDto) {
    return this.leeslijstService.toevoegen(req.user.userId, dto.titelId, req.user.userId);
  }

  @Get()
  findEigen(@Req() req: { user: { userId: number } }) {
    return this.leeslijstService.findEigen(req.user.userId);
  }

  @Patch(':id/toggle')
  toggle(@Req() req: { user: { userId: number } }, @Param('id') id: string) {
    return this.leeslijstService.toggleStatus(Number(id), req.user.userId);
  }
}