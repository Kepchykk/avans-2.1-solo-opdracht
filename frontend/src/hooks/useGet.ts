import { useCallback, useEffect, useState } from 'react'
import client from '../api/client'
import { foutStatus, foutTekst } from '../api/fouten'

type Params = Record<string, string | number | undefined>

interface Antwoord<T> {
  sleutel: string
  data?: T
  fout?: string
  status?: number
}

// Haalt data op bij de back-end. Geef `null` als pad om (nog) niets op te halen.
export function useGet<T>(pad: string | null, params?: Params) {
  const paramsJson = JSON.stringify(params ?? {})
  const sleutel = pad === null ? '' : `${pad}?${paramsJson}`
  const [antwoord, setAntwoord] = useState<Antwoord<T> | null>(null)
  const [versie, setVersie] = useState(0)

  useEffect(() => {
    if (pad === null) return
    let actueel = true
    const nieuweSleutel = `${pad}?${paramsJson}`
    client
      .get<T>(pad, { params: JSON.parse(paramsJson) })
      .then((res) => {
        if (actueel) setAntwoord({ sleutel: nieuweSleutel, data: res.data })
      })
      .catch((err: unknown) => {
        if (actueel) {
          setAntwoord({ sleutel: nieuweSleutel, fout: foutTekst(err), status: foutStatus(err) })
        }
      })
    return () => {
      actueel = false
    }
  }, [pad, paramsJson, versie])

  const herlaad = useCallback(() => setVersie((v) => v + 1), [])
  const klaar = antwoord !== null && antwoord.sleutel === sleutel

  return {
    data: klaar ? antwoord.data : undefined,
    // Laatste succesvolle data, ook als er al een nieuw verzoek loopt (voorkomt flikkeren bij filteren).
    vorige: antwoord?.data,
    fout: klaar ? antwoord.fout : undefined,
    status: klaar ? antwoord.status : undefined,
    laden: pad !== null && !klaar,
    herlaad,
  }
}