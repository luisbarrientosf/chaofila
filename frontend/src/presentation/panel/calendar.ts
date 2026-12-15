import type { ReservationRecord } from '@/domain'

export interface CalendarDay {
  /** Fecha `YYYY-MM-DD`. */
  iso: string
  day: number
  inMonth: boolean
}

export const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const

const pad = (n: number) => String(n).padStart(2, '0')

/** `YYYY-MM-DD` de una fecha en hora local. */
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Semanas (lunes a domingo) que cubren el mes indicado (`month` de 0 a 11). */
export function monthGrid(year: number, month: number): CalendarDay[][] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // lunes = 0
  const start = new Date(year, month, 1 - offset)
  const lastOfMonth = new Date(year, month + 1, 0)
  const totalDays = offset + lastOfMonth.getDate()
  const weeks = Math.ceil(totalDays / 7)

  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)
      return { iso: toIsoDate(date), day: date.getDate(), inMonth: date.getMonth() === month }
    }),
  )
}

/** Agrupa reservas por fecha del evento, ordenadas por hora de llegada. Omite las sin fecha. */
export function groupByEventDate(records: readonly ReservationRecord[]) {
  const groups = new Map<string, ReservationRecord[]>()
  for (const record of records) {
    if (!record.eventDate) continue
    const list = groups.get(record.eventDate) ?? []
    list.push(record)
    groups.set(record.eventDate, list)
  }
  for (const list of groups.values()) {
    list.sort((a, b) => (a.arrivalTime ?? '99:99').localeCompare(b.arrivalTime ?? '99:99'))
  }
  return groups
}

export function monthLabel(year: number, month: number): string {
  const label = new Date(year, month, 1).toLocaleDateString('es-CL', {
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}
