import type { PricingPolicy, Quote } from '../entities/Pricing'
import type { ScheduleType } from '../entities/ScheduleType'

/** Normaliza las horas a un entero dentro del rango permitido por la política. */
export function clampHours(hours: number, policy: PricingPolicy): number {
  if (!Number.isFinite(hours)) return policy.minHours
  return Math.min(policy.maxHours, Math.max(policy.minHours, Math.ceil(hours)))
}

/** Calcula la cotización: horas (normalizadas) × tarifa del tipo de horario. */
export function calculateQuote(
  scheduleType: ScheduleType,
  hours: number,
  policy: PricingPolicy,
): Quote {
  const billableHours = clampHours(hours, policy)
  const hourlyRate = policy.hourlyRates[scheduleType]
  return {
    scheduleType,
    hours: billableHours,
    hourlyRate,
    total: billableHours * hourlyRate,
  }
}
