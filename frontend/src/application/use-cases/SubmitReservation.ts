import {
  calculateQuote,
  validateReservation,
  ValidationError,
  type PricingPolicy,
  type Reservation,
  type ReservationRequest,
} from '@/domain'
import type { ReservationGateway } from '../ports/ReservationGateway'

/** Caso de uso: validar, cotizar y enviar una reserva por el gateway configurado. */
export class SubmitReservation {
  private readonly policy: PricingPolicy
  private readonly gateway: ReservationGateway
  private readonly now: () => Date

  constructor(
    policy: PricingPolicy,
    gateway: ReservationGateway,
    now: () => Date = () => new Date(),
  ) {
    this.policy = policy
    this.gateway = gateway
    this.now = now
  }

  async execute(request: ReservationRequest): Promise<Reservation> {
    const errors = validateReservation(request, this.policy, this.now())
    if (Object.keys(errors).length > 0) {
      throw new ValidationError<ReservationRequest>(errors)
    }

    const reservation: Reservation = {
      request,
      quote: calculateQuote(request.scheduleType, request.hours, request.people, this.policy),
    }
    await this.gateway.send(reservation)
    return reservation
  }
}
