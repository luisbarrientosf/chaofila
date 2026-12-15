import type { AdminSession } from '@/domain'

/** Puerto de salida: dónde se guarda la sesión del panel entre recargas. */
export interface SessionStore {
  get(): AdminSession | null
  set(session: AdminSession): void
  clear(): void
}
