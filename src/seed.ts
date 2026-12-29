import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { readFileSync } from 'fs';
import { AppModule } from './app.module.js';
import { Titel } from './catalogus/schemas/titel.schema.js';
import { Model } from 'mongoose';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const titelModel = app.get<Model<Titel>>(getModelToken(Titel.name));

  const data = JSON.parse(readFileSync('src/catalogus/data/catalogus-seed.json', 'utf-8'));

  await titelModel.deleteMany({});
  await titelModel.insertMany(data);

  console.log(`Seed voltooid: ${data.length} titels toegevoegd`);
  await app.close();
}

void seed();