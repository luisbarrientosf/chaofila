import type { AuthGateway } from '@/application'
import type { AdminSession, AdminUser } from '@/domain'
import type { HttpClient } from './httpClient'

/** Login del panel contra el backend (JWT). */
export class ApiAuthGateway implements AuthGateway {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  login(email: string, password: string): Promise<AdminSession> {
    return this.http.request<AdminSession>('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  }

  me(accessToken: string): Promise<AdminUser> {
    return this.http.request<AdminUser>('/auth/me', { accessToken })
  }
}
