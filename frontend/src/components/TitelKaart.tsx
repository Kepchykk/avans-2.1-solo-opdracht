import type { ReactNode } from 'react'

export interface KaartTitel {
  titel: string
  auteur?: string
  beschrijving: string
  type?: string
  niveau?: string
  lengte?: string
  themas?: string[]
  url?: string | null
  motivatie?: string
}

// De gekleurde rand links (de "boekrug") laat het niveau zien. De tekst "Niveau ..." staat er ook bij.
function niveauKlasse(niveau?: string) {
  switch (niveau) {
    case '2F':
      return 'niveau-2f'
    case '3F':
      return 'niveau-3f'
    case '3F+':
      return 'niveau-3fplus'
    case '2F-3F':
      return 'niveau-2f3f'
    default:
      return 'niveau-onbekend'
  }
}

export function TitelKaart({ kaart, children }: { kaart: KaartTitel; children?: ReactNode }) {
  const veiligeUrl = kaart.url && /^https?:\/\//.test(kaart.url) ? kaart.url : null
  const heeftAuteur = kaart.auteur && kaart.auteur !== 'Onbekend'
  const heeftNiveau = kaart.niveau && kaart.niveau !== 'onbekend'

  return (
    <article className={`kaart ${niveauKlasse(kaart.niveau)}`}>
      <h3>{kaart.titel}</h3>
      {heeftAuteur && <p className="auteur">{kaart.auteur}</p>}
      <ul className="labels" aria-label="Kenmerken">
        {heeftNiveau && <li>Niveau {kaart.niveau}</li>}
        {kaart.type && <li>{kaart.type}</li>}
        {kaart.lengte && <li>Lengte: {kaart.lengte}</li>}
      </ul>
      <p>{kaart.beschrijving}</p>
      {kaart.motivatie && (
        <p className="motivatie">
          <strong>Waarom dit bij jou past:</strong> {kaart.motivatie}
        </p>
      )}
      {kaart.themas && kaart.themas.length > 0 && <p className="themas">Thema&apos;s: {kaart.themas.join(', ')}</p>}
      {veiligeUrl && (
        <p>
          <a href={veiligeUrl} target="_blank" rel="noopener noreferrer">
            Lees online
            <span className="sr-only"> (opent in een nieuw tabblad)</span>
          </a>
        </p>
      )}
      {children && <div className="kaart-acties">{children}</div>}
    </article>
  )
}