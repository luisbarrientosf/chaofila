import type { PricingPolicy } from '../entities/Pricing'
import type { ReservationRequest } from '../entities/Reservation'
import type { FieldErrors } from '../errors/ValidationError'

const PHONE_PATTERN = /^\+?[\d\s-]{8,16}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export interface ValidationOptions {
  /** El panel puede registrar pedidos de eventos ya pasados. */
  readonly allowPastDate?: boolean
}

/** Valida las reglas de negocio de una solicitud de reserva. */
export function validateReservation(
  request: ReservationRequest,
  policy: PricingPolicy,
  today: Date = new Date(),
  { allowPastDate = false }: ValidationOptions = {},
): FieldErrors<ReservationRequest> {
  const errors: FieldErrors<ReservationRequest> = {}

  if (!request.firstName.trim()) errors.firstName = 'Ingresa tu nombre'
  if (!request.lastName.trim()) errors.lastName = 'Ingresa tu apellido'
  if (!request.phone.trim()) errors.phone = 'Ingresa tu teléfono'
  else if (!PHONE_PATTERN.test(request.phone.trim())) errors.phone = 'Teléfono inválido'
  if (!request.eventName.trim()) errors.eventName = 'Indica el evento o concierto'

  if (request.eventDate) {
    if (!DATE_PATTERN.test(request.eventDate)) {
      errors.eventDate = 'Fecha inválida'
    } else if (!allowPastDate && request.eventDate < toIsoDate(today)) {
      errors.eventDate = 'La fecha no puede ser pasada'
    }
  }

  if (request.arrivalTime && !TIME_PATTERN.test(request.arrivalTime)) {
    errors.arrivalTime = 'Hora inválida'
  }

  if (!Number.isInteger(request.hours) || request.hours < policy.minHours) {
    errors.hours = `Mínimo ${policy.minHours} horas`
  } else if (request.hours > policy.maxHours) {
    errors.hours = `Máximo ${policy.maxHours} horas`
  }

  if (!Number.isInteger(request.people) || request.people < policy.minPeople) {
    errors.people = `Mínimo ${policy.minPeople} persona${policy.minPeople === 1 ? '' : 's'}`
  } else if (request.people > policy.maxPeople) {
    errors.people = `Máximo ${policy.maxPeople} personas`
  }

  return errors
}

/** Valida el monto abonado: entero, no negativo y sin superar el total. */
export function validateAmountPaid(amountPaid: number, total: number): string | undefined {
  if (!Number.isInteger(amountPaid) || amountPaid < 0) return 'Monto inválido'
  if (amountPaid > total) return 'El abono no puede superar el total'
  return undefined
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
