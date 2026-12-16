import type { ReservationRecord } from '@/domain'

export interface PanelStats {
  /** Eventos desde hoy con pedido Abonado o Pagado. */
  upcoming: number
  /** Lo recibido: abonos de los Abonados + total de los Pagados. */
  collected: number
  /** Lo que falta cobrar de los Abonados: total − abono. */
  pending: number
}

/** Indicadores del panel. `today` en formato `YYYY-MM-DD`. */
export function computeStats(records: readonly ReservationRecord[], today: string): PanelStats {
  let upcoming = 0
  let collected = 0
  let pending = 0
  for (const r of records) {
    if (r.status !== 'paid' && r.status !== 'deposit-paid') continue
    if (r.eventDate !== null && r.eventDate >= today) upcoming += 1
    if (r.status === 'paid') {
      collected += r.total
    } else {
      collected += r.amountPaid
      pending += Math.max(0, r.total - r.amountPaid)
    }
  }
  return { upcoming, collected, pending }
}
