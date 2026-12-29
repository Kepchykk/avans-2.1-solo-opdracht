import type { Leesprofiel } from './api/types'

// Een nog niet opgeslagen leesprofiel bewaren we per gebruiker op dit apparaat (FR1).
const PREFIX = 'leesprofiel-concept-'

export function leesConcept(gebruikerId: number): Leesprofiel | null {
  try {
    const tekst = localStorage.getItem(PREFIX + gebruikerId)
    return tekst ? (JSON.parse(tekst) as Leesprofiel) : null
  } catch {
    return null
  }
}

export function bewaarConcept(gebruikerId: number, profiel: Leesprofiel) {
  try {
    localStorage.setItem(PREFIX + gebruikerId, JSON.stringify(profiel))
  } catch {
    // Opslag vol of geblokkeerd: het formulier blijft werken, alleen het concept wordt niet bewaard.
  }
}

export function verwijderConcept(gebruikerId: number) {
  localStorage.removeItem(PREFIX + gebruikerId)
}

export function wisConcepten() {
  Object.keys(localStorage)
    .filter((sleutel) => sleutel.startsWith(PREFIX))
    .forEach((sleutel) => localStorage.removeItem(sleutel))
}