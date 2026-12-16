import type { ScheduleType } from './ScheduleType'

/** Reglas de precio del negocio (montos en CLP). */
export interface PricingPolicy {
  /** Tarifa por hora según tipo de horario. */
  readonly hourlyRates: Readonly<Record<ScheduleType, number>>
  /** Cantidad mínima de horas que se pueden contratar. */
  readonly minHours: number
  /** Cantidad máxima de horas que se pueden contratar en una reserva. */
  readonly maxHours: number
  /** Cantidad mínima y máxima de personas por reserva. */
  readonly minPeople: number
  readonly maxPeople: number
}

/** Cotización calculada para una reserva. */
export interface Quote {
  readonly scheduleType: ScheduleType
  readonly hours: number
  readonly people: number
  readonly hourlyRate: number
  /** Tarifa × horas × personas. */
  readonly total: number
}
