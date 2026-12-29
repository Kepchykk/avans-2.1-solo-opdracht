import { Controller, Get, Post, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { LeesprofielService } from './leesprofiel.service.js';
import { LeesprofielDto } from './dto/leesprofiel.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('leesprofiel')
export class LeesprofielController {
  constructor(private readonly leesprofielService: LeesprofielService) {}

  @Post()
  create(@Req() req: { user: { userId: string } }, @Body() dto: LeesprofielDto) {
    return this.leesprofielService.create(Number(req.user.userId), dto);
  }

  @Get()
  findEigen(@Req() req: { user: { userId: string } }) {
    return this.leesprofielService.findEigen(Number(req.user.userId));
  }

  @Patch()
  update(@Req() req: { user: { userId: string } } , @Body() dto: LeesprofielDto) {
    return this.leesprofielService.update(Number(req.user.userId), dto);
  }
}