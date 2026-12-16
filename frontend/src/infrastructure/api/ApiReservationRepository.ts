import type { ReservationRepository } from '@/application'
import type { ReservationRecord, ReservationRequest, ReservationStatus } from '@/domain'
import type { HttpClient } from './httpClient'

/** Reservas del backend (GET /reservations y PATCH /reservations/:id/status, requieren token). */
export class ApiReservationRepository implements ReservationRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  list(accessToken: string): Promise<ReservationRecord[]> {
    return this.http.request<ReservationRecord[]>('/reservations', { accessToken })
  }

  create(accessToken: string, request: ReservationRequest, status: ReservationStatus) {
    return this.http.request<ReservationRecord>('/reservations/manual', {
      method: 'POST',
      body: { ...request, status },
      accessToken,
    })
  }

  updateStatus(accessToken: string, id: string, status: ReservationStatus) {
    return this.http.request<ReservationRecord>(`/reservations/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
      accessToken,
    })
  }
}
