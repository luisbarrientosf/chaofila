import type { ReservationRecord } from '@/domain'

/** Puerto de salida: lectura de las reservas guardadas (requiere sesión). */
export interface ReservationRepository {
  list(accessToken: string): Promise<ReservationRecord[]>
}
