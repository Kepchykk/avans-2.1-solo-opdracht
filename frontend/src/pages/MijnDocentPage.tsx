import { useState, type FormEvent } from 'react'
import client from '../api/client'
import { foutTekst } from '../api/fouten'
import type { Docent } from '../api/types'
import { Melding } from '../components/Melding'
import { SelectField } from '../components/SelectField'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function MijnDocentPage() {
  usePaginaTitel('Mijn docent')
  const huidig = useGet<{ docent: Docent | null }>('/koppeling/mijn-docent')
  const docenten = useGet<Docent[]>('/koppeling/docenten')
  const [keuze, setKeuze] = useState('')
  const [fout, setFout] = useState('')
  const [succes, setSucces] = useState('')
  const [bezig, setBezig] = useState(false)

  const lijst = docenten.data ?? []
  const naamPerId = new Map(lijst.map((d) => [String(d.id), d.naam]))

  async function koppel(e: FormEvent) {
    e.preventDefault()
    setFout('')
    setSucces('')
    if (!keuze) {
      setFout('Kies eerst een docent.')
      return
    }
    setBezig(true)
    try {
      await client.post('/koppeling', { docentId: Number(keuze) })
      setSucces(`Je bent gekoppeld aan ${naamPerId.get(keuze) ?? 'je docent'}.`)
      setKeuze('')
      huidig.herlaad()
    } catch (err) {
      setFout(foutTekst(err))
    } finally {
      setBezig(false)
    }
  }

  async function ontkoppel() {
    setFout('')
    setSucces('')
    try {
      await client.delete('/koppeling')
      setSucces('Je bent niet meer gekoppeld aan een docent.')
      huidig.herlaad()
    } catch (err) {
      setFout(foutTekst(err))
    }
  }

  return (
    <>
      <h1>Mijn docent</h1>
      <p>Als je jezelf koppelt aan een docent, kan die docent jouw leeslijst bekijken en titels toevoegen.</p>

      {succes && <Melding soort="succes">{succes}</Melding>}
      {fout && <Melding soort="fout">{fout}</Melding>}
      {huidig.fout && <Melding soort="fout">{huidig.fout}</Melding>}
      {docenten.fout && <Melding soort="fout">{docenten.fout}</Melding>}

      {huidig.data &&
        (huidig.data.docent ? (
          <>
            <p role="status">
              Je bent nu gekoppeld aan <strong>{huidig.data.docent.naam}</strong>.
            </p>
            <button type="button" className="knop knop--rand" onClick={ontkoppel}>
              Koppeling stoppen
            </button>
          </>
        ) : (
          <p role="status">Je bent nog niet gekoppeld aan een docent.</p>
        ))}

      <h2>{huidig.data?.docent ? 'Kies een andere docent' : 'Kies je docent'}</h2>
      {docenten.data && lijst.length === 0 ? (
        <Melding soort="info">Er zijn nog geen docenten met een account.</Melding>
      ) : (
        <form onSubmit={koppel} noValidate className="formulier">
          <SelectField
            label="Docent"
            leegLabel="Kies een docent"
            waarde={keuze}
            onChange={setKeuze}
            opties={lijst.map((d) => ({ waarde: String(d.id), label: d.naam }))}
          />
          <button type="submit" className="knop" disabled={bezig}>
            {bezig ? 'Bezig...' : 'Koppel mij'}
          </button>
        </form>
      )}
    </>
  )
}