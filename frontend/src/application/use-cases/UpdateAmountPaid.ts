import { ValidationError, validateAmountPaid, type ReservationRecord } from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/** Caso de uso: registrar cuánto ha abonado el cliente en un pedido. */
export class UpdateAmountPaid {
  private readonly repository: ReservationRepository

  constructor(repository: ReservationRepository) {
    this.repository = repository
  }

  execute(
    accessToken: string,
    reservation: ReservationRecord,
    amountPaid: number,
  ): Promise<ReservationRecord> {
    const error = validateAmountPaid(amountPaid, reservation.total)
    if (error) return Promise.reject(new ValidationError({ amountPaid: error }))
    return this.repository.updateAmountPaid(accessToken, reservation.id, amountPaid)
  }
}
