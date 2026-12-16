import { calculateQuote, type PricingPolicy, type Quote, type ScheduleType } from '@/domain'

/** Caso de uso: cotizar una reserva según horario, horas y personas. */
export class GetQuote {
  private readonly policy: PricingPolicy

  constructor(policy: PricingPolicy) {
    this.policy = policy
  }

  execute(scheduleType: ScheduleType, hours: number, people: number): Quote {
    return calculateQuote(scheduleType, hours, people, this.policy)
  }
}
