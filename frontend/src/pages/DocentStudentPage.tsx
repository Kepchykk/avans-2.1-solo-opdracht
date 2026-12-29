import { Link, useParams } from 'react-router'
import type { GekoppeldeStudent, LeeslijstItem } from '../api/types'
import { CatalogusBrowser } from '../components/CatalogusBrowser'
import { Melding } from '../components/Melding'
import { TitelKaart } from '../components/TitelKaart'
import { ToevoegKnop } from '../components/ToevoegKnop'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function DocentStudentPage() {
  const { studentId } = useParams()
  const id = Number(studentId)
  const geldig = Number.isInteger(id) && id > 0
  const leesPad = `/koppeling/studenten/${id}/leeslijst`

  const leeslijst = useGet<LeeslijstItem[]>(geldig ? leesPad : null)
  const studenten = useGet<GekoppeldeStudent[]>('/koppeling/studenten')
  const student = studenten.data?.find((s) => s.id === id)
  const opLijst = new Set((leeslijst.data ?? []).map((item) => item.titelId))
  const naam = student?.naam ?? 'student'

  usePaginaTitel(`Leeslijst van ${naam}`)

  if (!geldig) {
    return <Melding soort="fout">Dit is geen geldige student.</Melding>
  }

  // De back-end geeft 403 als de student niet aan deze docent is gekoppeld (NFR6).
  if (leeslijst.status === 403) {
    return (
      <>
        <h1>Geen toegang</h1>
        <Melding soort="fout">Deze student is niet aan jou gekoppeld. Je kunt de leeslijst niet bekijken.</Melding>
        <p>
          <Link to="/docent">Terug naar mijn studenten</Link>
        </p>
      </>
    )
  }

  const items = leeslijst.data ?? []

  return (
    <>
      <p>
        <Link to="/docent">Terug naar mijn studenten</Link>
      </p>
      <h1>Leeslijst van {naam}</h1>

      {student?.leesprofiel && (
        <p>
          Leesprofiel: niveau {student.leesprofiel.taalniveau}, zoekt {student.leesprofiel.genre} over{' '}
          {student.leesprofiel.onderwerp}, lengte {student.leesprofiel.lengte}. Leesdoel: {student.leesprofiel.leesdoel}
        </p>
      )}

      {leeslijst.laden && <p role="status">Leeslijst laden...</p>}
      {leeslijst.fout && <Melding soort="fout">{leeslijst.fout}</Melding>}
      {leeslijst.data && items.length === 0 && <Melding soort="info">Deze leeslijst is nog leeg.</Melding>}

      {items.length > 0 && (
        <ul className="kaartlijst">
          {items.map((item) => (
            <li key={item.id}>
              <TitelKaart kaart={item}>
                <p className={item.status === 'gelezen' ? 'status status--gelezen' : 'status'}>
                  Status: {item.status === 'gelezen' ? 'Gelezen' : 'Nog niet gelezen'}
                </p>
              </TitelKaart>
            </li>
          ))}
        </ul>
      )}

      <h2>Titel toevoegen aan deze leeslijst</h2>
      <CatalogusBrowser
        actie={(titel) => (
          <ToevoegKnop
            url={leesPad}
            titelId={titel._id}
            titelNaam={titel.titel}
            opLijst={opLijst.has(titel._id)}
            onToegevoegd={leeslijst.herlaad}
            labelToevoegen="Voeg toe aan de leeslijst"
            labelOpLijst="Staat op de leeslijst"
          />
        )}
      />
    </>
  )
}