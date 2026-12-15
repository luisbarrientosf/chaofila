import type { Reservation } from '@/domain'

/** Puerto de salida: canal por el cual se envía una reserva (WhatsApp, API, email…). */
export interface ReservationGateway {
  send(reservation: Reservation): Promise<void>
}
