import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useBlocker, useNavigate } from 'react-router'
import client from '../api/client'
import { foutTekst } from '../api/fouten'
import type { Leesprofiel, Opties } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { BevestigDialoog } from '../components/BevestigDialoog'
import { FormField } from '../components/FormField'
import { Melding } from '../components/Melding'
import { SelectField } from '../components/SelectField'
import { bewaarConcept, leesConcept, verwijderConcept } from '../concept'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

const LEEG: Leesprofiel = { taalniveau: '', genre: '', onderwerp: '', lengte: '', leesdoel: '' }
const VELDEN = ['taalniveau', 'genre', 'onderwerp', 'lengte', 'leesdoel'] as const
type Veld = (typeof VELDEN)[number]
type Fouten = Partial<Record<Veld, string>>

const FOUT_PER_VELD: Record<Veld, string> = {
  taalniveau: 'Kies je taalniveau.',
  genre: 'Kies een soort tekst.',
  onderwerp: 'Kies een onderwerp.',
  lengte: 'Kies een lengte.',
  leesdoel: 'Vul je leesdoel in.',
}

function isGelijk(a: Leesprofiel, b: Leesprofiel) {
  return VELDEN.every((veld) => a[veld] === b[veld])
}

// De back-end stuurt ook id's en datums mee; er wprden alleen de vijf antwoorden over bijgehouden.
function alleenAntwoorden(p: Leesprofiel): Leesprofiel {
  return { taalniveau: p.taalniveau, genre: p.genre, onderwerp: p.onderwerp, lengte: p.lengte, leesdoel: p.leesdoel }
}

export default function LeesprofielPage() {
  usePaginaTitel('Mijn leesprofiel')
  const { gebruiker } = useAuth()
  const profiel = useGet<Leesprofiel>('/leesprofiel')
  const opties = useGet<Opties>('/catalogus/opties')

  if (!gebruiker || profiel.laden || opties.laden) return <p role="status">Even laden...</p>
  // Een 404 betekent alleen dat er nog geen leesprofiel is. Dat is geen fout.
  if (profiel.fout && profiel.status !== 404) return <Melding soort="fout">{profiel.fout}</Melding>
  if (!opties.data) return <Melding soort="fout">{opties.fout ?? 'De keuzelijsten konden niet worden geladen.'}</Melding>

  return (
    <LeesprofielFormulier
      gebruikerId={gebruiker.id}
      opgeslagenStart={profiel.data ? alleenAntwoorden(profiel.data) : null}
      opties={opties.data}
    />
  )
}

interface FormulierProps {
  gebruikerId: number
  opgeslagenStart: Leesprofiel | null
  opties: Opties
}

