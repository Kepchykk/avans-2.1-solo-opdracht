import { Link } from 'react-router'
import type { GekoppeldeStudent, StudentMetProfiel } from '../api/types'
import { Melding } from '../components/Melding'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function DocentDashboard() {
  usePaginaTitel('Mijn studenten')
  const gekoppeld = useGet<GekoppeldeStudent[]>('/koppeling/studenten')
  const metProfiel = useGet<StudentMetProfiel[]>('/koppeling/studenten-met-profiel')

  return (
    <>
      <h1>Mijn studenten</h1>
      <p>
        Een student koppelt zichzelf aan een docent. Je ziet de leeslijst alleen van studenten die aan jou gekoppeld
        zijn.
      </p>

      <h2>Aan mij gekoppeld</h2>
      {gekoppeld.laden && <p role="status">Studenten laden...</p>}
      {gekoppeld.fout && <Melding soort="fout">{gekoppeld.fout}</Melding>}
      {gekoppeld.data && gekoppeld.data.length === 0 && (
        <Melding soort="info">Er is nog geen student aan jou gekoppeld. Studenten kiezen zelf hun docent.</Melding>
      )}
      {gekoppeld.data && gekoppeld.data.length > 0 && (
        <ul className="lijst">
          {gekoppeld.data.map((student) => (
            <li key={student.id}>
              <h3>{student.naam}</h3>
              {student.leesprofiel ? (
                <p>
                  Niveau {student.leesprofiel.taalniveau}, zoekt: {student.leesprofiel.genre},{' '}
                  {student.leesprofiel.onderwerp}, lengte {student.leesprofiel.lengte}.
                </p>
              ) : (
                <p>Deze student heeft nog geen leesprofiel ingevuld.</p>
              )}
              <Link to={`/docent/studenten/${student.id}`}>
                Bekijk de leeslijst van {student.naam}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2>Alle studenten met een leesprofiel</h2>
      {metProfiel.laden && <p role="status">Studenten laden...</p>}
      {metProfiel.fout && <Melding soort="fout">{metProfiel.fout}</Melding>}
      {metProfiel.data && metProfiel.data.length === 0 && (
        <Melding soort="info">Nog geen enkele student heeft een leesprofiel ingevuld.</Melding>
      )}
      {metProfiel.data && metProfiel.data.length > 0 && (
        <ul className="lijst">
          {metProfiel.data.map((student) => (
            <li key={student.id}>
              <h3>{student.naam}</h3>
              <p>{student.gekoppeld ? 'Gekoppeld aan jou' : 'Niet aan jou gekoppeld'}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}