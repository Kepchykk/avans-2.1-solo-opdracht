import type { ReactNode } from 'react'

// Het label staat in tekst, zodat de soort melding niet alleen aan de kleur te zien is (WCAG 1.4.1).
const LABELS = {
  fout: 'Let op:',
  succes: 'Gelukt:',
  info: 'Goed om te weten:',
} as const

export function Melding({ soort, children }: { soort: keyof typeof LABELS; children: ReactNode }) {
  return (
    <div className={`melding melding--${soort}`} role={soort === 'fout' ? 'alert' : 'status'}>
      <strong>{LABELS[soort]}</strong> {children}
    </div>
  )
}