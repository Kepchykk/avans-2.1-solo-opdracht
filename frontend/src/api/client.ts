import axios from 'axios'

export const TOKEN_KEY = 'leesprofiel-token'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
})

// Stuur het JWT-token bij elk verzoek mee.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Is het token verlopen of ongeldig (401)? Dan sturen we de gebruiker naar de inlogpagina.
client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? ''
      const isInlogpoging = url.startsWith('/auth/login') || url.startsWith('/auth/signup')
      if (!isInlogpoging && localStorage.getItem(TOKEN_KEY)) {
        localStorage.removeItem(TOKEN_KEY)
        window.location.assign('/login?verlopen=1')
      }
    }
    return Promise.reject(error)
  },
)

export default client