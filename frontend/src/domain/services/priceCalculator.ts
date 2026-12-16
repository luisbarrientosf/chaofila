import type { PricingPolicy, Quote } from '../entities/Pricing'
import type { ScheduleType } from '../entities/ScheduleType'

/** Normaliza las horas a un entero dentro del rango permitido por la política. */
export function clampHours(hours: number, policy: PricingPolicy): number {
  if (!Number.isFinite(hours)) return policy.minHours
  return Math.min(policy.maxHours, Math.max(policy.minHours, Math.ceil(hours)))
}

/** Normaliza la cantidad de personas a un entero dentro del rango permitido. */
export function clampPeople(people: number, policy: PricingPolicy): number {
  if (!Number.isFinite(people)) return policy.minPeople
  return Math.min(policy.maxPeople, Math.max(policy.minPeople, Math.ceil(people)))
}

/** Calcula la cotización: horas (normalizadas) × tarifa del tipo de horario × personas. */
export function calculateQuote(
  scheduleType: ScheduleType,
  hours: number,
  people: number,
  policy: PricingPolicy,
): Quote {
  const billableHours = clampHours(hours, policy)
  const billablePeople = clampPeople(people, policy)
  const hourlyRate = policy.hourlyRates[scheduleType]
  return {
    scheduleType,
    hours: billableHours,
    people: billablePeople,
    hourlyRate,
    total: billableHours * hourlyRate * billablePeople,
  }
}
