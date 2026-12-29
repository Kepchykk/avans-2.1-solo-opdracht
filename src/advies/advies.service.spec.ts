import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdviesService } from './advies.service.js';

describe('AdviesService', () => {
  let service: AdviesService;
  let catalogusServiceMock: { findAll: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    catalogusServiceMock = { findAll: vi.fn() };
    service = new AdviesService(catalogusServiceMock as any);
  });

  it('geeft maximaal 3 suggesties terug, gesorteerd op relevantie', async () => {
    catalogusServiceMock.findAll.mockResolvedValue({
      items: [
        { _id: '1', titel: 'A', beschrijving: '...', type: 'boek', themas: ['vriendschap'], lengte: 'kort' },
        { _id: '2', titel: 'B', beschrijving: '...', type: 'tijdschrift', themas: ['actualiteit'], lengte: 'lang' },
        { _id: '3', titel: 'C', beschrijving: '...', type: 'boek', themas: ['vriendschap'], lengte: 'lang' },
        { _id: '4', titel: 'D', beschrijving: '...', type: 'dichtbundel', themas: ['liefde'], lengte: 'kort' },
      ],
    });

    const profiel = { taalniveau: '3F', genre: 'boek', onderwerp: 'vriendschap', lengte: 'kort' } as any;
    const resultaat = await service.genereerAdvies(profiel);

    expect(resultaat.length).toBeLessThanOrEqual(3);
    expect(resultaat[0].titel).toBe('A');
  });

  it('geeft een lege lijst terug als de catalogus geen titels heeft (randgeval)', async () => {
    catalogusServiceMock.findAll.mockResolvedValue({ items: [] });
    const profiel = { taalniveau: '3F', genre: 'boek', onderwerp: 'vriendschap', lengte: 'kort' } as any;
    const resultaat = await service.genereerAdvies(profiel);
    expect(resultaat).toEqual([]);
  });
});