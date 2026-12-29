import { Link, useLocation } from 'react-router'
import type { LeeslijstItem, Suggestie } from '../api/types'
import { Melding } from '../components/Melding'
import { TitelKaart } from '../components/TitelKaart'
import { ToevoegKnop } from '../components/ToevoegKnop'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function AdviesPage() {
  usePaginaTitel('Mijn leesadvies')
  const location = useLocation()
  const melding = (location.state as { melding?: string } | null)?.melding
  const advies = useGet<Suggestie[]>('/advies')
  const lijst = useGet<LeeslijstItem[]>('/leeslijst')
  const opLijst = new Set((lijst.data ?? []).map((item) => item.titelId))

  return (
    <>
      <h1>Mijn leesadvies</h1>
      {melding && <Melding soort="succes">{melding}</Melding>}
      {advies.laden && <p role="status">Je advies wordt gemaakt...</p>}

      {advies.status === 404 && (
        <Melding soort="info">
          Je hebt nog geen leesprofiel. <Link to="/leesprofiel">Vul eerst je leesprofiel in</Link>, dan krijg je een
          advies.
        </Melding>
      )}
      {advies.fout && advies.status !== 404 && <Melding soort="fout">{advies.fout}</Melding>}

      {advies.data && advies.data.length === 0 && (
        <Melding soort="info">
          We hebben nog geen passende titels gevonden. <Link to="/leesprofiel">Pas je leesprofiel aan</Link> of{' '}
          <Link to="/catalogus">zoek zelf in de catalogus</Link>.
        </Melding>
      )}

      {advies.data && advies.data.length > 0 && (
        <>
          <p>
            Dit zijn {advies.data.length} titels die bij je profiel passen. Wil je andere titels?{' '}
            <Link to="/leesprofiel">Pas je leesprofiel aan</Link>.
          </p>
          <ul className="kaartlijst">
            {advies.data.map((suggestie) => (
              <li key={suggestie.id}>
                <TitelKaart kaart={suggestie}>
                  <ToevoegKnop
                    url="/leeslijst"
                    titelId={suggestie.id}
                    titelNaam={suggestie.titel}
                    opLijst={opLijst.has(suggestie.id)}
                    onToegevoegd={lijst.herlaad}
                  />
                </TitelKaart>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}