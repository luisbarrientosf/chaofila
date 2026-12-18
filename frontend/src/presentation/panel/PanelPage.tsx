import { CalendarDays, LogOut, Plus, RefreshCw, Table } from 'lucide-react'
import { useMemo, useState } from 'react'
import { RESERVATION_STATUSES, type ReservationStatus } from '@/domain'
import { formatCLP } from '@/shared/format'
import { Logo } from '../components/Logo'
import { useAuth } from './AuthContext'
import { toIsoDate } from './calendar'
import { NewReservationDialog } from './NewReservationDialog'
import { ReservationDetail } from './ReservationDetail'
import { ReservationsCalendar } from './ReservationsCalendar'
import { ReservationsTable } from './ReservationsTable'
import { StatusFilter } from './StatusFilter'
import { computeStats } from './stats'
import { useReservations } from './useReservations'

type View = 'table' | 'calendar'

/** Por defecto el panel muestra solo las reservas abonadas. */
const DEFAULT_STATUSES: readonly ReservationStatus[] = ['deposit-paid']

const VIEWS: { id: View; label: string; icon: typeof Table }[] = [
  { id: 'table', label: 'Tabla', icon: Table },
  { id: 'calendar', label: 'Calendario', icon: CalendarDays },
]

/** Panel de administración: reservas recibidas en tabla y calendario. */
export function PanelPage() {
  const { session, logout } = useAuth()
  const {
    reservations,
    loading,
    error,
    reload,
    updateStatus,
    createReservation,
    savePayment,
    removeReservation,
  } = useReservations()
  const [view, setView] = useState<View>('table')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [statuses, setStatuses] = useState<ReadonlySet<ReservationStatus>>(
    () => new Set(DEFAULT_STATUSES),
  )

  const toggleStatus = (status: ReservationStatus) =>
    setStatuses((prev) => {
      const next = new Set(prev)
      if (next.has(status)) next.delete(status)
      else next.add(status)
      return next
    })

  const counts = useMemo(() => {
    const result = Object.fromEntries(RESERVATION_STATUSES.map((s) => [s, 0])) as Record<
      ReservationStatus,
      number
    >
    for (const r of reservations) result[r.status] += 1
    return result
  }, [reservations])

  const visible = useMemo(
    () => reservations.filter((r) => statuses.has(r.status)),
    [reservations, statuses],
  )

  // Se busca por id para que el modal refleje los cambios de estado.
  const selected = reservations.find((r) => r.id === selectedId) ?? null

  // Los indicadores no dependen del filtro: siempre miran Abonados y Pagados.
  const stats = useMemo(() => computeStats(reservations, toIsoDate(new Date())), [reservations])

  return (
    <div className="panel">
      <header className="panel-header">
        <div className="container panel-header__inner">
          <div className="panel-header__brand">
            <Logo variant="lima" />
            <span className="panel-header__title">Panel</span>
          </div>
          <div className="panel-header__user">
            <span className="panel-header__email">{session?.user.email}</span>
            <button type="button" className="btn btn--primary btn--sm" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="container panel-main">
        <div className="panel-heading">
          <h1>Reservas</h1>
          <div className="panel-heading__actions">
            <button
              type="button"
              className="btn btn--dark btn--sm"
              onClick={() => setCreating(true)}
            >
              <Plus size={16} aria-hidden="true" /> Nuevo pedido
            </button>
          </div>
        </div>

        <section className="panel-stats" aria-label="Resumen">
          <div className="stat">
            <span className="stat__label">Próximos eventos</span>
            <span className="stat__value">{stats.upcoming}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Montos pagados</span>
            <span className="stat__value">{formatCLP(stats.collected)}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Montos pendientes</span>
            <span className="stat__value">{formatCLP(stats.pending)}</span>
          </div>
        </section>

        <div className="panel-toolbar">
          <div className="view-tabs" role="tablist" aria-label="Vista">
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={view === id}
                aria-controls={`view-${id}`}
                className={`view-tab${view === id ? ' view-tab--active' : ''}`}
                onClick={() => setView(id)}
              >
                <Icon size={16} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn--light btn--sm"
            onClick={() => void reload()}
            disabled={loading}
            aria-label="Actualizar"
          >
            <RefreshCw size={16} aria-hidden="true" className={loading ? 'spin' : undefined} />
            <span className="panel-toolbar__label">Actualizar</span>
          </button>
        </div>

        <StatusFilter selected={statuses} counts={counts} onToggle={toggleStatus} />

        {error && (
          <p className="panel-error" role="alert">
            {error}
          </p>
        )}

        {loading && reservations.length === 0 ? (
          <p className="panel-loading">Cargando reservas…</p>
        ) : (
          <div id={`view-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`}>
            {view === 'table' ? (
              <ReservationsTable reservations={visible} onSelect={(r) => setSelectedId(r.id)} />
            ) : (
              <ReservationsCalendar reservations={visible} onSelect={(r) => setSelectedId(r.id)} />
            )}
          </div>
        )}
      </main>

      <ReservationDetail
        reservation={selected}
        onClose={() => setSelectedId(null)}
        onStatusChange={updateStatus}
        onPaymentSave={savePayment}
        onDelete={async (r) => {
          await removeReservation(r)
          setSelectedId(null)
        }}
      />

      <NewReservationDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={createReservation}
        onCreated={(created) => {
          // Se asegura de que el pedido nuevo quede visible con el filtro actual.
          setStatuses((prev) => new Set(prev).add(created.status))
          setSelectedId(created.id)
        }}
      />
    </div>
  )
}
