import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import '../styles/panel.css'
import { AuthProvider, useAuth } from './AuthContext'
import { LoginPage } from './LoginPage'
import { PanelPage } from './PanelPage'

function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'checking') return <p className="panel-loading">Verificando sesión…</p>
  if (status === 'anonymous') {
    return <Navigate to="/panel/login" replace state={{ from: location.pathname }} />
  }
  return children
}

/** Rutas del panel de administración (`/panel`, `/panel/login`). */
export default function PanelRoutes() {
  useEffect(() => {
    // El panel no debe aparecer en buscadores.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const previousTitle = document.title
    document.title = 'Panel | Chao Fila!'
    return () => {
      meta.remove()
      document.title = previousTitle
    }
  }, [])

  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route
          index
          element={
            <RequireAuth>
              <PanelPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/panel" replace />} />
      </Routes>
    </AuthProvider>
  )
}