function LeesprofielFormulier({ gebruikerId, opgeslagenStart, opties }: FormulierProps) {
  const navigate = useNavigate()
  const [opgeslagen, setOpgeslagen] = useState<Leesprofiel | null>(opgeslagenStart)

  // Beginwaarden: een bewaard concept gaat voor op wat op de server staat.
  const [start] = useState(() => {
    const concept = leesConcept(gebruikerId)
    const basis = opgeslagenStart ?? LEEG
    const waarden = concept ? { ...LEEG, ...concept } : basis
    return { waarden, hersteld: concept !== null && !isGelijk(waarden, basis) }
  })
  const [waarden, setWaarden] = useState<Leesprofiel>(start.waarden)
  const [toonHersteld, setToonHersteld] = useState(start.hersteld)
  const [fouten, setFouten] = useState<Fouten>({})
  const [serverFout, setServerFout] = useState('')
  const [bezig, setBezig] = useState(false)

  const gewijzigd = !isGelijk(waarden, opgeslagen ?? LEEG)

  // bij weg navigeren met niet-opgeslagen wijzigingen vragen om bevestiging.
  const opslaanKlaar = useRef(false)
  const blocker = useBlocker(() => gewijzigd && !opslaanKlaar.current)

  // Ook bij het sluiten of verversen van het tabblad waarschuwt de browser.
  useEffect(() => {
    if (!gewijzigd) return
    const waarschuw = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', waarschuw)
    return () => window.removeEventListener('beforeunload', waarschuw)
  }, [gewijzigd])

  function wijzig(veld: Veld, waarde: string) {
    const nieuw = { ...waarden, [veld]: waarde }
    setWaarden(nieuw)
    setFouten((huidig) => ({ ...huidig, [veld]: undefined }))
    bewaarConcept(gebruikerId, nieuw)
  }

  function maakOngedaan() {
    setWaarden(opgeslagen ?? LEEG)
    setFouten({})
    setToonHersteld(false)
    verwijderConcept(gebruikerId)
  }

  async function opslaan(e: FormEvent) {
    e.preventDefault()
    setServerFout('')
    const nieuweFouten: Fouten = {}
    for (const veld of VELDEN) {
      if (waarden[veld].trim() === '') nieuweFouten[veld] = FOUT_PER_VELD[veld]
    }
    setFouten(nieuweFouten)
    if (Object.keys(nieuweFouten).length > 0) return

    setBezig(true)
    try {
      const body = { ...waarden, leesdoel: waarden.leesdoel.trim() }
      const res = opgeslagen
        ? await client.patch<Leesprofiel>('/leesprofiel', body)
        : await client.post<Leesprofiel>('/leesprofiel', body)
      verwijderConcept(gebruikerId)
      opslaanKlaar.current = true
      setOpgeslagen(alleenAntwoorden(res.data))
      // FR1: bevestiging. FR3: direct daarna de suggesties laten zien.
      navigate('/advies', { state: { melding: 'Je leesprofiel is opgeslagen. Dit zijn je suggesties.' } })
    } catch (err) {
      setServerFout(foutTekst(err))
    } finally {
      setBezig(false)
    }
  }

  const aantalFouten = Object.values(fouten).filter(Boolean).length

  return (
    <>
      <h1>Mijn leesprofiel</h1>
      <p>Beantwoord de vragen. Daarmee zoeken we titels die bij jou passen. Velden met een * zijn verplicht.</p>

      {opgeslagen && (
        <Melding soort="info">
          Je hebt al een leesprofiel. Pas het aan en sla het op. Daarna krijg je een nieuw advies.
        </Melding>
      )}
      {toonHersteld && (
        <Melding soort="info">We hebben je eerdere antwoorden teruggezet. Ze zijn nog niet opgeslagen.</Melding>
      )}
      {aantalFouten > 0 && (
        <Melding soort="fout">
          {aantalFouten === 1
            ? 'Er mist 1 antwoord.'
            : `Er missen ${aantalFouten} antwoorden.`} Kijk bij de velden met een foutmelding.
        </Melding>
      )}
      {serverFout && <Melding soort="fout">{serverFout}</Melding>}

      <form onSubmit={opslaan} noValidate className="formulier">
        <SelectField
          label="Taalniveau"
          hulp="Weet je je niveau niet? Vraag het je docent. 2F is makkelijker dan 3F."
          waarde={waarden.taalniveau}
          onChange={(w) => wijzig('taalniveau', w)}
          opties={opties.niveaus.filter((niveau) => niveau !== '2F-3F')}
          fout={fouten.taalniveau}
        />
        <SelectField
          label="Soort tekst"
          waarde={waarden.genre}
          onChange={(w) => wijzig('genre', w)}
          opties={opties.types}
          fout={fouten.genre}
        />
        <SelectField
          label="Onderwerp"
          waarde={waarden.onderwerp}
          onChange={(w) => wijzig('onderwerp', w)}
          opties={opties.onderwerpen}
          fout={fouten.onderwerp}
        />
        <SelectField
          label="Lengte"
          hulp="Kort is een artikel, blog of gedicht. Lang is een boek."
          waarde={waarden.lengte}
          onChange={(w) => wijzig('lengte', w)}
          opties={opties.lengtes}
          fout={fouten.lengte}
        />
        <FormField
          label="Leesdoel"
          hulp="Bijvoorbeeld: mijn woordenschat vergroten, of lezen voor plezier."
          waarde={waarden.leesdoel}
          onChange={(w) => wijzig('leesdoel', w)}
          maxLength={200}
          fout={fouten.leesdoel}
        />
        <div className="knoppen">
          <button type="submit" className="knop" disabled={bezig}>
            {bezig ? 'Bezig met opslaan...' : 'Opslaan'}
          </button>
          <button type="button" className="knop knop--rand" onClick={maakOngedaan} disabled={!gewijzigd}>
            Wijzigingen ongedaan maken
          </button>
        </div>
      </form>

      {opgeslagen && (
        <p>
          <Link to="/advies">Bekijk je huidige leesadvies</Link>
        </p>
      )}

      <BevestigDialoog
        open={blocker.state === 'blocked'}
        titel="Wijzigingen niet opgeslagen"
        tekst="Je hebt wijzigingen gemaakt die je nog niet hebt opgeslagen. Wil je de pagina toch verlaten? Je antwoorden blijven bewaard op dit apparaat."
        annuleerLabel="Blijf op deze pagina"
        bevestigLabel="Verlaat de pagina"
        onAnnuleer={() => blocker.reset?.()}
        onBevestig={() => blocker.proceed?.()}
      />
    </>
  )
}