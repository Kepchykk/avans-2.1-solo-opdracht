import { useState } from 'react'
import { Link } from 'react-router'
import client from '../api/client'
import { foutTekst } from '../api/fouten'
import type { LeeslijstItem } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { Melding } from '../components/Melding'
import { TitelKaart } from '../components/TitelKaart'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function LeeslijstPage() {
  usePaginaTitel('Mijn leeslijst')
  const { gebruiker } = useAuth()
  const lijst = useGet<LeeslijstItem[]>('/leeslijst')
  const [fout, setFout] = useState('')

  async function wissel(item: LeeslijstItem) {
    setFout('')
    try {
      await client.patch(`/leeslijst/${item.id}/toggle`)
      lijst.herlaad()
    } catch (err) {
      setFout(foutTekst(err))
    }
  }

  const items = lijst.data ?? []
  const aantalGelezen = items.filter((item) => item.status === 'gelezen').length

  return (
    <>
      <h1>Mijn leeslijst</h1>
      {lijst.laden && !lijst.data && (
        <div className="leeslijst-skeleton" role="status" aria-label="Je leeslijst wordt geladen" aria-busy="true">
          <span className="sr-only">Je leeslijst wordt geladen...</span>
          <ul className="kaartlijst" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <li className="kaart-skelet" key={item}>
                <span className="skelet-regel skelet-regel--titel" />
                <span className="skelet-regel skelet-regel--auteur" />
                <span className="skelet-regel skelet-regel--label" />
                <span className="skelet-regel skelet-regel--beschrijving" />
                <span className="skelet-regel skelet-regel--kort" />
              </li>
            ))}
          </ul>
        </div>
      )}
      {lijst.fout && <Melding soort="fout">{lijst.fout}</Melding>}
      {fout && <Melding soort="fout">{fout}</Melding>}

      {lijst.data && items.length === 0 && (
        <Melding soort="info">
          Je leeslijst is nog leeg. Kijk bij <Link to="/advies">je advies</Link> of in de{' '}
          <Link to="/catalogus">catalogus</Link> en zet een titel op je lijst.
        </Melding>
      )}

      {items.length > 0 && (
        <>
          <p role="status">
            {aantalGelezen} van {items.length} gelezen
          </p>
          <ul className="kaartlijst">
            {items.map((item) => (
              <li key={item.id}>
                <TitelKaart kaart={item}>
                  <p className={item.status === 'gelezen' ? 'status status--gelezen' : 'status'}>
                    Status: {item.status === 'gelezen' ? 'Gelezen' : 'Nog niet gelezen'}
                  </p>
                  {gebruiker && item.toegevoegdDoorId !== gebruiker.id && (
                    <p className="hulp">Deze titel is door je docent toegevoegd.</p>
                  )}
                  <label className="keuze">
                    <input type="checkbox" checked={item.status === 'gelezen'} onChange={() => wissel(item)} />
                    Ik heb dit gelezen
                    <span className="sr-only">: {item.titel}</span>
                  </label>
                </TitelKaart>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}