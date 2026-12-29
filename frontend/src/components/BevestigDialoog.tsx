import { useEffect, useId, useRef } from 'react'

interface Props {
  open: boolean
  titel: string
  tekst: string
  bevestigLabel: string
  annuleerLabel: string
  onBevestig: () => void
  onAnnuleer: () => void
}

// Gebruikt het ingebouwde <dialog>-element: toetsenbord (Esc), focus en schermlezers werken vanzelf.
export function BevestigDialoog({
  open,
  titel,
  tekst,
  bevestigLabel,
  annuleerLabel,
  onBevestig,
  onAnnuleer,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titelId = useId()

  useEffect(() => {
    const dialoog = ref.current
    if (!dialoog) return
    if (open && !dialoog.open) dialoog.showModal()
    if (!open && dialoog.open) dialoog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titelId}
      onCancel={(e) => {
        e.preventDefault()
        onAnnuleer()
      }}
    >
      <h2 id={titelId}>{titel}</h2>
      <p>{tekst}</p>
      <div className="knoppen">
        <button type="button" className="knop" onClick={onAnnuleer} autoFocus>
          {annuleerLabel}
        </button>
        <button type="button" className="knop knop--rand" onClick={onBevestig}>
          {bevestigLabel}
        </button>
      </div>
    </dialog>
  )
}