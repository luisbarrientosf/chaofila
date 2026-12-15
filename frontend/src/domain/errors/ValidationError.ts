export type FieldErrors<T> = Partial<Record<keyof T, string>>

/** Error de dominio con los mensajes de validación por campo. */
export class ValidationError<T = unknown> extends Error {
  readonly fieldErrors: FieldErrors<T>

  constructor(fieldErrors: FieldErrors<T>) {
    super('La reserva tiene campos inválidos')
    this.name = 'ValidationError'
    this.fieldErrors = fieldErrors
  }
}
