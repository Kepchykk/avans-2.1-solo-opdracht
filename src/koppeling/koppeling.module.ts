import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LeeslijstModule } from '../leeslijst/leeslijst.module.js';
import { KoppelingController } from './koppeling.controller.js';
import { KoppelingService } from './koppeling.service.js';

@Module({
  imports: [AuthModule, LeeslijstModule],
  controllers: [KoppelingController],
  providers: [KoppelingService],
})
export class KoppelingModule {}