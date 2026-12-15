import { describe, expect, it } from 'vitest'
import type { ReservationRecord } from '@/domain'
import { groupByEventDate, monthGrid } from './calendar'

describe('monthGrid', () => {
  it('arma semanas de lunes a domingo que cubren el mes', () => {
    // Diciembre 2026 empieza en martes y termina en jueves.
    const weeks = monthGrid(2026, 11)
    expect(weeks).toHaveLength(5)
    expect(weeks[0]![0]).toEqual({ iso: '2026-11-30', day: 30, inMonth: false })
    expect(weeks[0]![1]).toEqual({ iso: '2026-12-01', day: 1, inMonth: true })
    expect(weeks.at(-1)!.at(-1)).toEqual({ iso: '2027-01-03', day: 3, inMonth: false })
  })

  it('usa 6 semanas cuando el mes lo necesita', () => {
    // Agosto 2026 empieza en sábado y tiene 31 días.
    expect(monthGrid(2026, 7)).toHaveLength(6)
  })
})

describe('groupByEventDate', () => {
  const record = (id: string, eventDate: string | null, arrivalTime: string | null) =>
    ({ id, eventDate, arrivalTime }) as ReservationRecord

  it('agrupa por fecha, ordena por hora y omite las sin fecha', () => {
    const groups = groupByEventDate([
      record('a', '2026-12-20', '10:00'),
      record('b', '2026-12-20', '07:30'),
      record('c', null, '08:00'),
      record('d', '2026-12-21', null),
    ])
    expect(groups.get('2026-12-20')!.map((r) => r.id)).toEqual(['b', 'a'])
    expect(groups.get('2026-12-21')!.map((r) => r.id)).toEqual(['d'])
    expect(groups.size).toBe(2)
  })
})
