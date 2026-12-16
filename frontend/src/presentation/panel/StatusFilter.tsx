import { RESERVATION_STATUSES, type ReservationStatus } from '@/domain'
import { STATUS_LABELS } from '@/shared/labels'

interface Props {
  selected: ReadonlySet<ReservationStatus>
  counts: Readonly<Record<ReservationStatus, number>>
  onToggle(status: ReservationStatus): void
}

/** Filtro de selección múltiple por estado; aplica a la tabla y al calendario. */
export function StatusFilter({ selected, counts, onToggle }: Props) {
  return (
    <div className="status-filter" role="group" aria-label="Filtrar por estado">
      <span className="status-filter__label">Estados</span>
      <div className="status-filter__chips">
        {RESERVATION_STATUSES.map((status) => {
          const active = selected.has(status)
          return (
            <button
              key={status}
              type="button"
              className={`status-filter__chip status--${status}${active ? ' status-filter__chip--active' : ''}`}
              aria-pressed={active}
              onClick={() => onToggle(status)}
            >
              {STATUS_LABELS[status]}
              <span className="status-filter__count">{counts[status]}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
