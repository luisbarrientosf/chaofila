import type { AdminSession, AdminUser } from '@/domain'

/** Puerto de salida: autenticación de usuarios del panel. */
export interface AuthGateway {
  login(email: string, password: string): Promise<AdminSession>
  /** Devuelve el usuario del token o lanza `UnauthorizedError`. */
  me(accessToken: string): Promise<AdminUser>
}
