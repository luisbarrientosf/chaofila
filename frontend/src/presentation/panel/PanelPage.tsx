import { CalendarDays, LogOut, RefreshCw, Table } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ReservationRecord } from '@/domain'
import { formatCLP } from '@/shared/format'
import { Logo } from '../components/Logo'
import { useAuth } from './AuthContext'
import { toIsoDate } from './calendar'
import { ReservationDetail } from './ReservationDetail'
import { ReservationsCalendar } from './ReservationsCalendar'
import { ReservationsTable } from './ReservationsTable'
import { useReservations } from './useReservations'

type View = 'table' | 'calendar'

const VIEWS: { id: View; label: string; icon: typeof Table }[] = [
  { id: 'table', label: 'Tabla', icon: Table },
  { id: 'calendar', label: 'Calendario', icon: CalendarDays },
]

/** Panel de administración: reservas recibidas en tabla y calendario. */
export function PanelPage() {
  const { session, logout } = useAuth()
  const { reservations, loading, error, reload } = useReservations()
  const [view, setView] = useState<View>('table')
  const [selected, setSelected] = useState<ReservationRecord | null>(null)

  const stats = useMemo(() => {
    const today = toIsoDate(new Date())
    const upcoming = reservations.filter(
      (r) => r.status !== 'cancelled' && r.eventDate !== null && r.eventDate >= today,
    )
    return {
      total: reservations.length,
      upcoming: upcoming.length,
      upcomingAmount: upcoming.reduce((sum, r) => sum + r.total, 0),
    }
  }, [reservations])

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
          <button
            type="button"
            className="btn btn--light btn--sm"
            onClick={() => void reload()}
            disabled={loading}
          >
            <RefreshCw size={16} aria-hidden="true" className={loading ? 'spin' : undefined} />
            Actualizar
          </button>
        </div>

        <section className="panel-stats" aria-label="Resumen">
          <div className="stat">
            <span className="stat__label">Reservas totales</span>
            <span className="stat__value">{stats.total}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Próximos eventos</span>
            <span className="stat__value">{stats.upcoming}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Monto próximos</span>
            <span className="stat__value">{formatCLP(stats.upcomingAmount)}</span>
          </div>
        </section>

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
              <ReservationsTable reservations={reservations} onSelect={setSelected} />
            ) : (
              <ReservationsCalendar reservations={reservations} onSelect={setSelected} />
            )}
          </div>
        )}
      </main>

      <ReservationDetail reservation={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
