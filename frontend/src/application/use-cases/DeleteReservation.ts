import { canDeleteReservation, ValidationError, type ReservationRecord } from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/** Caso de uso: eliminar un pedido que no está Abonado ni Pagado. */
export class DeleteReservation {
  private readonly repository: ReservationRepository

  constructor(repository: ReservationRepository) {
    this.repository = repository
  }

  execute(accessToken: string, reservation: ReservationRecord): Promise<void> {
    if (!canDeleteReservation(reservation)) {
      return Promise.reject(
        new ValidationError({ status: 'No se puede eliminar un pedido abonado o pagado' }),
      )
    }
    return this.repository.delete(accessToken, reservation.id)
  }
}
