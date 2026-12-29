import { Link, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Melding } from '../components/Melding'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

const STUDENT_ACTIES = [
  { naar: '/leesprofiel', titel: 'Vul je leesprofiel in', uitleg: 'Vertel wat je graag leest. Daar baseren we je advies op.' },
  { naar: '/advies', titel: 'Bekijk je leesadvies', uitleg: 'Zie welke titels bij jou passen en waarom.' },
  { naar: '/catalogus', titel: 'Zoek zelf in de catalogus', uitleg: 'Filter op niveau, soort tekst, onderwerp en lengte.' },
  { naar: '/leeslijst', titel: 'Bekijk je leeslijst', uitleg: 'Houd bij wat je wilt lezen en wat je al gelezen hebt.' },
  { naar: '/mijn-docent', titel: 'Kies je docent', uitleg: 'Je docent kan dan je leeslijst bekijken en titels toevoegen.' },
]

const DOCENT_ACTIES = [
  { naar: '/docent', titel: 'Bekijk je studenten', uitleg: 'Zie wie aan jou gekoppeld is en wat zij lezen.' },
  { naar: '/catalogus', titel: 'Bekijk de catalogus', uitleg: 'Zoek titels om aan een leeslijst toe te voegen.' },
]

export default function HomePage() {
  usePaginaTitel('Start')
  const { gebruiker } = useAuth()
  const location = useLocation()
  const melding = (location.state as { melding?: string } | null)?.melding

  if (!gebruiker) return null
  const acties = gebruiker.rol === 'student' ? STUDENT_ACTIES : DOCENT_ACTIES

  return (
    <>
      <h1>Hallo {gebruiker.naam}</h1>
      {melding && <Melding soort="fout">{melding}</Melding>}
      <h2>Wat wil je doen?</h2>
      <ul className="acties">
        {acties.map((actie) => (
          <li key={actie.naar}>
            <Link to={actie.naar}>{actie.titel}</Link>
            <p>{actie.uitleg}</p>
          </li>
        ))}
      </ul>
    </>
  )
}