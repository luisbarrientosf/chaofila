import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ValidationError,
  type FieldErrors,
  type ReservationRequest,
  type ScheduleType,
  type TicketStatus,
} from '@/domain'
import { toArrivalTime, withDefaultMinute } from '@/shared/time'
import { useContainer } from '../providers/ContainerContext'

export interface ReservationFormValues {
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
}

type Status = 'idle' | 'submitting' | 'sent'

function initialValues(minHours: number): ReservationFormValues {
  return {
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
  }
}

function toRequest(values: ReservationFormValues): ReservationRequest {
  const arrivalTime = toArrivalTime(values.arrivalHour, values.arrivalMinute)
  return {
    firstName: values.firstName,
    lastName: values.lastName,
    phone: values.phone,
    eventName: values.eventName,
    venue: values.venue,
    eventDate: values.eventDate,
    arrivalTime,
    ticketStatus: values.ticketStatus,
    ticketLocation: values.ticketLocation,
    scheduleType: values.scheduleType,
    hours: Number(values.hours),
    people: Number(values.people),
    message: values.message,
  }
}

/** Errores de dominio mapeados a los campos del formulario. */
export type FormErrors = FieldErrors<ReservationFormValues>

function toFormErrors(errors: FieldErrors<ReservationRequest>): FormErrors {
  const { arrivalTime, hours, ...rest } = errors
  const mapped: FormErrors = { ...rest, hours: hours }
  if (arrivalTime) mapped.arrivalHour = arrivalTime
  return mapped
}

/** Estado y acciones del formulario de reserva (adaptador entre la UI y los casos de uso). */
export function useReservationForm() {
  const { getQuote, submitReservation, pricingPolicy } = useContainer()
  const [values, setValues] = useState(() => initialValues(pricingPolicy.minHours))
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<Status>('idle')

  const quote = useMemo(
    () => getQuote.execute(values.scheduleType, Number(values.hours), Number(values.people)),
    [getQuote, values.scheduleType, values.hours, values.people],
  )

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target
    setValues((prev) => {
      const next = { ...prev, [name]: value }
      return name === 'arrivalHour' ? withDefaultMinute(next) : next
    })
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    if (status === 'sent') setStatus('idle')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('submitting')
    try {
      await submitReservation.execute(toRequest(values))
      setErrors({})
      setStatus('sent')
    } catch (error) {
      setStatus('idle')
      if (error instanceof ValidationError) {
        const formErrors = toFormErrors(error.fieldErrors as FieldErrors<ReservationRequest>)
        setErrors(formErrors)
        const firstInvalid = Object.keys(formErrors).find(
          (key) => formErrors[key as keyof FormErrors],
        )
        if (firstInvalid) document.getElementById(firstInvalid)?.focus()
        return
      }
      throw error
    }
  }

  return { values, errors, status, quote, pricingPolicy, handleChange, handleSubmit }
}
