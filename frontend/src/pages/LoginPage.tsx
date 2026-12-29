import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { foutTekst } from '../api/fouten'
import { useAuth } from '../auth/useAuth'
import { FormField } from '../components/FormField'
import { Melding } from '../components/Melding'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function LoginPage() {
  usePaginaTitel('Inloggen')
  const { gebruiker, login } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [wachtwoord, setWachtwoord] = useState('')
  const [fout, setFout] = useState('')
  const [bezig, setBezig] = useState(false)

  // Na het inloggen gaan we terug naar de pagina waar de gebruiker vandaan kwam.
  const van = (location.state as { van?: string } | null)?.van ?? '/'
  if (gebruiker) return <Navigate to={van} replace />

  async function inloggen(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !wachtwoord) {
      setFout('Vul je e-mailadres en wachtwoord in.')
      return
    }
    setBezig(true)
    setFout('')
    try {
      await login(email.trim(), wachtwoord)
    } catch (err) {
      setFout(foutTekst(err))
      setBezig(false)
    }
  }

  return (
    <>
      <h1>Inloggen</h1>
      {params.get('verlopen') && <Melding soort="info">Je sessie is verlopen. Log opnieuw in.</Melding>}
      {fout && <Melding soort="fout">{fout}</Melding>}
      <form onSubmit={inloggen} noValidate className="formulier">
        <FormField label="E-mailadres" type="email" waarde={email} onChange={setEmail} autoComplete="email" />
        <FormField
          label="Wachtwoord"
          type="password"
          waarde={wachtwoord}
          onChange={setWachtwoord}
          autoComplete="current-password"
        />
        <button type="submit" className="knop" disabled={bezig}>
          {bezig ? 'Bezig met inloggen...' : 'Inloggen'}
        </button>
      </form>
      <p>
        Nog geen account? <Link to="/registreren">Maak een account</Link>
      </p>
    </>
  )
}