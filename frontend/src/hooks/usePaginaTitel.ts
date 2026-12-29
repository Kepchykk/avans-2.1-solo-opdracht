import { useEffect } from 'react'

// Elke pagina krijgt een eigen titel (WCAG 2.4.2, level A).
export function usePaginaTitel(titel: string) {
  useEffect(() => {
    document.title = `${titel} - Vrij lezen op maat`
  }, [titel])
}