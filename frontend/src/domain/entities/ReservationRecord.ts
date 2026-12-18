import type { TicketStatus } from './Reservation'
import type { ScheduleType } from './ScheduleType'

/** Pendiente → Abonado (pagó el abono) → Pagado (pagó el total); o Cancelado. */
export const RESERVATION_STATUSES = ['pending', 'deposit-paid', 'paid', 'cancelled'] as const
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number]

/** Estados sin abono: al pasar a ellos el abono vuelve a 0 (regla también aplicada en el backend). */
export const UNPAID_STATUSES: readonly ReservationStatus[] = ['pending', 'cancelled']

/** Solo se puede eliminar un pedido sin abono (ni Abonado ni Pagado). Regla también aplicada en el backend. */
export function canDeleteReservation(reservation: Pick<ReservationRecord, 'status'>): boolean {
  return UNPAID_STATUSES.includes(reservation.status)
}

/** Estados que cuentan como dinero comprometido: Abonado y Pagado. */
export const COMMITTED_STATUSES: readonly ReservationStatus[] = ['deposit-paid', 'paid']

/** Reserva guardada en el backend, tal como la ve el panel. */
export interface ReservationRecord {
  readonly id: string
  readonly firstName: string
  readonly lastName: string
  readonly phone: string
  readonly eventName: string
  readonly venue: string
  /** Fecha del evento `YYYY-MM-DD`, o `null` si el cliente no la indicó. */
  readonly eventDate: string | null
  /** Hora de llegada `HH:mm`, o `null`. */
  readonly arrivalTime: string | null
  readonly ticketStatus: TicketStatus
  readonly ticketLocation: string
  readonly scheduleType: ScheduleType
  readonly hours: number
  readonly people: number
  readonly hourlyRate: number
  readonly total: number
  /** Monto ya abonado por el cliente (CLP). */
  readonly amountPaid: number
  readonly message: string
  readonly status: ReservationStatus
  /** Fecha y hora de creación (ISO 8601). */
  readonly createdAt: string
}
