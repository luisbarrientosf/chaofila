import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AdminSession } from '@/domain'
import { useContainer } from '../providers/ContainerContext'

type AuthStatus = 'checking' | 'authenticated' | 'anonymous'

interface AuthState {
  status: AuthStatus
  session: AdminSession | null
  login(email: string, password: string): Promise<void>
  logout(): void
}

const AuthContext = createContext<AuthState | null>(null)

/** Estado de sesión del panel: restaura la sesión guardada y expone login/logout. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { adminAuth } = useContainer()
  const [session, setSession] = useState<AdminSession | null>(() => adminAuth.current())
  const [status, setStatus] = useState<AuthStatus>(() =>
    adminAuth.current() ? 'checking' : 'anonymous',
  )

  useEffect(() => {
    let active = true
    adminAuth
      .restore()
      .then((restored) => {
        if (!active) return
        setSession(restored)
        setStatus(restored ? 'authenticated' : 'anonymous')
      })
      .catch(() => {
        // Sin conexión con la API: se mantiene la sesión local; las peticiones mostrarán el error.
        if (active) setStatus(adminAuth.current() ? 'authenticated' : 'anonymous')
      })
    return () => {
      active = false
    }
  }, [adminAuth])

  const login = useCallback(
    async (email: string, password: string) => {
      const next = await adminAuth.login(email, password)
      setSession(next)
      setStatus('authenticated')
    },
    [adminAuth],
  )

  const logout = useCallback(() => {
    adminAuth.logout()
    setSession(null)
    setStatus('anonymous')
  }, [adminAuth])

  const value = useMemo(
    () => ({ status, session, login, logout }),
    [status, session, login, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return auth
}
