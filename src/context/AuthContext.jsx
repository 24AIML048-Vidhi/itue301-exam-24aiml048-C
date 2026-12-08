
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'medislot_auth'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
          user: null,
          token: null,
          role: null
        }
      )
    } catch {
      return {
        user: null,
        token: null,
        role: null
      }
    }
  })

  // Save login information in localStorage
  useEffect(() => {
    if (auth.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [auth])

  // Demo login: no backend or password verification
  const login = async (email, password) => {
    const user = {
      id: 'demo-user',
      name: email?.trim()
        ? email.split('@')[0]
        : 'Guest User',
      email: email?.trim() || 'guest@medislot.local',
      role: 'patient'
    }

    const next = {
      user,
      token: 'medislot-demo-token',
      role: 'patient'
    }

    setAuth(next)
    return next
  }

  // Logout
  const logout = () => {
    setAuth({
      user: null,
      token: null,
      role: null
    })
  }

  const value = useMemo(
    () => ({
      ...auth,
      login,
      logout
    }),
    [auth]
  )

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
