import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CatalogusQueryDto } from './dto/catalogus-query.dto.js';
import { Titel, TitelDocument } from './schemas/titel.schema.js';

// De volgorde waarin niveaus in keuzelijsten staan (makkelijk -> moeilijk).
const NIVEAU_VOLGORDE = ['2F', '2F-3F', '3F', '3F+'];
// Een thema moet minstens zo vaak voorkomen, anders levert kiezen bijna nooit resultaat op.
const MIN_TITELS_PER_ONDERWERP = 3;

@Injectable()
export class CatalogusService {
  constructor(@InjectModel(Titel.name) private titelModel: Model<TitelDocument>) {}

  async findAll(query: CatalogusQueryDto) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (query.niveau) {
      // Een titel met niveau 2F-3F is geschikt voor zowel 2F- als 3F-lezers.
      filter.niveau = ['2F', '3F'].includes(query.niveau) ? { $in: [query.niveau, '2F-3F'] } : query.niveau;
    }
    if (query.type) filter.type = query.type;
    if (query.lengte) filter.lengte = query.lengte;
    // themas is een lijst: dit matcht elke titel waar het gekozen thema in voorkomt.
    if (query.onderwerp) filter.themas = query.onderwerp;

    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(500, Math.max(1, Number(query.limit ?? 10)));
    const skip = (page - 1) * limit;

    const [items, totaal] = await Promise.all([
      this.titelModel.find(filter).sort({ titel: 1 }).skip(skip).limit(limit).exec(),
      this.titelModel.countDocuments(filter).exec(),
    ]);

    return { items, totaal, pagina: page, aantalPaginas: Math.ceil(totaal / limit) };
  }

  findById(id: string) {
    return this.titelModel.findById(id).exec();
  }

  findByIds(ids: string[]) {
    return this.titelModel.find({ _id: { $in: ids } }).exec();
  }

  // De keuzelijsten komen uit de catalogus zelf, zodat ze altijd overeenkomen met de echte data.
  async findOpties() {
    const [niveaus, types, lengtes, themaTellingen] = await Promise.all([
      this.titelModel.distinct('niveau').exec(),
      this.titelModel.distinct('type').exec(),
      this.titelModel.distinct('lengte').exec(),
      this.titelModel
        .aggregate<{ _id: string; aantal: number }>([
          { $unwind: '$themas' },
          { $group: { _id: '$themas', aantal: { $sum: 1 } } },
          { $match: { aantal: { $gte: MIN_TITELS_PER_ONDERWERP } } },
          { $sort: { aantal: -1, _id: 1 } },
        ])
        .exec(),
    ]);

    return {
      niveaus: NIVEAU_VOLGORDE.filter((niveau) => niveaus.includes(niveau)),
      types: [...types].sort(),
      lengtes: [...lengtes].sort(),
      onderwerpen: themaTellingen.map((thema) => thema._id),
    };
  }
}