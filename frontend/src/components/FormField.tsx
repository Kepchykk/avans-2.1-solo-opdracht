import { useId } from 'react'

interface Props {
  label: string
  waarde: string
  onChange: (waarde: string) => void
  type?: 'text' | 'email' | 'password'
  verplicht?: boolean
  fout?: string
  hulp?: string
  autoComplete?: string
  maxLength?: number
}

export function FormField({
  label,
  waarde,
  onChange,
  type = 'text',
  verplicht = true,
  fout,
  hulp,
  autoComplete,
  maxLength,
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
      <input
        id={id}
        type={type}
        value={waarde}
        onChange={(e) => onChange(e.target.value)}
        required={verplicht}
        aria-invalid={fout ? true : undefined}
        aria-describedby={beschrijving || undefined}
        autoComplete={autoComplete}
        maxLength={maxLength}
      />
      {fout && (
        <p id={foutId} className="veld-fout">
          {fout}
        </p>
      )}
    </div>
  )
}