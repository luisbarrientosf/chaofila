import {
  validateReservation,
  ValidationError,
  type PricingPolicy,
  type ReservationRecord,
  type ReservationRequest,
  type ReservationStatus,
} from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/**
 * Caso de uso: registrar un pedido desde el panel.
 * No abre WhatsApp; admite fechas pasadas y un estado inicial. El backend recalcula el total.
 */
export class CreateManualReservation {
  private readonly policy: PricingPolicy
  private readonly repository: ReservationRepository
  private readonly now: () => Date

  constructor(
    policy: PricingPolicy,
    repository: ReservationRepository,
    now: () => Date = () => new Date(),
  ) {
    this.policy = policy
    this.repository = repository
    this.now = now
  }

  execute(
    accessToken: string,
    request: ReservationRequest,
    status: ReservationStatus,
  ): Promise<ReservationRecord> {
    const errors = validateReservation(request, this.policy, this.now(), { allowPastDate: true })
    if (Object.keys(errors).length > 0) {
      return Promise.reject(new ValidationError<ReservationRequest>(errors))
    }
    return this.repository.create(accessToken, request, status)
  }
}
