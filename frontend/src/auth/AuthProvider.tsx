import { useEffect, useState, type ReactNode } from 'react'
import client, { TOKEN_KEY } from '../api/client'
import type { Gebruiker } from '../api/types'
import { wisConcepten } from '../concept'
import { AuthContext, type RegistratieGegevens } from './AuthContext'

async function haalGebruikerOp(): Promise<Gebruiker> {
  const res = await client.get<Gebruiker>('/auth/me')
  return res.data
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [gebruiker, setGebruiker] = useState<Gebruiker | null>(null)
  // Is er een token? Dan weten we pas wie er is ingelogd als /auth/me antwoord geeft.
  const [laden, setLaden] = useState(() => localStorage.getItem(TOKEN_KEY) !== null)

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return
    let actueel = true
    haalGebruikerOp()
      .then((g) => {
        if (actueel) setGebruiker(g)
      })
      .catch(() => {
        // Bij een verlopen token (401) ruimt de interceptor in api/client.ts alles op.
      })
      .finally(() => {
        if (actueel) setLaden(false)
      })
    return () => {
      actueel = false
    }
  }, [])

  async function inloggen(pad: string, body: object): Promise<Gebruiker> {
    const res = await client.post<{ access_token: string }>(pad, body)
    localStorage.setItem(TOKEN_KEY, res.data.access_token)
    const g = await haalGebruikerOp()
    setGebruiker(g)
    return g
  }

  const waarde = {
    gebruiker,
    laden,
    login: (email: string, wachtwoord: string) => inloggen('/auth/login', { email, wachtwoord }),
    registreer: (gegevens: RegistratieGegevens) => inloggen('/auth/signup', gegevens),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY)
      wisConcepten()
      setGebruiker(null)
    },
  }

  return <AuthContext.Provider value={waarde}>{children}</AuthContext.Provider>
}