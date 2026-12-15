import { MessageCircle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { ReservationRecord } from '@/domain'
import { formatCLP, formatDateTime, formatIsoDate, whatsappLink } from '@/shared/format'
import { SCHEDULE_LABELS, TICKET_LABELS } from '@/shared/labels'
import { StatusBadge } from './StatusBadge'

interface Props {
  reservation: ReservationRecord | null
  onClose(): void
}

/** Ficha de una reserva en un diálogo modal. */
export function ReservationDetail({ reservation, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (reservation && !dialog.open) dialog.showModal()
    if (!reservation && dialog.open) dialog.close()
  }, [reservation])

  const r = reservation
  return (
    <dialog
      ref={dialogRef}
      className="reservation-dialog"
      aria-labelledby="reservation-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
    >
      {r && (
        <div className="reservation-dialog__body">
          <header className="reservation-dialog__head">
            <div>
              <p className="reservation-dialog__eyebrow">
                {r.eventDate ? formatIsoDate(r.eventDate) : 'Sin fecha'}
                {r.arrivalTime ? ` · llegada ${r.arrivalTime}` : ''}
              </p>
              <h2 id="reservation-dialog-title">{r.eventName}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
              <X size={20} />
            </button>
          </header>

          <dl className="detail-list">
            <dt>Cliente</dt>
            <dd>
              {r.firstName} {r.lastName}
            </dd>
            <dt>Teléfono</dt>
            <dd>
              <a href={whatsappLink(r.phone)} target="_blank" rel="noreferrer" className="link">
                <MessageCircle size={14} aria-hidden="true" /> {r.phone}
              </a>
            </dd>
            <dt>Recinto</dt>
            <dd>{r.venue || '—'}</dd>
            <dt>Entrada</dt>
            <dd>
              {TICKET_LABELS[r.ticketStatus]}
              {r.ticketLocation ? ` (${r.ticketLocation})` : ''}
            </dd>
            <dt>Horario</dt>
            <dd>
              {SCHEDULE_LABELS[r.scheduleType]} · {r.hours} h × {formatCLP(r.hourlyRate)}
            </dd>
            <dt>Total</dt>
            <dd>
              <strong>{formatCLP(r.total)}</strong>
            </dd>
            <dt>Estado</dt>
            <dd>
              <StatusBadge status={r.status} />
            </dd>
            <dt>Recibida</dt>
            <dd>{formatDateTime(r.createdAt)}</dd>
            {r.message && (
              <>
                <dt>Mensaje</dt>
                <dd className="detail-list__message">{r.message}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </dialog>
  )
}
