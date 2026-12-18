import { describe, expect, it, vi } from 'vitest'
import { ValidationError, type PricingPolicy, type ReservationRequest } from '@/domain'
import { CreateManualReservation } from './CreateManualReservation'

const policy: PricingPolicy = {
  hourlyRates: { day: 10_000, night: 12_000 },
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 3,
}
const now = () => new Date(2026, 11, 16)

const request: ReservationRequest = {
  firstName: 'Ana',
  lastName: 'Pérez',
  phone: '+56912345678',
  eventName: 'Concierto',
  venue: '',
  eventDate: '2026-12-01',
  arrivalTime: '',
  ticketStatus: 'no-ticket',
  ticketLocation: '',
  scheduleType: 'day',
  hours: 3,
  people: 2,
  message: '',
}

const repository = () => ({
  list: vi.fn(),
  updateStatus: vi.fn(),
  updateAmountPaid: vi.fn(),
  delete: vi.fn(),
  create: vi.fn().mockResolvedValue({ id: 'r1' }),
})

describe('CreateManualReservation', () => {
  it('guarda el pedido con su estado, aunque la fecha ya pasó', async () => {
    const repo = repository()
    await new CreateManualReservation(policy, repo, now).execute('token', request, 'paid', 60_000)
    expect(repo.create).toHaveBeenCalledWith('token', request, 'paid', 60_000)
  })

  it('no guarda si faltan datos', async () => {
    const repo = repository()
    await expect(
      new CreateManualReservation(policy, repo, now).execute(
        'token',
        { ...request, phone: '' },
        'pending',
      ),
    ).rejects.toBeInstanceOf(ValidationError)
    expect(repo.create).not.toHaveBeenCalled()
  })

  it('no acepta un abono mayor al total', async () => {
    const repo = repository()
    await expect(
      new CreateManualReservation(policy, repo, now).execute('token', request, 'paid', 60_001),
    ).rejects.toMatchObject({ fieldErrors: { amountPaid: 'El abono no puede superar el total' } })
    expect(repo.create).not.toHaveBeenCalled()
  })
})
