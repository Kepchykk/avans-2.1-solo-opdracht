import { useState, type ReactNode } from 'react'
import type { CatalogusResultaat, Opties, Titel } from '../api/types'
import { useGet } from '../hooks/useGet'
import { Melding } from './Melding'
import { Paginering } from './Paginering'
import { SelectField } from './SelectField'
import { TitelKaart } from './TitelKaart'

interface Filters {
  niveau: string
  type: string
  onderwerp: string
  lengte: string
}

const GEEN_FILTERS: Filters = { niveau: '', type: '', onderwerp: '', lengte: '' }
const PER_PAGINA = 10

// Catalogus met filters en paginering. Gebruikt door studenten én docenten:
// `actie` bepaalt welke knop onder elke titel staat.
export function CatalogusBrowser({ actie }: { actie?: (titel: Titel) => ReactNode }) {
  const [filters, setFilters] = useState<Filters>(GEEN_FILTERS)
  const [pagina, setPagina] = useState(1)
  const opties = useGet<Opties>('/catalogus/opties')
  const resultaat = useGet<CatalogusResultaat>('/catalogus', {
    niveau: filters.niveau || undefined,
    type: filters.type || undefined,
    onderwerp: filters.onderwerp || undefined,
    lengte: filters.lengte || undefined,
    page: pagina,
    limit: PER_PAGINA,
  })

  const getoond = resultaat.data ?? resultaat.vorige
  const heeftFilters = Object.values(filters).some((waarde) => waarde !== '')

  function wijzigFilter(naam: keyof Filters, waarde: string) {
    setFilters({ ...filters, [naam]: waarde })
    setPagina(1)
  }

  function wisFilters() {
    setFilters(GEEN_FILTERS)
    setPagina(1)
  }

  function naarPagina(nieuw: number) {
    setPagina(nieuw)
    window.scrollTo({ top: 0 })
  }

  return (
    <div>
      <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filters voor de catalogus">
        <SelectField
          label="Niveau"
          verplicht={false}
          leegLabel="Alle niveaus"
          waarde={filters.niveau}
          onChange={(w) => wijzigFilter('niveau', w)}
          opties={opties.data?.niveaus ?? []}
        />
        <SelectField
          label="Soort tekst"
          verplicht={false}
          leegLabel="Alle soorten"
          waarde={filters.type}
          onChange={(w) => wijzigFilter('type', w)}
          opties={opties.data?.types ?? []}
        />
        <SelectField
          label="Onderwerp"
          verplicht={false}
          leegLabel="Alle onderwerpen"
          waarde={filters.onderwerp}
          onChange={(w) => wijzigFilter('onderwerp', w)}
          opties={opties.data?.onderwerpen ?? []}
        />
        <SelectField
          label="Lengte"
          verplicht={false}
          leegLabel="Alle lengtes"
          waarde={filters.lengte}
          onChange={(w) => wijzigFilter('lengte', w)}
          opties={opties.data?.lengtes ?? []}
        />
        <div className="veld veld--knop">
          <button type="button" className="knop knop--rand" onClick={wisFilters} disabled={!heeftFilters}>
            Filters wissen
          </button>
        </div>
      </form>

      {opties.fout && <Melding soort="fout">{opties.fout}</Melding>}
      {resultaat.fout && <Melding soort="fout">{resultaat.fout}</Melding>}

      <p role="status" className="telling">
        {getoond
          ? `${getoond.totaal} ${getoond.totaal === 1 ? 'titel' : 'titels'} gevonden`
          : resultaat.fout
            ? ''
            : 'Titels laden...'}
      </p>

      {getoond && getoond.totaal === 0 && (
        <Melding soort="info">Er zijn geen titels met deze filters. Haal een filter weg of wis alle filters.</Melding>
      )}

      {getoond && (
        <div aria-busy={resultaat.laden}>
          <ul className="kaartlijst">
            {getoond.items.map((titel) => (
              <li key={titel._id}>
                <TitelKaart kaart={titel}>{actie?.(titel)}</TitelKaart>
              </li>
            ))}
          </ul>
          <Paginering pagina={getoond.pagina} aantalPaginas={getoond.aantalPaginas} onWijzig={naarPagina} />
        </div>
      )}
    </div>
  )
}