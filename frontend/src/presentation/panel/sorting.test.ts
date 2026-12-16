import { describe, expect, it } from 'vitest'
import type { ReservationRecord } from '@/domain'
import { compareReservations } from './sorting'

const record = (id: string, name: string, eventDate: string | null, createdAt: string) => {
  const [firstName, lastName] = name.split(' ')
  return { id, firstName, lastName, eventDate, createdAt } as ReservationRecord
}

describe('compareReservations("name")', () => {
  it('ordena por nombre; empates por fecha del evento y luego por fecha de recibida', () => {
    const rows = [
      record('a', 'Pedro Soto', '2027-01-10', '2026-12-01T10:00:00Z'),
      record('b', 'ana Pérez', '2027-02-01', '2026-12-01T10:00:00Z'),
      record('c', 'Ana Pérez', '2027-01-15', '2026-12-03T10:00:00Z'),
      record('d', 'Ana Pérez', '2027-01-15', '2026-12-02T10:00:00Z'),
      record('e', 'Ana Pérez', null, '2026-11-01T10:00:00Z'),
    ]
    expect(rows.sort(compareReservations('name')).map((r) => r.id)).toEqual([
      'd',
      'c',
      'b',
      'e',
      'a',
    ])
  })
})
