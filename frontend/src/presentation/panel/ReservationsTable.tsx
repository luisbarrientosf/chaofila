import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ReservationRecord } from '@/domain'
import { formatCLP, formatDateTime, formatIsoDate } from '@/shared/format'
import { SCHEDULE_LABELS } from '@/shared/labels'
import { compareReservations, type SortKey } from './sorting'
import { PeopleIcons } from './PeopleIcons'
import { StatusBadge } from './StatusBadge'

interface Props {
  reservations: readonly ReservationRecord[]
  onSelect(reservation: ReservationRecord): void
}

function matches(r: ReservationRecord, query: string): boolean {
  if (!query) return true
  const haystack = `${r.firstName} ${r.lastName} ${r.phone} ${r.eventName} ${r.venue}`
  return haystack.toLocaleLowerCase('es').includes(query)
}

/** Vista de tabla: búsqueda, orden y fila clickeable para ver el detalle. */
export function ReservationsTable({ reservations, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('createdAt')

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('es')
    return reservations.filter((r) => matches(r, q)).sort(compareReservations(sort))
  }, [reservations, query, sort])

  return (
    <div className="panel-card">
      <div className="table-toolbar">
        <label className="table-search">
          <Search size={16} aria-hidden="true" />
          <span className="visually-hidden">Buscar</span>
          <input
            type="search"
            className="input"
            placeholder="Buscar por cliente, teléfono, evento o recinto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="table-sort">
          <span>Ordenar por</span>
          <select
            className="input select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="createdAt">Más recientes</option>
            <option value="eventDate">Fecha del evento</option>
            <option value="name">Nombre del cliente</option>
            <option value="event">Evento</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="panel-empty">
          {reservations.length === 0
            ? 'No hay reservas con los estados seleccionados.'
            : 'Ninguna reserva coincide con la búsqueda.'}
        </p>
      ) : (
        <div className="table-scroll">
          <table className="reservations-table">
            <thead>
              <tr>
                <th scope="col">Evento</th>
                <th scope="col">Fecha</th>
                <th scope="col">Llegada</th>
                <th scope="col">Cliente</th>
                <th scope="col">Teléfono</th>
                <th scope="col">Recinto</th>
                <th scope="col">Horario</th>
                <th scope="col" className="num">
                  Horas
                </th>
                <th scope="col">Personas</th>
                <th scope="col" className="num">
                  Total
                </th>
                <th scope="col" className="num">
                  Abonado
                </th>
                <th scope="col">Estado</th>
                <th scope="col">Recibida</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <button type="button" className="row-link" onClick={() => onSelect(r)}>
                      {r.eventName}
                    </button>
                  </td>
                  <td className="nowrap">{r.eventDate ? formatIsoDate(r.eventDate) : '—'}</td>
                  <td>{r.arrivalTime ?? '—'}</td>
                  <td className="nowrap">
                    {r.firstName} {r.lastName}
                  </td>
                  <td className="nowrap">{r.phone}</td>
                  <td>{r.venue || '—'}</td>
                  <td>{SCHEDULE_LABELS[r.scheduleType]}</td>
                  <td className="num">{r.hours}</td>
                  <td>
                    <PeopleIcons count={r.people} />
                  </td>
                  <td className="num nowrap">{formatCLP(r.total)}</td>
                  <td className="num nowrap">
                    {formatCLP(r.status === 'paid' ? r.total : r.amountPaid)}
                  </td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="nowrap">{formatDateTime(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
