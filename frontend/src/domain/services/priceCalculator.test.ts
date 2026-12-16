import { describe, expect, it } from 'vitest'
import type { PricingPolicy } from '../entities/Pricing'
import { calculateQuote, clampHours, clampPeople } from './priceCalculator'

const policy: PricingPolicy = {
  hourlyRates: { day: 10_000, night: 12_000 },
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 20,
}

describe('calculateQuote', () => {
  it('cobra horas × tarifa diurna', () => {
    expect(calculateQuote('day', 3, 1, policy)).toEqual({
      scheduleType: 'day',
      hours: 3,
      people: 1,
      hourlyRate: 10_000,
      total: 30_000,
    })
  })

  it('usa la tarifa nocturna', () => {
    expect(calculateQuote('night', 5, 1, policy).total).toBe(60_000)
  })

  it('aplica el mínimo de horas', () => {
    expect(calculateQuote('day', 1, 1, policy).total).toBe(30_000)
  })

  it('multiplica por la cantidad de personas', () => {
    expect(calculateQuote('day', 4, 3, policy).total).toBe(120_000)
  })
})

describe('clampHours', () => {
  it('redondea hacia arriba y respeta los límites', () => {
    expect(clampHours(3.2, policy)).toBe(4)
    expect(clampHours(100, policy)).toBe(24)
    expect(clampHours(Number.NaN, policy)).toBe(3)
  })
})

describe('clampPeople', () => {
  it('respeta los límites de personas', () => {
    expect(clampPeople(0, policy)).toBe(1)
    expect(clampPeople(50, policy)).toBe(20)
    expect(clampPeople(Number.NaN, policy)).toBe(1)
  })
})
