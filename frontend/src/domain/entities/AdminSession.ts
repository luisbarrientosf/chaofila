export interface AdminUser {
  readonly id: string
  readonly email: string
  readonly name: string
}

/** Sesión iniciada en el panel. */
export interface AdminSession {
  readonly accessToken: string
  readonly user: AdminUser
}
