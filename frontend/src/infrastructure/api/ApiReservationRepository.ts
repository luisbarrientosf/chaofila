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

  create(
    accessToken: string,
    request: ReservationRequest,
    status: ReservationStatus,
    amountPaid: number,
  ) {
    return this.http.request<ReservationRecord>('/reservations/manual', {
      method: 'POST',
      body: { ...request, status, amountPaid },
      accessToken,
    })
  }

  updateAmountPaid(accessToken: string, id: string, amountPaid: number) {
    return this.http.request<ReservationRecord>(
      `/reservations/${encodeURIComponent(id)}/amount-paid`,
      { method: 'PATCH', body: { amountPaid }, accessToken },
    )
  }

  updateStatus(accessToken: string, id: string, status: ReservationStatus) {
    return this.http.request<ReservationRecord>(`/reservations/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
      accessToken,
    })
  }

  async delete(accessToken: string, id: string) {
    await this.http.request<null>(`/reservations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      accessToken,
    })
  }
}
