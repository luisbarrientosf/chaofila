import {
  Calendar,
  Clock,
  Flag,
  MapPin,
  MessageSquare,
  Music,
  Phone,
  Save,
  Sun,
  Ticket,
  Timer,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  RESERVATION_STATUSES,
  SCHEDULE_TYPES,
  UNPAID_STATUSES,
  ValidationError,
  type FieldErrors,
  type ReservationRecord,
  type ReservationRequest,
  type ReservationStatus,
  type ScheduleType,
  type TicketStatus,
} from '@/domain'
import type { ManualReservationFields } from '@/application'
import { formatCLP } from '@/shared/format'
import { HOURS, MINUTES, toArrivalTime, withDefaultMinute } from '@/shared/time'
import { SCHEDULE_LABELS, STATUS_LABELS, TICKET_LABELS } from '@/shared/labels'
import { Field } from '../components/Field'
import { useContainer } from '../providers/ContainerContext'

/** Un pedido nuevo no puede nacer cancelado. */
const INITIAL_STATUSES = RESERVATION_STATUSES.filter((status) => status !== 'cancelled')

interface Props {
  open: boolean
  onClose(): void
  onCreate(
    request: ReservationRequest,
    status: ReservationStatus,
    amountPaid: number,
  ): Promise<ReservationRecord>
  onCreated(reservation: ReservationRecord): void
}

interface Values {
  firstName: string
  lastName: string
  phone: string
  eventName: string
  venue: string
  eventDate: string
  arrivalHour: string
  arrivalMinute: string
  ticketStatus: TicketStatus
  ticketLocation: string
  scheduleType: ScheduleType
  hours: string
  people: string
  message: string
  status: ReservationStatus
  amountPaid: string
}

const initialValues = (minHours: number): Values => ({
  firstName: '',
  lastName: '',
  phone: '',
  eventName: '',
  venue: '',
  eventDate: '',
  arrivalHour: '',
  arrivalMinute: '',
  ticketStatus: 'has-ticket',
  ticketLocation: '',
  scheduleType: 'day',
  hours: String(minHours),
  people: '1',
  message: '',
  status: 'pending',
  amountPaid: '0',
})

const toRequest = ({
  status: _status,
  amountPaid: _amountPaid,
  arrivalHour,
  arrivalMinute,
  ...v
}: Values): ReservationRequest => ({
  ...v,
  arrivalTime: toArrivalTime(arrivalHour, arrivalMinute),
  hours: Number(v.hours),
  people: Number(v.people),
})

