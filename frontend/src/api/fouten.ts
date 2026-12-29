import axios from 'axios'

export function foutStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function foutTekst(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Er is geen verbinding met de server. Controleer je internet en probeer het opnieuw.'
    }
    const { status, data } = error.response
    if (status === 400) return 'Controleer je invoer en probeer het opnieuw.'
    if (status === 403) return 'Je hebt hier geen toegang toe.'
    if (typeof data?.message === 'string') return data.message
  }
  return 'Er ging iets mis. Probeer het later opnieuw.'
}