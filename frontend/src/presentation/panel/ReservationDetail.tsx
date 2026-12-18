import { MessageCircle, Save, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  canDeleteReservation,
  RESERVATION_STATUSES,
  ValidationError,
  type ReservationRecord,
  type ReservationStatus,
} from '@/domain'
import { formatCLP, formatDateTime, formatIsoDate, whatsappLink } from '@/shared/format'
import { SCHEDULE_LABELS, STATUS_LABELS, TICKET_LABELS } from '@/shared/labels'
import { ConfirmDialog } from './ConfirmDialog'

interface Props {
  reservation: ReservationRecord | null
  onClose(): void
  onStatusChange(id: string, status: ReservationStatus): Promise<unknown>
  onPaymentSave(reservation: ReservationRecord, amountPaid: number): Promise<unknown>
  onDelete(reservation: ReservationRecord): Promise<unknown>
}

/** Ficha de una reserva en un diálogo modal. */
export function ReservationDetail({
  reservation,
  onClose,
  onStatusChange,
  onPaymentSave,
  onDelete,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [saving, setSaving] = useState(false)
  // El error se guarda con el id de la reserva para no mostrarlo al abrir otra.
  const [failure, setFailure] = useState<{ id: string; message: string } | null>(null)
  const statusError = failure && failure.id === reservation?.id ? failure.message : null

  // Borrador del abono: se guarda con el id para reiniciarlo al abrir otro pedido.
  const [draft, setDraft] = useState<{ id: string; value: string } | null>(null)
  const [paymentState, setPaymentState] = useState<{
    id: string
    saving: boolean
    message: string | null
  } | null>(null)
  const draftValue =
    reservation && draft?.id === reservation.id ? draft.value : String(reservation?.amountPaid ?? 0)
  const payment = paymentState && paymentState.id === reservation?.id ? paymentState : null

  const savePayment = async (event: FormEvent<HTMLFormElement>, r: ReservationRecord) => {
    event.preventDefault()
    setPaymentState({ id: r.id, saving: true, message: null })
    try {
      await onPaymentSave(r, Number(draftValue))
      setDraft(null)
      setPaymentState(null)
    } catch (err) {
      const message =
        err instanceof ValidationError
          ? Object.values(err.fieldErrors as Record<string, string>)[0]
          : err instanceof Error
            ? err.message
            : 'No pudimos guardar el abono'
      setPaymentState({ id: r.id, saving: false, message: message ?? 'Monto inválido' })
    }
  }

  const changeStatus = async (id: string, status: ReservationStatus) => {
    setSaving(true)
    setFailure(null)
    try {
      await onStatusChange(id, status)
    } catch (err) {
      setFailure({
        id,
        message: err instanceof Error ? err.message : 'No pudimos cambiar el estado',
      })
    } finally {
      setSaving(false)
    }
  }

  // Confirmación de borrado: se guarda con el id para no arrastrarla a otro pedido.
  const [deletion, setDeletion] = useState<{
    id: string
    busy: boolean
    error: string | null
  } | null>(null)
  const confirmDelete = deletion && deletion.id === reservation?.id ? deletion : null

  const deleteReservation = async (r: ReservationRecord) => {
    setDeletion({ id: r.id, busy: true, error: null })
    try {
      await onDelete(r)
      setDeletion(null)
    } catch (err) {
      const message =
        err instanceof ValidationError
          ? Object.values(err.fieldErrors as Record<string, string>)[0]
          : err instanceof Error
            ? err.message
            : undefined
      setDeletion({ id: r.id, busy: false, error: message ?? 'No pudimos eliminar el pedido' })
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (reservation && !dialog.open) dialog.showModal()
    if (!reservation && dialog.open) dialog.close()
  }, [reservation])

  const r = reservation
  return (
    <>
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
              <dt>Personas</dt>
              <dd>{r.people}</dd>
              <dt>Total</dt>
              <dd>
                <strong>{formatCLP(r.total)}</strong>
              </dd>
              <dt>Abonado</dt>
              <dd>
                <form className="payment-form" onSubmit={(e) => void savePayment(e, r)}>
                  <label className="visually-hidden" htmlFor="amount-paid">
                    Monto abonado
                  </label>
                  <span className="payment-form__prefix" aria-hidden="true">
                    $
                  </span>
                  <input
                    id="amount-paid"
                    className="input payment-form__input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={r.total}
                    step={1000}
                    value={draftValue}
                    onChange={(e) => setDraft({ id: r.id, value: e.target.value })}
                  />
                  <button
                    type="submit"
                    className="btn btn--dark btn--sm"
                    disabled={payment?.saving || Number(draftValue) === r.amountPaid}
                  >
                    <Save size={14} aria-hidden="true" />{' '}
                    {payment?.saving ? 'Guardando…' : 'Guardar'}
                  </button>
                </form>
                {payment?.message && (
                  <p className="status-select__error" role="alert">
                    {payment.message}
                  </p>
                )}
              </dd>
              <dt>Saldo</dt>
              <dd>{formatCLP(Math.max(0, r.total - r.amountPaid))}</dd>
              <dt>Estado</dt>
              <dd>
                <label className="status-select">
                  <span className="visually-hidden">Cambiar estado</span>
                  <select
                    className={`input select status-select__input status--${r.status}`}
                    value={r.status}
                    disabled={saving}
                    onChange={(e) => void changeStatus(r.id, e.target.value as ReservationStatus)}
                  >
                    {RESERVATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  {saving && <span className="status-select__saving">Guardando…</span>}
                </label>
                {statusError && (
                  <p className="status-select__error" role="alert">
                    {statusError}
                  </p>
                )}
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

            {canDeleteReservation(r) && (
              <footer className="reservation-dialog__footer">
                <button
                  type="button"
                  className="btn btn--danger-outline btn--sm"
                  onClick={() => setDeletion({ id: r.id, busy: false, error: null })}
                >
                  <Trash2 size={14} aria-hidden="true" /> Eliminar pedido
                </button>
              </footer>
            )}
          </div>
        )}
      </dialog>

      <ConfirmDialog
        open={Boolean(r && confirmDelete)}
        title="¿Eliminar pedido?"
        confirmLabel="Eliminar"
        busy={confirmDelete?.busy}
        error={confirmDelete?.error}
        onCancel={() => setDeletion(null)}
        onConfirm={() => r && void deleteReservation(r)}
      >
        {r && (
          <p>
            Se eliminará el pedido de{' '}
            <strong>
              {r.firstName} {r.lastName}
            </strong>{' '}
            para <strong>{r.eventName}</strong>. Esta acción no se puede deshacer.
          </p>
        )}
      </ConfirmDialog>
    </>
  )
}
