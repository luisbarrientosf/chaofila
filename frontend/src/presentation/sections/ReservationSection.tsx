import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Music,
  Phone,
  Send,
  Sun,
  Ticket,
  Timer,
  User,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { SCHEDULE_TYPES } from '@/domain'
import { formatCLP } from '@/shared/format'
import { SCHEDULE_LABELS, TICKET_LABELS } from '@/shared/labels'
import { mascots } from '../assets/brand'
import { Field } from '../components/Field'
import { SectionHeader } from '../components/SectionHeader'
import { TornEdge } from '../components/TornEdge'
import { useReservationForm } from '../hooks/useReservationForm'
import { useContainer } from '../providers/ContainerContext'

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = ['00', '15', '30', '45']

export function ReservationSection() {
  const { venues } = useContainer()
  const { values, errors, status, quote, pricingPolicy, handleChange, handleSubmit } =
    useReservationForm()
  const [today] = useState(() => new Date().toLocaleDateString('en-CA')) // YYYY-MM-DD local

  const describedBy = (name: keyof typeof errors) => (errors[name] ? `${name}-error` : undefined)

  return (
    <section id="reservar" className="section section--blue">
      <div className="checker reservation__checker" aria-hidden="true" />
      <div className="container">
        <div className="reservation__head">
          <SectionHeader
            eyebrow="Reserva"
            title="Reserva tu fila"
            subtitle="Completa tus datos y confirma por WhatsApp. Así de simple."
          />
          <img
            className="reservation__mascot"
            src={mascots.ticketConfirmando}
            width="1050"
            height="1051"
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
        </div>

        <form className="reservation-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <Field id="firstName" label="Nombre" icon={User} required error={errors.firstName}>
              <input
                id="firstName"
                name="firstName"
                className="input"
                placeholder="Tu nombre"
                autoComplete="given-name"
                value={values.firstName}
                onChange={handleChange}
                aria-invalid={!!errors.firstName}
                aria-describedby={describedBy('firstName')}
              />
            </Field>
            <Field id="lastName" label="Apellido" icon={User} required error={errors.lastName}>
              <input
                id="lastName"
                name="lastName"
                className="input"
                placeholder="Tu apellido"
                autoComplete="family-name"
                value={values.lastName}
                onChange={handleChange}
                aria-invalid={!!errors.lastName}
                aria-describedby={describedBy('lastName')}
              />
            </Field>

            <Field id="phone" label="Teléfono" icon={Phone} required error={errors.phone}>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="input"
                placeholder="+56 9 1234 5678"
                autoComplete="tel"
                value={values.phone}
                onChange={handleChange}
                aria-invalid={!!errors.phone}
                aria-describedby={describedBy('phone')}
              />
            </Field>
            <Field
              id="eventName"
              label="Evento / Concierto"
              icon={Music}
              required
              error={errors.eventName}
            >
              <input
                id="eventName"
                name="eventName"
                className="input"
                placeholder="Ej: Concierto de Bad Bunny"
                value={values.eventName}
                onChange={handleChange}
                aria-invalid={!!errors.eventName}
                aria-describedby={describedBy('eventName')}
              />
            </Field>

            <Field id="venue" label="Lugar / Recinto" icon={MapPin} full>
              <select
                id="venue"
                name="venue"
                className="input select"
                value={values.venue}
                onChange={handleChange}
              >
                <option value="">Selecciona un recinto</option>
                {venues.map((venue) => (
                  <option key={venue} value={venue}>
                    {venue}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="eventDate" label="Fecha del evento" icon={Calendar} error={errors.eventDate}>
              <input
                id="eventDate"
                name="eventDate"
                type="date"
                className="input"
                min={today}
                value={values.eventDate}
                onChange={handleChange}
                aria-invalid={!!errors.eventDate}
                aria-describedby={describedBy('eventDate')}
              />
            </Field>
            <Field
              id="arrivalHour"
              label="¿A qué hora llegamos a hacer tu fila?"
              icon={Clock}
              error={errors.arrivalHour}
            >
              <div className="time-row">
                <select
                  id="arrivalHour"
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

            <Field id="ticketStatus" label="¿Cuenta con entrada?" icon={Ticket}>
              <select
                id="ticketStatus"
                name="ticketStatus"
                className="input select"
                value={values.ticketStatus}
                onChange={handleChange}
              >
                {Object.entries(TICKET_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="ticketLocation" label="Ubicación de la entrada" icon={MapPin}>
              <input
                id="ticketLocation"
                name="ticketLocation"
                className="input"
                placeholder="Ej: Cancha, Platea, Galería"
                value={values.ticketLocation}
                onChange={handleChange}
              />
            </Field>

            <Field id="scheduleType" label="Tipo de horario" icon={Sun}>
              <select
                id="scheduleType"
                name="scheduleType"
                className="input select"
                value={values.scheduleType}
                onChange={handleChange}
              >
                {SCHEDULE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {SCHEDULE_LABELS[type]} — {formatCLP(pricingPolicy.hourlyRates[type])}/hr
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="hours"
              label="Horas totales"
              hint={`(mín. ${pricingPolicy.minHours})`}
              icon={Timer}
              error={errors.hours}
            >
              <input
                id="hours"
                name="hours"
                type="number"
                inputMode="numeric"
                className="input"
                min={pricingPolicy.minHours}
                max={pricingPolicy.maxHours}
                step={1}
                value={values.hours}
                onChange={handleChange}
                aria-invalid={!!errors.hours}
                aria-describedby={describedBy('hours')}
              />
            </Field>
            <Field
              id="people"
              label="Cantidad de personas"
              hint={`(máx. ${pricingPolicy.maxPeople})`}
              icon={Users}
              error={errors.people}
            >
              <input
                id="people"
                name="people"
                type="number"
                inputMode="numeric"
                className="input"
                min={pricingPolicy.minPeople}
                max={pricingPolicy.maxPeople}
                step={1}
                value={values.people}
                onChange={handleChange}
                aria-invalid={!!errors.people}
                aria-describedby={describedBy('people')}
              />
            </Field>
          </div>

          <div className="quote" aria-live="polite">
            <span className="quote__label">Valor total</span>
            <strong className="quote__total">{formatCLP(quote.total)}</strong>
            <span className="quote__detail">
              {quote.hours}h x {formatCLP(quote.hourlyRate)}/hr (
              {SCHEDULE_LABELS[quote.scheduleType].toLowerCase()}) x {quote.people}{' '}
              {quote.people === 1 ? 'persona' : 'personas'}
            </span>
          </div>

          <Field id="message" label="Mensaje adicional" icon={MessageSquare} full>
            <textarea
              id="message"
              name="message"
              className="input textarea"
              rows={3}
              placeholder="¿Algo más que debamos saber?"
              value={values.message}
              onChange={handleChange}
            />
          </Field>

          <button
            type="submit"
            className="btn btn--primary btn--block btn--lg"
            disabled={status === 'submitting'}
          >
            <MessageSquare size={18} aria-hidden="true" />
            Reservar por WhatsApp
            <Send size={16} aria-hidden="true" />
          </button>
          <p className="form-note">
            {status === 'sent'
              ? '¡Listo! Envía el mensaje en WhatsApp para confirmar tu reserva.'
              : 'Se abrirá WhatsApp con los datos del formulario. Solo envía el mensaje para confirmar.'}
          </p>
        </form>
      </div>
      <TornEdge color="pink" />
    </section>
  )
}
