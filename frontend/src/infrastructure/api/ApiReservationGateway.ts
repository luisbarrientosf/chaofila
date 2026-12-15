import type { ReservationGateway } from '@/application'
import type { Reservation } from '@/domain'
import type { HttpClient } from './httpClient'

/** Guarda la reserva en el backend (POST /reservations). */
export class ApiReservationGateway implements ReservationGateway {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async send(reservation: Reservation): Promise<void> {
    await this.http.request('/reservations', { method: 'POST', body: reservation.request })
  }
}
