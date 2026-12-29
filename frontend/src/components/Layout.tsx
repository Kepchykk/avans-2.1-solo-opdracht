import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { AuthProvider } from '../auth/AuthProvider'
import { useAuth } from '../auth/useAuth'

const STUDENT_MENU = [
  { naar: '/', tekst: 'Start', end: true },
  { naar: '/leesprofiel', tekst: 'Mijn leesprofiel' },
  { naar: '/advies', tekst: 'Mijn advies' },
  { naar: '/catalogus', tekst: 'Catalogus' },
  { naar: '/leeslijst', tekst: 'Mijn leeslijst' },
  { naar: '/mijn-docent', tekst: 'Mijn docent' },
]

const DOCENT_MENU = [
  { naar: '/', tekst: 'Start', end: true },
  { naar: '/docent', tekst: 'Mijn studenten' },
  { naar: '/catalogus', tekst: 'Catalogus' },
]

function Pagina() {
  const { gebruiker, logout } = useAuth()
  const navigate = useNavigate()
  const menu = gebruiker?.rol === 'student' ? STUDENT_MENU : gebruiker?.rol === 'docent' ? DOCENT_MENU : []

  function uitloggen() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <a className="skip-link" href="#inhoud">
        Ga naar de inhoud
      </a>
      <header className="kop">
        <div className="kop-binnen">
          <Link className="merk" to="/">
            Vrij lezen op maat
          </Link>
          {menu.length > 0 && (
            <nav aria-label="Hoofdmenu">
              <ul>
                {menu.map((item) => (
                  <li key={item.naar}>
                    <NavLink to={item.naar} end={item.end}>
                      {item.tekst}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="gebruiker">
            {gebruiker ? (
              <>
                <span>Ingelogd als {gebruiker.naam}</span>
                <button type="button" className="knop knop--licht" onClick={uitloggen}>
                  Uitloggen
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Inloggen</Link>
                <Link to="/registreren">Account maken</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main id="inhoud" tabIndex={-1}>
        <div className="pagina">
          <Outlet />
        </div>
      </main>
    </>
  )
}

// De AuthProvider staat binnen de router, zodat alle pagina's weten wie er is ingelogd.
export function Layout() {
  return (
    <AuthProvider>
      <Pagina />
    </AuthProvider>
  )
}