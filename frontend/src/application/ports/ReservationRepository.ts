import type { ReservationRecord, ReservationRequest, ReservationStatus } from '@/domain'

/** Puerto de salida: reservas guardadas (requiere sesión). */
export interface ReservationRepository {
  list(accessToken: string): Promise<ReservationRecord[]>
  /** Registra un pedido ingresado desde el panel (sin WhatsApp). */
  create(
    accessToken: string,
    request: ReservationRequest,
    status: ReservationStatus,
  ): Promise<ReservationRecord>
  updateStatus(
    accessToken: string,
    id: string,
    status: ReservationStatus,
  ): Promise<ReservationRecord>
}
