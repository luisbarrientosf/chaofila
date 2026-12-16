import type { ReservationRecord } from '@/domain'

export type SortKey = 'createdAt' | 'eventDate' | 'name'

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
        fullName(a).localeCompare(fullName(b), 'es', { sensitivity: 'base' }) ||
        byEventDate(a, b) ||
        a.createdAt.localeCompare(b.createdAt)
      )
    }
    return byEventDate(a, b) || (a.arrivalTime ?? '').localeCompare(b.arrivalTime ?? '')
  }
}
