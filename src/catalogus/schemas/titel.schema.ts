import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TitelDocument = HydratedDocument<Titel>;

@Schema()
export class Titel {
  @Prop({ required: true })
  titel: string;

  @Prop({ required: true })
  auteur: string;

  @Prop({ required: true })
  beschrijving: string;

  @Prop({ required: true })
  type: string; // bv. "boek", "boek - thriller", "tijdschrift", "dichtbundel"

  @Prop({ required: true })
  niveau: string; // bv. "2F", "3F", "3F+", "2F-3F"

  @Prop({ type: [String], default: [] })
  themas: string[];

  @Prop({ required: true })
  lengte: string; // "kort" of "lang" — aanname, zie README

  @Prop()
  url?: string; // alleen bij online artikelen en blogposts
}

export const TitelSchema = SchemaFactory.createForClass(Titel);