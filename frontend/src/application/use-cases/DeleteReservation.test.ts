import { describe, expect, it, vi } from 'vitest'
import { ValidationError, type ReservationRecord, type ReservationStatus } from '@/domain'
import { DeleteReservation } from './DeleteReservation'

const repository = () => ({
  list: vi.fn(),
  create: vi.fn(),
  updateStatus: vi.fn(),
  updateAmountPaid: vi.fn(),
  delete: vi.fn().mockResolvedValue(undefined),
})

const reservation = (status: ReservationStatus) => ({ id: 'r1', status }) as ReservationRecord

describe('DeleteReservation', () => {
  it.each(['pending', 'cancelled'] as const)('elimina un pedido %s', async (status) => {
    const repo = repository()
    await new DeleteReservation(repo).execute('token', reservation(status))
    expect(repo.delete).toHaveBeenCalledWith('token', 'r1')
  })

  it.each(['deposit-paid', 'paid'] as const)('no elimina un pedido %s', async (status) => {
    const repo = repository()
    await expect(
      new DeleteReservation(repo).execute('token', reservation(status)),
    ).rejects.toBeInstanceOf(ValidationError)
    expect(repo.delete).not.toHaveBeenCalled()
  })
})
