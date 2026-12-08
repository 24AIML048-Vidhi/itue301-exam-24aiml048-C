
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  useState
} from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'medislot_auth'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        user: null,
        token: null,
        role: null
      }
    } catch {
      return {
        user: null,
        token: null,
        role: null
      }
    }
  })

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [auth])

  const login = useCallback(async (email, password) => {
    const user = {
      id: Date.now().toString(),
      name: email?.split('@')[0] || 'Guest',
      email: email || 'guest@medislot.local',
      role: 'patient'
    }

    const next = {
      user,
      token: 'frontend-demo-token',
      role: 'patient'
    }

    setAuth(next)
    return next
  }, [])

  const logout = useCallback(() => {
    setAuth({
      user: null,
      token: null,
      role: null
    })
  }, [])

  const value = useMemo(() => ({
    ...auth,
    login,
    logout
  }), [auth, login, logout])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
