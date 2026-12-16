import type { ReservationStatus } from '@/domain'
import { STATUS_LABELS } from '@/shared/labels'

export function StatusBadge({ status }: { status: ReservationStatus }) {
  return <span className={`status-badge status--${status}`}>{STATUS_LABELS[status]}</span>
}
