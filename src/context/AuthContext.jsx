import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
const AuthContext = createContext(null)
const EMPTY = { user: null, token: null, role: null }
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('medislot_auth')) || EMPTY } catch { return EMPTY }
  })
  useEffect(() => {
    if (auth.token) localStorage.setItem('medislot_auth', JSON.stringify(auth))
    else localStorage.removeItem('medislot_auth')
  }, [auth])
  const login = async (email, password, role) => {
    const data = await api.login(email, password, role)
    const next = { user: data.user, token: data.token, role: data.user.role }
    setAuth(next); return next
  }
  const register = async payload => api.register(payload)
  const logout = () => setAuth(EMPTY)
  const value = useMemo(() => ({ ...auth, login, register, logout }), [auth])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
