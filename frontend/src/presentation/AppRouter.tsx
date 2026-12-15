import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { App } from './App'

// El panel se carga aparte para no agrandar el bundle del sitio público.
const PanelRoutes = lazy(() => import('./panel/PanelRoutes'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route
          path="/panel/*"
          element={
            <Suspense fallback={<p className="panel-loading">Cargando panel…</p>}>
              <PanelRoutes />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
