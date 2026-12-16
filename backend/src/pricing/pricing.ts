/**
 * Reglas de precio del negocio (montos en CLP).
 * Deben coincidir con frontend/src/infrastructure/config/business.ts.
 */
export type ScheduleKind = 'day' | 'night';

export const PRICING_POLICY = {
  hourlyRates: { day: 10_000, night: 12_000 } as Record<ScheduleKind, number>,
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 20,
} as const;

export interface Quote {
  hours: number;
  people: number;
  hourlyRate: number;
  total: number;
}

/** El backend recalcula siempre el precio: nunca confía en el total del cliente. */
export function calculateQuote(
  scheduleType: ScheduleKind,
  hours: number,
  people = 1,
): Quote {
  const hourlyRate = PRICING_POLICY.hourlyRates[scheduleType];
  return { hours, people, hourlyRate, total: hours * hourlyRate * people };
}
