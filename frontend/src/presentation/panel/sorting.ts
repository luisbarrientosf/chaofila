import type { ReservationRecord } from '@/domain'

export type SortKey = 'createdAt' | 'eventDate' | 'name' | 'event'

const compareText = (a: string, b: string) =>
  a.trim().localeCompare(b.trim(), 'es', { sensitivity: 'base' })

const fullName = (r: ReservationRecord) => `${r.firstName} ${r.lastName}`.trim()

// Próximos eventos primero; las reservas sin fecha al final.
const byEventDate = (a: ReservationRecord, b: ReservationRecord) =>
  (a.eventDate ?? '9999-99-99').localeCompare(b.eventDate ?? '9999-99-99')

/** Comparador de la tabla según el criterio elegido. */
export function compareReservations(sort: SortKey) {
  return (a: ReservationRecord, b: ReservationRecord) => {
    if (sort === 'createdAt') return b.createdAt.localeCompare(a.createdAt)
    if (sort === 'name') {
      // Mismo nombre: por fecha del evento y, si coincide, por fecha de recibida.
      return (
        compareText(fullName(a), fullName(b)) ||
        byEventDate(a, b) ||
        a.createdAt.localeCompare(b.createdAt)
      )
    }
    if (sort === 'event') {
      // Mismo evento: por fecha del evento, luego por nombre del cliente y por fecha de recibida.
      return (
        compareText(a.eventName, b.eventName) ||
        byEventDate(a, b) ||
        compareText(fullName(a), fullName(b)) ||
        a.createdAt.localeCompare(b.createdAt)
      )
    }
    return byEventDate(a, b) || (a.arrivalTime ?? '').localeCompare(b.arrivalTime ?? '')
  }
}
