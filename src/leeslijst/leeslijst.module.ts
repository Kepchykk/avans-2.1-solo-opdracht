import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CatalogusModule } from '../catalogus/catalogus.module.js';
import { LeeslijstController } from './leeslijst.controller.js';
import { LeeslijstService } from './leeslijst.service.js';

@Module({
  imports: [AuthModule, CatalogusModule],
  controllers: [LeeslijstController],
  providers: [LeeslijstService],
  exports: [LeeslijstService],
})
export class LeeslijstModule {}