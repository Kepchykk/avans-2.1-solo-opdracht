import { Injectable } from '@nestjs/common';
import { Leesprofiel } from '@prisma/client';
import { CatalogusService } from '../catalogus/catalogus.service.js';

@Injectable()
export class AdviesService {
  constructor(private catalogusService: CatalogusService) {}

  async genereerAdvies(profiel: Leesprofiel) {
  // Haal alle titels op die passen bij het taalniveau van de student.
    const { items } = await this.catalogusService.findAll({
      niveau: profiel.taalniveau,
      limit: '500',
      page: '1',
    });

    if (items.length === 0) {
      return [];
    }

    const gescoord = items.map((titel) => {
      let score = 0;
      const redenen: string[] = [];

      if (titel.type === profiel.genre) {
        score += 2;
        redenen.push(`het type materiaal (${titel.type}) past bij jouw voorkeur`);
      }
      if (titel.themas.includes(profiel.onderwerp)) {
        score += 2;
        redenen.push(`het thema (${profiel.onderwerp}) sluit aan bij jouw interesse`);
      }
      if (titel.lengte === profiel.lengte) {
        score += 1;
        redenen.push(`de lengte (${titel.lengte}) past bij wat je zoekt`);
      }

      return {
        titel,
        score,
        motivatie: redenen.length > 0 ? redenen.join(', ') : 'past bij jouw taalniveau',
      };
    });

    return gescoord
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ titel, motivatie }) => ({
        id: titel._id,
        titel: titel.titel,
        auteur: titel.auteur,
        beschrijving: titel.beschrijving,
        type: titel.type,
        niveau: titel.niveau,
        url: titel.url ?? null,
        motivatie,
      }));
  }
}