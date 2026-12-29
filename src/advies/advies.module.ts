import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CatalogusModule } from '../catalogus/catalogus.module.js';
import { LeesprofielModule } from '../leesprofiel/leesprofiel.module.js';
import { AdviesController } from './advies.controller.js';
import { AdviesService } from './advies.service.js';

@Module({
  imports: [AuthModule, CatalogusModule, LeesprofielModule],
  controllers: [AdviesController],
  providers: [AdviesService],
})
export class AdviesModule {}