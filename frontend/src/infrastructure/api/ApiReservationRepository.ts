import type { ReservationRepository } from '@/application'
import type { ReservationRecord } from '@/domain'
import type { HttpClient } from './httpClient'

/** Lee las reservas del backend (GET /reservations, requiere token). */
export class ApiReservationRepository implements ReservationRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  list(accessToken: string): Promise<ReservationRecord[]> {
    return this.http.request<ReservationRecord[]>('/reservations', { accessToken })
  }
}
