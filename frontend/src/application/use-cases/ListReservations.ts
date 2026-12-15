import type { ReservationRecord } from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/** Caso de uso: obtener las reservas para el panel. */
export class ListReservations {
  private readonly repository: ReservationRepository

  constructor(repository: ReservationRepository) {
    this.repository = repository
  }

  execute(accessToken: string): Promise<ReservationRecord[]> {
    return this.repository.list(accessToken)
  }
}
