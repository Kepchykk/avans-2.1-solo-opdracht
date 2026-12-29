import { createContext } from 'react'
import type { Gebruiker, Rol } from '../api/types.js'

export interface RegistratieGegevens {
  naam: string
  email: string
  wachtwoord: string
  rol: Rol
}

export interface AuthWaarde {
  gebruiker: Gebruiker | null
  laden: boolean
  login: (email: string, wachtwoord: string) => Promise<Gebruiker>
  registreer: (gegevens: RegistratieGegevens) => Promise<Gebruiker>
  logout: () => void
}

export const AuthContext = createContext<AuthWaarde | null>(null)