import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  busy?: boolean
  error?: string | null
  onConfirm(): void
  onCancel(): void
}

/** Diálogo de confirmación para acciones destructivas. */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busy = false,
  error,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="reservation-dialog confirm-dialog"
      role="alertdialog"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      onCancel={(event) => {
        // Escape: se cierra desde el estado del padre, salvo mientras se procesa.
        event.preventDefault()
        if (!busy) onCancel()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !busy) onCancel()
      }}
    >
      {open && (
        <div className="reservation-dialog__body">
          <h2 id="confirm-dialog-title" className="confirm-dialog__title">
            {title}
          </h2>
          <div id="confirm-dialog-message" className="confirm-dialog__message">
            {children}
          </div>
          {error && (
            <p className="status-select__error" role="alert">
              {error}
            </p>
          )}
          <div className="confirm-dialog__actions">
            <button
              type="button"
              className="btn btn--light btn--sm"
              onClick={onCancel}
              disabled={busy}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={onConfirm}
              disabled={busy}
              autoFocus
            >
              {busy ? 'Eliminando…' : confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
