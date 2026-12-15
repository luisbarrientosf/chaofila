import { calculateQuote, type PricingPolicy, type Quote, type ScheduleType } from '@/domain'

/** Caso de uso: cotizar una reserva según horario y horas. */
export class GetQuote {
  private readonly policy: PricingPolicy

  constructor(policy: PricingPolicy) {
    this.policy = policy
  }

  execute(scheduleType: ScheduleType, hours: number): Quote {
    return calculateQuote(scheduleType, hours, this.policy)
  }
}
