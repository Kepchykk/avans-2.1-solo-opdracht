import { Link } from 'react-router'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function NietGevondenPage() {
  usePaginaTitel('Pagina niet gevonden')
  return (
    <>
      <h1>Deze pagina bestaat niet</h1>
      <p>
        Controleer het adres, of ga terug naar de <Link to="/">startpagina</Link>.
      </p>
    </>
  )
}