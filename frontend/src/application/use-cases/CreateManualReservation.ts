import {
  calculateQuote,
  validateAmountPaid,
  validateReservation,
  ValidationError,
  type FieldErrors,
  type PricingPolicy,
  type ReservationRecord,
  type ReservationRequest,
  type ReservationStatus,
} from '@/domain'
import type { ReservationRepository } from '../ports/ReservationRepository'

/** Campos del formulario del panel: los de la reserva más el abono. */
export type ManualReservationFields = ReservationRequest & { amountPaid: number }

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
    amountPaid = 0,
  ): Promise<ReservationRecord> {
    const errors: FieldErrors<ManualReservationFields> = validateReservation(
      request,
      this.policy,
      this.now(),
      { allowPastDate: true },
    )
    const { total } = calculateQuote(
      request.scheduleType,
      request.hours,
      request.people,
      this.policy,
    )
    const amountError = validateAmountPaid(amountPaid, total)
    if (amountError) errors.amountPaid = amountError
    if (Object.keys(errors).length > 0) {
      return Promise.reject(new ValidationError<ManualReservationFields>(errors))
    }
    return this.repository.create(accessToken, request, status, amountPaid)
  }
}
