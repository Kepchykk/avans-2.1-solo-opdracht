import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CatalogusService } from './catalogus.service.js';
import { CatalogusQueryDto } from './dto/catalogus-query.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('catalogus')
export class CatalogusController {
  constructor(private readonly catalogusService: CatalogusService) {}

  @Get('opties')
  findOpties() {
    return this.catalogusService.findOpties();
  }

  @Get()
  findAll(@Query() query: CatalogusQueryDto) {
    return this.catalogusService.findAll(query);
  }
}