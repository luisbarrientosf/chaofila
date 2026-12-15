import { UnauthorizedError, type AdminSession } from '@/domain'
import type { AuthGateway } from '../ports/AuthGateway'
import type { SessionStore } from '../ports/SessionStore'

/** Casos de uso de sesión del panel: iniciar, restaurar y cerrar. */
export class AdminAuth {
  private readonly gateway: AuthGateway
  private readonly store: SessionStore

  constructor(gateway: AuthGateway, store: SessionStore) {
    this.gateway = gateway
    this.store = store
  }

  /** Sesión guardada localmente (sin verificar con el servidor). */
  current(): AdminSession | null {
    return this.store.get()
  }

  async login(email: string, password: string): Promise<AdminSession> {
    const session = await this.gateway.login(email.trim(), password)
    this.store.set(session)
    return session
  }

  /** Verifica la sesión guardada con el servidor; la borra si ya no es válida. */
  async restore(): Promise<AdminSession | null> {
    const saved = this.store.get()
    if (!saved) return null
    try {
      const user = await this.gateway.me(saved.accessToken)
      const session = { ...saved, user }
      this.store.set(session)
      return session
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        this.store.clear()
        return null
      }
      throw error
    }
  }

  logout(): void {
    this.store.clear()
  }
}
