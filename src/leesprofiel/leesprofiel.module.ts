import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LeesprofielController } from './leesprofiel.controller.js';
import { LeesprofielService } from './leesprofiel.service.js';

@Module({
  imports: [AuthModule],
  controllers: [LeesprofielController],
  providers: [LeesprofielService],
  exports: [LeesprofielService],
})
export class LeesprofielModule {}