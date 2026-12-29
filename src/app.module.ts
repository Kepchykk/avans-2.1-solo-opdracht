import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { LeesprofielModule } from './leesprofiel/leesprofiel.module.js';
import { CatalogusModule } from './catalogus/catalogus.module.js';
import { KoppelingModule } from './koppeling/koppeling.module.js';
import { LeeslijstModule } from './leeslijst/leeslijst.module.js';
import { AdviesModule } from './advies/advies.module.js';

@Module({
imports: [
PrismaModule,
MongooseModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    uri: config.get<string>('MONGODB_URI'),
  }),
}),
LeesprofielModule,
CatalogusModule,
AuthModule,
KoppelingModule,
LeeslijstModule,
AdviesModule,
ConfigModule.forRoot({
envFilePath: '.env',
isGlobal: true,
}),
],
controllers: [AppController],
providers: [AppService],
})
export class AppModule {}
