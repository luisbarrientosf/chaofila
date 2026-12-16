import { describe, expect, it, vi } from 'vitest'
import { ValidationError, type PricingPolicy, type ReservationRequest } from '@/domain'
import { SubmitReservation } from './SubmitReservation'

const policy: PricingPolicy = {
  hourlyRates: { day: 10_000, night: 12_000 },
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 20,
}
const now = () => new Date(2026, 11, 8)

const request: ReservationRequest = {
  firstName: 'Ana',
  lastName: 'Pérez',
  phone: '+56912345678',
  eventName: 'Concierto',
  venue: '',
  eventDate: '',
  arrivalTime: '',
  ticketStatus: 'no-ticket',
  ticketLocation: '',
  scheduleType: 'night',
  hours: 4,
  people: 1,
  message: '',
}

describe('SubmitReservation', () => {
  it('cotiza y envía la reserva por el gateway', async () => {
    const gateway = { send: vi.fn().mockResolvedValue(undefined) }
    const result = await new SubmitReservation(policy, gateway, now).execute(request)
    expect(result.quote.total).toBe(48_000)
    expect(gateway.send).toHaveBeenCalledWith(result)
  })

  it('multiplica el total por la cantidad de personas', async () => {
    const gateway = { send: vi.fn().mockResolvedValue(undefined) }
    const result = await new SubmitReservation(policy, gateway, now).execute({
      ...request,
      people: 3,
    })
    expect(result.quote.total).toBe(144_000)
  })

  it('no envía si la reserva es inválida', async () => {
    const gateway = { send: vi.fn() }
    await expect(
      new SubmitReservation(policy, gateway, now).execute({ ...request, firstName: '' }),
    ).rejects.toBeInstanceOf(ValidationError)
    expect(gateway.send).not.toHaveBeenCalled()
  })
})
