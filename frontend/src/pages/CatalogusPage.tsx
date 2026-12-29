import type { LeeslijstItem } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { CatalogusBrowser } from '../components/CatalogusBrowser'
import { ToevoegKnop } from '../components/ToevoegKnop'
import { useGet } from '../hooks/useGet'
import { usePaginaTitel } from '../hooks/usePaginaTitel'

export default function CatalogusPage() {
  usePaginaTitel('Catalogus')
  const { gebruiker } = useAuth()
  const isStudent = gebruiker?.rol === 'student'
  // Alleen studenten hebben een eigen leeslijst.
  const lijst = useGet<LeeslijstItem[]>(isStudent ? '/leeslijst' : null)
  const opLijst = new Set((lijst.data ?? []).map((item) => item.titelId))

  return (
    <>
      <h1>Catalogus</h1>
      <p>Blader door alle titels. Gebruik de filters om sneller iets te vinden.</p>
      <CatalogusBrowser
        actie={
          isStudent
            ? (titel) => (
                <ToevoegKnop
                  url="/leeslijst"
                  titelId={titel._id}
                  titelNaam={titel.titel}
                  opLijst={opLijst.has(titel._id)}
                  onToegevoegd={lijst.herlaad}
                />
              )
            : undefined
        }
      />
    </>
  )
}