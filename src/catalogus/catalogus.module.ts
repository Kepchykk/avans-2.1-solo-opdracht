import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Titel, TitelSchema } from './schemas/titel.schema.js';
import { CatalogusController } from './catalogus.controller.js';
import { CatalogusService } from './catalogus.service.js';
 

@Module({
  imports: [MongooseModule.forFeature([{ name: Titel.name, schema: TitelSchema }]), AuthModule],
  controllers: [CatalogusController],
  providers: [CatalogusService],
  exports: [CatalogusService], 
})
export class CatalogusModule {}