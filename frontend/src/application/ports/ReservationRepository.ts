import type { ReservationRecord, ReservationStatus } from '@/domain'

/** Puerto de salida: reservas guardadas (requiere sesión). */
export interface ReservationRepository {
  list(accessToken: string): Promise<ReservationRecord[]>
  updateStatus(
    accessToken: string,
    id: string,
    status: ReservationStatus,
  ): Promise<ReservationRecord>
}
