import { createContext, useContext } from 'react'
import type { Container } from '@/di/container'

export const ContainerContext = createContext<Container | null>(null)

/** Acceso a los casos de uso inyectados desde el composition root. */
export function useContainer(): Container {
  const container = useContext(ContainerContext)
  if (!container) throw new Error('useContainer debe usarse dentro de <ContainerContext.Provider>')
  return container
}
