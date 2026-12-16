import { describe, expect, it } from 'vitest'
import type { ReservationRecord } from '@/domain'
import { computeStats } from './stats'

const r = (
  status: ReservationRecord['status'],
  eventDate: string | null,
  total: number,
  amountPaid: number,
) => ({ status, eventDate, total, amountPaid }) as ReservationRecord

describe('computeStats', () => {
  it('cuenta solo Abonados y Pagados', () => {
    const stats = computeStats(
      [
        r('deposit-paid', '2026-12-20', 60_000, 20_000),
        r('paid', '2026-12-18', 30_000, 0),
        r('paid', '2026-12-01', 40_000, 40_000),
        r('pending', '2026-12-20', 90_000, 0),
        r('cancelled', '2026-12-20', 90_000, 10_000),
      ],
      '2026-12-16',
    )
    expect(stats).toEqual({ upcoming: 2, collected: 90_000, pending: 40_000 })
  })
})
