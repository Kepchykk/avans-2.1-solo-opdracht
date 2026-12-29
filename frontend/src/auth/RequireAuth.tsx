import { Navigate, Outlet, useLocation } from 'react-router'
import type { Rol } from '../api/types'
import { useAuth } from './useAuth'

// Route-bewaker (NFR6): niet ingelogd -> inloggen, verkeerde rol -> startpagina met melding.
export function RequireAuth({ rol }: { rol?: Rol }) {
  const { gebruiker, laden } = useAuth()
  const location = useLocation()

  if (laden) return <p role="status">Even laden...</p>
  if (!gebruiker) return <Navigate to="/login" replace state={{ van: location.pathname }} />
  if (rol && gebruiker.rol !== rol) {
    return (
      <Navigate
        to="/"
        replace
        state={{ melding: 'Je hebt geen toegang tot die pagina. Je bent teruggebracht naar de startpagina.' }}
      />
    )
  }
  return <Outlet />
}