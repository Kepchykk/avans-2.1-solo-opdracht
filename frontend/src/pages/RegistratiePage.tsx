import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import type { Rol } from '../api/types'
import { foutTekst } from '../api/fouten'
import { useAuth } from '../auth/useAuth'
import { FormField } from '../components/FormField'
import { Melding } from '../components/Melding'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

type Fouten = Partial<Record<'naam' | 'email' | 'wachtwoord' | 'rol', string>>

export default function RegistratiePage() {
  usePaginaTitel('Account maken')
  const { gebruiker, registreer } = useAuth()
  const [naam, setNaam] = useState('')
  const [email, setEmail] = useState('')
  const [wachtwoord, setWachtwoord] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')
  const [fouten, setFouten] = useState<Fouten>({})
  const [serverFout, setServerFout] = useState('')
  const [bezig, setBezig] = useState(false)

  // Een nieuwe student vult eerst het leesprofiel in, een docent gaat naar het overzicht.
  if (gebruiker) return <Navigate to={gebruiker.rol === 'student' ? '/leesprofiel' : '/docent'} replace />

  async function maakAccount(e: FormEvent) {
    e.preventDefault()
    const nieuw: Fouten = {}
    if (!naam.trim()) nieuw.naam = 'Vul je naam in.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) nieuw.email = 'Vul een geldig e-mailadres in, bijvoorbeeld naam@school.nl.'
    if (wachtwoord.length < 8) nieuw.wachtwoord = 'Je wachtwoord moet minstens 8 tekens hebben.'
    if (!rol) nieuw.rol = 'Kies of je student of docent bent.'
    setFouten(nieuw)
    setServerFout('')
    if (Object.keys(nieuw).length > 0 || !rol) return

    setBezig(true)
    try {
      await registreer({ naam: naam.trim(), email: email.trim(), wachtwoord, rol })
    } catch (err) {
      setServerFout(foutTekst(err))
      setBezig(false)
    }
  }

  return (
    <>
      <h1>Account maken</h1>
      <p>Velden met een * zijn verplicht.</p>
      {serverFout && <Melding soort="fout">{serverFout}</Melding>}
      <form onSubmit={maakAccount} noValidate className="formulier">
        <FormField label="Naam" waarde={naam} onChange={setNaam} fout={fouten.naam} autoComplete="name" />
        <FormField
          label="E-mailadres"
          type="email"
          waarde={email}
          onChange={setEmail}
          fout={fouten.email}
          autoComplete="email"
        />
        <FormField
          label="Wachtwoord"
          type="password"
          waarde={wachtwoord}
          onChange={setWachtwoord}
          fout={fouten.wachtwoord}
          hulp="Minstens 8 tekens."
          autoComplete="new-password"
        />
        <fieldset className="veld">
          <legend>
            Ik ben
            <span aria-hidden="true"> *</span>
            <span className="sr-only"> (verplicht)</span>
          </legend>
          {(['student', 'docent'] as const).map((optie) => (
            <label key={optie} className="keuze">
              <input type="radio" name="rol" value={optie} checked={rol === optie} onChange={() => setRol(optie)} />
              {optie === 'student' ? 'Student' : 'Docent'}
            </label>
          ))}
          {fouten.rol && <p className="veld-fout">{fouten.rol}</p>}
        </fieldset>
        <button type="submit" className="knop" disabled={bezig}>
          {bezig ? 'Bezig...' : 'Account maken'}
        </button>
      </form>
      <p>
        Heb je al een account? <Link to="/login">Log in</Link>
      </p>
    </>
  )
}