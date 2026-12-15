import type { SessionStore } from '@/application'
import type { AdminSession } from '@/domain'

const KEY = 'chaofila.panel.session'

/** Guarda la sesión del panel en `localStorage`. */
export class LocalSessionStore implements SessionStore {
  private readonly storage: Storage

  constructor(storage: Storage = window.localStorage) {
    this.storage = storage
  }

  get(): AdminSession | null {
    try {
      const raw = this.storage.getItem(KEY)
      if (!raw) return null
      const session = JSON.parse(raw) as Partial<AdminSession>
      return typeof session.accessToken === 'string' && session.user
        ? (session as AdminSession)
        : null
    } catch {
      return null
    }
  }

  set(session: AdminSession): void {
    this.storage.setItem(KEY, JSON.stringify(session))
  }

  clear(): void {
    this.storage.removeItem(KEY)
  }
}