/** Formulario para ingresar un pedido desde el panel (no abre WhatsApp). */
export function NewReservationDialog({ open, onClose, onCreate, onCreated }: Props) {
  const { pricingPolicy, getQuote, venues } = useContainer()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [values, setValues] = useState(() => initialValues(pricingPolicy.minHours))
  const [errors, setErrors] = useState<FieldErrors<ManualReservationFields>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const quote = useMemo(
    () => getQuote.execute(values.scheduleType, Number(values.hours), Number(values.people)),
    [getQuote, values.scheduleType, values.hours, values.people],
  )

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target
    setValues((prev) => {
      const next =
        name === 'arrivalHour'
          ? withDefaultMinute({ ...prev, arrivalHour: value })
          : { ...prev, [name]: value }
      // Mismas reglas que el backend: un abono pasa el pedido a Abonado y
      // Pendiente o Cancelado dejan el abono en 0.
      if (name === 'amountPaid' && Number(value) > 0 && UNPAID_STATUSES.includes(prev.status)) {
        next.status = 'deposit-paid'
      }
      if (name === 'status' && UNPAID_STATUSES.includes(value as ReservationStatus)) {
        next.amountPaid = '0'
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const close = () => {
    setValues(initialValues(pricingPolicy.minHours))
    setErrors({})
    setFormError(null)
    onClose()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const created = await onCreate(toRequest(values), values.status, Number(values.amountPaid))
      close()
      onCreated(created)
    } catch (err) {
      if (err instanceof ValidationError) {
        setErrors(err.fieldErrors as FieldErrors<ManualReservationFields>)
      } else {
        setFormError(err instanceof Error ? err.message : 'No pudimos guardar el pedido')
      }
    } finally {
      setSaving(false)
    }
  }

  const input = (name: keyof ManualReservationFields) => ({
    id: `new-${name}`,
    name,
    className: 'input',
    onChange: handleChange,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `new-${name}-error` : undefined,
  })

  return (
    <dialog
      ref={dialogRef}
      className="reservation-dialog reservation-dialog--wide"
      aria-labelledby="new-reservation-title"
      onClose={close}
    >
      <form className="reservation-dialog__body" onSubmit={handleSubmit} noValidate>
        <header className="reservation-dialog__head">
          <div>
            <h2 id="new-reservation-title">Nuevo pedido</h2>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Cerrar">
            <X size={20} />
          </button>
        </header>

        <div className="form-grid">
          <Field id="new-firstName" label="Nombre" icon={User} required error={errors.firstName}>
            <input {...input('firstName')} value={values.firstName} />
          </Field>
          <Field id="new-lastName" label="Apellido" icon={User} required error={errors.lastName}>
            <input {...input('lastName')} value={values.lastName} />
          </Field>
          <Field id="new-phone" label="Teléfono" icon={Phone} required error={errors.phone}>
            <input
              {...input('phone')}
              type="tel"
              placeholder="+56 9 1234 5678"
              value={values.phone}
            />
          </Field>
          <Field
            id="new-eventName"
            label="Evento / Concierto"
            icon={Music}
            required
            error={errors.eventName}
          >
            <input {...input('eventName')} value={values.eventName} />
          </Field>
          <Field id="new-venue" label="Lugar / Recinto" icon={MapPin}>
            <input {...input('venue')} list="new-venue-options" value={values.venue} />
            <datalist id="new-venue-options">
              {venues.map((venue) => (
                <option key={venue} value={venue} />
              ))}
            </datalist>
          </Field>
          <Field
            id="new-eventDate"
            label="Fecha del evento"
            icon={Calendar}
            error={errors.eventDate}
          >
            <input {...input('eventDate')} type="date" value={values.eventDate} />
          </Field>
          <Field
            id="new-arrivalHour"
            label="Hora de llegada a la fila"
            icon={Clock}
            error={errors.arrivalTime}
          >
            <div className="time-row">
              <select
                id="new-arrivalHour"
                name="arrivalHour"
                className="input select"
                aria-label="Hora"
                value={values.arrivalHour}
                onChange={handleChange}
              >
                <option value="">Hora</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <span aria-hidden="true">:</span>
              <select
                name="arrivalMinute"
                className="input select"
                aria-label="Minutos"
                value={values.arrivalMinute}
                onChange={handleChange}
              >
                <option value="">Min</option>
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </Field>
          <Field id="new-ticketStatus" label="¿Tiene entrada?" icon={Ticket}>
            <select {...input('ticketStatus')} className="input select" value={values.ticketStatus}>
              {Object.entries(TICKET_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="new-ticketLocation" label="Ubicación de la entrada" icon={MapPin}>
            <input {...input('ticketLocation')} value={values.ticketLocation} />
          </Field>
          <Field id="new-scheduleType" label="Tipo de horario" icon={Sun}>
            <select {...input('scheduleType')} className="input select" value={values.scheduleType}>
              {SCHEDULE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {SCHEDULE_LABELS[type]} — {formatCLP(pricingPolicy.hourlyRates[type])}/hr
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="new-hours"
            label="Horas"
            hint={`(mín. ${pricingPolicy.minHours})`}
            icon={Timer}
            error={errors.hours}
          >
            <input
              {...input('hours')}
              type="number"
              inputMode="numeric"
              min={pricingPolicy.minHours}
              max={pricingPolicy.maxHours}
              step={1}
              value={values.hours}
            />
          </Field>
          <Field
            id="new-people"
            label="Personas"
            hint={`(máx. ${pricingPolicy.maxPeople})`}
            icon={Users}
            error={errors.people}
          >
            <input
              {...input('people')}
              type="number"
              inputMode="numeric"
              min={pricingPolicy.minPeople}
              max={pricingPolicy.maxPeople}
              step={1}
              value={values.people}
            />
          </Field>
          <Field id="new-status" label="Estado" icon={Flag}>
            <select
              id="new-status"
              name="status"
              className={`input select status-select__input status--${values.status}`}
              value={values.status}
              onChange={handleChange}
            >
              {INITIAL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="new-amountPaid"
            label="Monto abonado"
            hint="(CLP)"
            icon={Wallet}
            error={errors.amountPaid}
          >
            <input
              {...input('amountPaid')}
              type="number"
              inputMode="numeric"
              min={0}
              max={quote.total}
              step={1000}
              value={values.amountPaid}
            />
          </Field>
          <Field id="new-message" label="Notas" icon={MessageSquare} full>
            <textarea
              {...input('message')}
              className="input textarea"
              rows={2}
              value={values.message}
            />
          </Field>
        </div>

        <p className="new-reservation__total">
          Total <strong>{formatCLP(quote.total)}</strong>{' '}
          <span>
            ({quote.hours} h × {formatCLP(quote.hourlyRate)} × {quote.people}{' '}
            {quote.people === 1 ? 'persona' : 'personas'})
          </span>
        </p>

        {formError && (
          <p className="panel-error" role="alert">
            {formError}
          </p>
        )}

        <div className="new-reservation__actions">
          <button type="button" className="btn btn--light" onClick={close}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--dark" disabled={saving}>
            <Save size={16} aria-hidden="true" /> {saving ? 'Guardando…' : 'Guardar pedido'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
