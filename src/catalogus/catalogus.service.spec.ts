import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogusService } from './catalogus.service.js';

describe('CatalogusService', () => {
  let service: CatalogusService;
  let findQuery: {
    sort: ReturnType<typeof vi.fn>;
    skip: ReturnType<typeof vi.fn>;
    limit: ReturnType<typeof vi.fn>;
    exec: ReturnType<typeof vi.fn>;
  };
  let countQuery: { exec: ReturnType<typeof vi.fn> };
  let titelModelMock: {
    find: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    distinct: ReturnType<typeof vi.fn>;
    aggregate: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    findQuery = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([{ _id: 'title-1' }]),
    };
    countQuery = { exec: vi.fn().mockResolvedValue(12) };
    titelModelMock = {
      find: vi.fn().mockReturnValue(findQuery),
      countDocuments: vi.fn().mockReturnValue(countQuery),
      findById: vi.fn(),
      distinct: vi.fn(),
      aggregate: vi.fn(),
    };
    service = new CatalogusService(titelModelMock as never);
  });

  it('filters compatible levels and other requested fields, then paginates the results', async () => {
    const resultaat = await service.findAll({
      niveau: '3F',
      type: 'boek',
      lengte: 'kort',
      onderwerp: 'avontuur',
      page: '2',
      limit: '5',
    });

    expect(titelModelMock.find).toHaveBeenCalledWith({
      niveau: { $in: ['3F', '2F-3F'] },
      type: 'boek',
      lengte: 'kort',
      themas: 'avontuur',
    });
    expect(findQuery.sort).toHaveBeenCalledWith({ titel: 1 });
    expect(findQuery.skip).toHaveBeenCalledWith(5);
    expect(findQuery.limit).toHaveBeenCalledWith(5);
    expect(resultaat).toEqual({
      items: [{ _id: 'title-1' }],
      totaal: 12,
      pagina: 2,
      aantalPaginas: 3,
    });
  });

  it('clamps invalid pagination values to supported limits', async () => {
    await service.findAll({ page: '0', limit: '999' });

    expect(findQuery.skip).toHaveBeenCalledWith(0);
    expect(findQuery.limit).toHaveBeenCalledWith(500);
  });

  it('returns distinct options in display order and only sufficiently common topics', async () => {
    const distinctValues: Record<string, string[]> = {
      niveau: ['3F+', '3F', '2F-3F', '2F', '1F'],
      type: ['tijdschrift', 'boek'],
      lengte: ['lang', 'kort'],
    };
    const aggregateQuery = { exec: vi.fn().mockResolvedValue([{ _id: 'avontuur', aantal: 4 }]) };
    titelModelMock.distinct.mockImplementation((field: string) => ({
      exec: vi.fn().mockResolvedValue(distinctValues[field]),
    }));
    titelModelMock.aggregate.mockReturnValue(aggregateQuery);

    await expect(service.findOpties()).resolves.toEqual({
      niveaus: ['2F', '2F-3F', '3F', '3F+'],
      types: ['boek', 'tijdschrift'],
      lengtes: ['kort', 'lang'],
      onderwerpen: ['avontuur'],
    });
    expect(titelModelMock.aggregate).toHaveBeenCalledWith([
      { $unwind: '$themas' },
      { $group: { _id: '$themas', aantal: { $sum: 1 } } },
      { $match: { aantal: { $gte: 3 } } },
      { $sort: { aantal: -1, _id: 1 } },
    ]);
  });
});