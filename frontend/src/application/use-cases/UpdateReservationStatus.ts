import type { ReservationRecord, ReservationStatus } from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/** Caso de uso: cambiar el estado de una reserva desde el panel. */
export class UpdateReservationStatus {
  private readonly repository: ReservationRepository

  constructor(repository: ReservationRepository) {
    this.repository = repository
  }

  execute(accessToken: string, id: string, status: ReservationStatus): Promise<ReservationRecord> {
    return this.repository.updateStatus(accessToken, id, status)
  }
}
