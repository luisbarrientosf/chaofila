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

describe('compareReservations("event")', () => {
  const ev = (
    id: string,
    eventName: string,
    name: string,
    eventDate: string | null,
    createdAt: string,
  ) => {
    const [firstName, lastName] = name.split(' ')
    return { id, eventName, firstName, lastName, eventDate, createdAt } as ReservationRecord
  }

  it('ordena por evento; empates por fecha del evento, cliente y fecha de recibida', () => {
    const rows = [
      ev('a', 'Lollapalooza', 'Ana Pérez', '2027-03-20', '2026-12-01T10:00:00Z'),
      ev('b', 'bad Bunny', 'Zoe Ríos', '2027-01-10', '2026-12-01T10:00:00Z'),
      ev('c', 'Bad Bunny', 'Ana Pérez', '2027-01-10', '2026-12-05T10:00:00Z'),
      ev('d', 'Bad Bunny', 'Ana Pérez', '2027-01-10', '2026-12-02T10:00:00Z'),
      ev('e', 'Bad Bunny', 'Ana Pérez', '2027-01-09', '2026-12-09T10:00:00Z'),
    ]
    expect(rows.sort(compareReservations('event')).map((r) => r.id)).toEqual([
      'e',
      'd',
      'c',
      'b',
      'a',
    ])
  })
})
