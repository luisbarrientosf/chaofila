import { describe, expect, it } from 'vitest'
import type { PricingPolicy } from '../entities/Pricing'
import type { ReservationRequest } from '../entities/Reservation'
import { validateReservation } from './reservationValidator'

const policy: PricingPolicy = {
  hourlyRates: { day: 10_000, night: 12_000 },
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 20,
}
const today = new Date(2026, 11, 8)

const valid: ReservationRequest = {
  firstName: 'Ana',
  lastName: 'Pérez',
  phone: '+56 9 1234 5678',
  eventName: 'Concierto',
  venue: 'Estadio Nacional',
  eventDate: '2026-12-20',
  arrivalTime: '08:30',
  ticketStatus: 'has-ticket',
  ticketLocation: 'Cancha',
  scheduleType: 'day',
  hours: 3,
  people: 1,
  message: '',
}

describe('validateReservation', () => {
  it('acepta una reserva válida', () => {
    expect(validateReservation(valid, policy, today)).toEqual({})
  })

  it('exige los campos obligatorios', () => {
    const errors = validateReservation(
      { ...valid, firstName: ' ', lastName: '', phone: '', eventName: '' },
      policy,
      today,
    )
    expect(Object.keys(errors).sort()).toEqual(['eventName', 'firstName', 'lastName', 'phone'])
  })

  it('rechaza teléfono inválido, fecha pasada y menos horas que el mínimo', () => {
    const errors = validateReservation(
      { ...valid, phone: 'abc', eventDate: '2026-12-01', hours: 2 },
      policy,
      today,
    )
    expect(errors.phone).toBeDefined()
    expect(errors.eventDate).toBeDefined()
    expect(errors.hours).toBe('Mínimo 3 horas')
  })
})
