import { createBrowserRouter } from 'react-router'
import { RequireAuth } from './auth/RequireAuth.tsx'
import { Layout } from './components/Layout'
import AdviesPage from './pages/AdviesPage'
import CatalogusPage from './pages/CatalogusPage'
import DocentDashboard from './pages/DocentDashboard'
import DocentStudentPage from './pages/DocentStudentPage'
import HomePage from './pages/HomePage'
import LeeslijstPage from './pages/LeeslijstPage'
import LeesprofielPage from './pages/LeesprofielPage'
import LoginPage from './pages/LoginPage'
import MijnDocentPage from './pages/MijnDocentPage'
import NietGevondenPage from './pages/NietGevondenPage'
import RegistratiePage from './pages/RegistratiePage'

// Een "data router" is nodig voor useBlocker (waarschuwing bij niet-opgeslagen wijzigingen, FR2).
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/registreren', element: <RegistratiePage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/catalogus', element: <CatalogusPage /> },
          {
            element: <RequireAuth rol="student" />,
            children: [
              { path: '/leesprofiel', element: <LeesprofielPage /> },
              { path: '/advies', element: <AdviesPage /> },
              { path: '/leeslijst', element: <LeeslijstPage /> },
              { path: '/mijn-docent', element: <MijnDocentPage /> },
            ],
          },
          {
            element: <RequireAuth rol="docent" />,
            children: [
              { path: '/docent', element: <DocentDashboard /> },
              { path: '/docent/studenten/:studentId', element: <DocentStudentPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NietGevondenPage /> },
    ],
  },
])