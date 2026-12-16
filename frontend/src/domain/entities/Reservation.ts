import type { Quote } from './Pricing'
import type { ScheduleType } from './ScheduleType'

export type TicketStatus = 'has-ticket' | 'no-ticket'

/** Datos que el cliente ingresa para reservar una fila. */
export interface ReservationRequest {
  readonly firstName: string
  readonly lastName: string
  readonly phone: string
  readonly eventName: string
  readonly venue: string
  /** Fecha del evento en formato ISO `YYYY-MM-DD`. */
  readonly eventDate: string
  /** Hora de llegada a la fila en formato `HH:mm`. */
  readonly arrivalTime: string
  readonly ticketStatus: TicketStatus
  readonly ticketLocation: string
  readonly scheduleType: ScheduleType
  readonly hours: number
  /** Cantidad de personas a las que se les hace la fila. */
  readonly people: number
  readonly message: string
}

/** Reserva validada y cotizada, lista para enviarse. */
export interface Reservation {
  readonly request: ReservationRequest
  readonly quote: Quote
}
