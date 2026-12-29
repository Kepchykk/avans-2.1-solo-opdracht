import { useId } from 'react'

export interface Optie {
  waarde: string
  label: string
}

interface Props {
  label: string
  waarde: string
  onChange: (waarde: string) => void
  // Een tekst is zowel waarde als label. Een Optie heeft een eigen label (bijvoorbeeld een naam bij een id).
  opties: (string | Optie)[]
  verplicht?: boolean
  fout?: string
  hulp?: string
  leegLabel?: string
}

export function SelectField({
  label,
  waarde,
  onChange,
  opties,
  verplicht = true,
  fout,
  hulp,
  leegLabel = 'Kies een optie',
}: Props) {
  const id = useId()
  const hulpId = `${id}-hulp`
  const foutId = `${id}-fout`
  const beschrijving = [hulp ? hulpId : null, fout ? foutId : null].filter(Boolean).join(' ')

  return (
    <div className="veld">
      <label htmlFor={id}>
        {label}
        {verplicht && (
          <>
            <span aria-hidden="true"> *</span>
            <span className="sr-only"> (verplicht)</span>
          </>
        )}
      </label>
      {hulp && (
        <p id={hulpId} className="hulp">
          {hulp}
        </p>
      )}
      <select
        id={id}
        value={waarde}
        onChange={(e) => onChange(e.target.value)}
        required={verplicht}
        aria-invalid={fout ? true : undefined}
        aria-describedby={beschrijving || undefined}
      >
        <option value="" disabled={verplicht}>
          {leegLabel}
        </option>
        {opties.map((optie) => {
          const { waarde: optieWaarde, label: optieLabel } =
            typeof optie === 'string' ? { waarde: optie, label: optie } : optie
          return (
            <option key={optieWaarde} value={optieWaarde}>
              {optieLabel}
            </option>
          )
        })}
      </select>
      {fout && (
        <p id={foutId} className="veld-fout">
          {fout}
        </p>
      )}
    </div>
  )
}