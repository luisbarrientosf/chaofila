import { describe, expect, it, vi } from 'vitest'
import type { Reservation } from '@/domain'
import { CompositeReservationGateway } from './CompositeReservationGateway'

const reservation = {} as Reservation

describe('CompositeReservationGateway', () => {
  it('envía por el canal principal antes que por el secundario', async () => {
    const calls: string[] = []
    const primary = { send: vi.fn(async () => void calls.push('whatsapp')) }
    const secondary = { send: vi.fn(async () => void calls.push('api')) }
    await new CompositeReservationGateway(primary, secondary).send(reservation)
    expect(calls).toEqual(['whatsapp', 'api'])
  })

  it('no falla si el canal secundario falla, pero lo reporta', async () => {
    const report = vi.fn()
    const error = new Error('caído')
    const gateway = new CompositeReservationGateway(
      { send: vi.fn().mockResolvedValue(undefined) },
      { send: vi.fn().mockRejectedValue(error) },
      report,
    )
    await expect(gateway.send(reservation)).resolves.toBeUndefined()
    expect(report).toHaveBeenCalledWith(error)
  })
})
