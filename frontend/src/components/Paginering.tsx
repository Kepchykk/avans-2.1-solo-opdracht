interface Props {
  pagina: number
  aantalPaginas: number
  onWijzig: (pagina: number) => void
}

export function Paginering({ pagina, aantalPaginas, onWijzig }: Props) {
  if (aantalPaginas <= 1) return null

  return (
    <nav className="paginering" aria-label="Paginering">
      <button type="button" className="knop knop--rand" onClick={() => onWijzig(pagina - 1)} disabled={pagina <= 1}>
        Vorige pagina
      </button>
      <p>
        Pagina {pagina} van {aantalPaginas}
      </p>
      <button
        type="button"
        className="knop knop--rand"
        onClick={() => onWijzig(pagina + 1)}
        disabled={pagina >= aantalPaginas}
      >
        Volgende pagina
      </button>
    </nav>
  )
}