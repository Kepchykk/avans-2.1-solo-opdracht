import { useContext } from 'react'
import { AuthContext } from './AuthContext'

export function useAuth() {
  const waarde = useContext(AuthContext)
  if (!waarde) throw new Error('useAuth moet binnen een AuthProvider gebruikt worden')
  return waarde
}