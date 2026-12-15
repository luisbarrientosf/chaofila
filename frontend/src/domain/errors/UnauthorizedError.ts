/** La sesión no existe, expiró o las credenciales son incorrectas. */
export class UnauthorizedError extends Error {
  constructor(message = 'Debes iniciar sesión') {
    super(message)
    this.name = 'UnauthorizedError'
  }
}
