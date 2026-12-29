export type Rol = 'student' | 'docent'
export type LeesStatus = 'gelezen' | 'niet_gelezen'

export interface Gebruiker {
  id: number
  naam: string
  email: string
  rol: Rol
}

export interface Leesprofiel {
  taalniveau: string
  genre: string
  onderwerp: string
  lengte: string
  leesdoel: string
}

export interface Titel {
  _id: string
  titel: string
  auteur: string
  beschrijving: string
  type: string
  niveau: string
  themas: string[]
  lengte: string
  url?: string
}

export interface CatalogusResultaat {
  items: Titel[]
  totaal: number
  pagina: number
  aantalPaginas: number
}

export interface Opties {
  niveaus: string[]
  types: string[]
  lengtes: string[]
  onderwerpen: string[]
}

export interface Suggestie {
  id: string
  titel: string
  auteur: string
  beschrijving: string
  type: string
  niveau: string
  url: string | null
  motivatie: string
}

export interface LeeslijstItem {
  id: number
  titelId: string
  status: LeesStatus
  toegevoegdDoorId: number
  titel: string
  auteur: string
  beschrijving: string
  url: string | null
}

export interface Docent {
  id: number
  naam: string
}

export interface StudentMetProfiel {
  id: number
  naam: string
  gekoppeld: boolean
}

export interface GekoppeldeStudent {
  id: number
  naam: string
  leesprofiel: Leesprofiel | null
}