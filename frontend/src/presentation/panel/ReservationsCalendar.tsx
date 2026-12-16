import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { COMMITTED_STATUSES, type ReservationRecord } from '@/domain'
import { formatCLP, formatIsoDate } from '@/shared/format'
import { PeopleIcons } from './PeopleIcons'
import { StatusBadge } from './StatusBadge'
import { groupByEventDate, monthGrid, monthLabel, toIsoDate, WEEKDAYS } from './calendar'

interface Props {
  reservations: readonly ReservationRecord[]
  onSelect(reservation: ReservationRecord): void
}

const MAX_CHIPS = 3

/** Vista de calendario mensual según la fecha del evento. */
export function ReservationsCalendar({ reservations, onSelect }: Props) {
  const today = toIsoDate(new Date())
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDay, setSelectedDay] = useState<string | null>(today)

  const byDate = useMemo(() => groupByEventDate(reservations), [reservations])
  const weeks = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])
  const undated = reservations.filter((r) => !r.eventDate).length
  const selected = selectedDay ? (byDate.get(selectedDay) ?? []) : []
  // Solo suma lo comprometido: pedidos Abonados y Pagados.
  const dayTotal = selected
    .filter((r) => COMMITTED_STATUSES.includes(r.status))
    .reduce((sum, r) => sum + r.total, 0)

  const move = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const goToday = () => {
    const now = new Date()
    setCursor({ year: now.getFullYear(), month: now.getMonth() })
    setSelectedDay(today)
  }

  return (
    <div className="calendar-layout">
      <div className="panel-card">
        <div className="calendar-toolbar">
          <button
            type="button"
            className="icon-btn"
            onClick={() => move(-1)}
            aria-label="Mes anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="calendar-toolbar__title" aria-live="polite">
            {monthLabel(cursor.year, cursor.month)}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={() => move(1)}
            aria-label="Mes siguiente"
          >
            <ChevronRight size={20} />
          </button>
          <button type="button" className="btn btn--light btn--sm" onClick={goToday}>
            Hoy
          </button>
        </div>

        <div className="calendar" role="grid" aria-label="Reservas por día">
          <div className="calendar__row calendar__row--head" role="row">
            {WEEKDAYS.map((day) => (
              <div key={day} className="calendar__weekday" role="columnheader">
                {day}
              </div>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={week[0]!.iso} className="calendar__row" role="row">
              {week.map((day) => {
                const items = byDate.get(day.iso) ?? []
                const classes = [
                  'calendar__day',
                  !day.inMonth && 'calendar__day--out',
                  day.iso === today && 'calendar__day--today',
                  day.iso === selectedDay && 'calendar__day--selected',
                  items.length > 0 && 'calendar__day--busy',
                ]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <div key={day.iso} role="gridcell" className={classes}>
                    <button
                      type="button"
                      className="calendar__day-btn"
                      onClick={() => setSelectedDay(day.iso)}
                      aria-label={`${formatIsoDate(day.iso)}: ${items.length} reserva${items.length === 1 ? '' : 's'}`}
                      aria-pressed={day.iso === selectedDay}
                    >
                      <span className="calendar__num">{day.day}</span>
                      {items.length > 0 && <span className="calendar__count">{items.length}</span>}
                    </button>
                    <ul className="calendar__chips">
                      {items.slice(0, MAX_CHIPS).map((r) => (
                        <li key={r.id}>
                          <button
                            type="button"
                            className={`calendar__chip status--${r.status}`}
                            onClick={() => onSelect(r)}
                            title={`${r.arrivalTime ?? ''} ${r.eventName} · ${r.firstName} ${r.lastName}`}
                          >
                            {r.arrivalTime && <strong>{r.arrivalTime}</strong>} {r.eventName}
                          </button>
                        </li>
                      ))}
                      {items.length > MAX_CHIPS && (
                        <li className="calendar__more">+{items.length - MAX_CHIPS} más</li>
                      )}
                    </ul>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        {undated > 0 && (
          <p className="calendar__note">
            {undated} reserva{undated === 1 ? '' : 's'} sin fecha de evento: revísala
            {undated === 1 ? '' : 's'} en la vista de tabla.
          </p>
        )}
      </div>

      <aside className="panel-card day-list" aria-live="polite">
        <h3 className="day-list__title">
          <span>{selectedDay ? formatIsoDate(selectedDay) : 'Selecciona un día'}</span>
          {selected.length > 0 && (
            <span className="day-list__total" title="Total del día (Abonados y Pagados)">
              {formatCLP(dayTotal)}
            </span>
          )}
        </h3>
        {selected.length === 0 ? (
          <p className="panel-empty">Sin reservas este día.</p>
        ) : (
          <ul className="day-list__items">
            {selected.map((r) => (
              <li key={r.id}>
                <button type="button" className="day-list__item" onClick={() => onSelect(r)}>
                  <span className="day-list__time">{r.arrivalTime ?? '--:--'}</span>
                  <span className="day-list__info">
                    <strong className="day-list__event">{r.eventName}</strong>
                    <span>
                      {r.firstName} {r.lastName}
                    </span>
                    <span className="day-list__row">
                      <strong>{r.hours} h</strong> <PeopleIcons count={r.people} />
                    </span>
                    <span className="day-list__row">
                      <strong className="day-list__amount">{formatCLP(r.total)}</strong>
                      <StatusBadge status={r.status} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  )
}
