import { useState } from 'react'
import client from '../api/client.js'
import { foutStatus, foutTekst } from '../api/fouten.js'

interface Props {
  url: string
  titelId: string
  titelNaam: string
  opLijst: boolean
  onToegevoegd: () => void
  labelToevoegen?: string
  labelOpLijst?: string
}

// Zet een titel op een leeslijst. Student: eigen lijst (/leeslijst). Docent: lijst van een gekoppelde student.
export function ToevoegKnop({
  url,
  titelId,
  titelNaam,
  opLijst,
  onToegevoegd,
  labelToevoegen = 'Zet op mijn leeslijst',
  labelOpLijst = 'Staat op je leeslijst',
}: Props) {
  const [bezig, setBezig] = useState(false)
  const [fout, setFout] = useState('')

  async function voegToe() {
    setBezig(true)
    setFout('')
    try {
      await client.post(url, { titelId })
      onToegevoegd()
    } catch (err) {
      // 409 = staat er al op. Dat is voor de gebruiker hetzelfde resultaat.
      if (foutStatus(err) === 409) onToegevoegd()
      else setFout(foutTekst(err))
    } finally {
      setBezig(false)
    }
  }

  if (opLijst) {
    return (
      <p className="op-lijst">
        <span aria-hidden="true">✓ </span>
        {labelOpLijst}
      </p>
    )
  }

  return (
    <div>
      <button
        type="button"
        className="knop"
        onClick={voegToe}
        disabled={bezig}
        aria-label={`${labelToevoegen}: ${titelNaam}`}
      >
        {bezig ? 'Bezig...' : labelToevoegen}
      </button>
      {fout && (
        <p className="veld-fout" role="alert">
          {fout}
        </p>
      )}
    </div>
  )
}