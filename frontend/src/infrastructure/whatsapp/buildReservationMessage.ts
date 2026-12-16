import type { Reservation } from '@/domain'
import { formatCLP, formatIsoDate } from '@/shared/format'
import { SCHEDULE_LABELS, TICKET_LABELS } from '@/shared/labels'

/** Construye el texto de WhatsApp con los datos de la reserva. */
export function buildReservationMessage({ request, quote }: Reservation): string {
  const lines: Array<string | false> = [
    '¡Hola! Quiero reservar un cupo para que me hagan la fila 🙌',
    '',
    `*Nombre:* ${request.firstName.trim()} ${request.lastName.trim()}`,
    `*Teléfono:* ${request.phone.trim()}`,
    `*Evento:* ${request.eventName.trim()}`,
    !!request.venue && `*Lugar:* ${request.venue}`,
    !!request.eventDate && `*Fecha:* ${formatIsoDate(request.eventDate)}`,
    !!request.arrivalTime && `*Hora de llegada a la fila:* ${request.arrivalTime}`,
    `*¿Tiene entrada?:* ${TICKET_LABELS[request.ticketStatus]}`,
    !!request.ticketLocation.trim() &&
      `*Ubicación de la entrada:* ${request.ticketLocation.trim()}`,
    `*Horario:* ${SCHEDULE_LABELS[quote.scheduleType]} (${formatCLP(quote.hourlyRate)}/hr)`,
    `*Horas:* ${quote.hours}`,
    `*Personas:* ${quote.people}`,
    `*Valor total:* ${formatCLP(quote.total)}`,
    !!request.message.trim() && `\n*Mensaje:* ${request.message.trim()}`,
  ]
  return lines.filter((line): line is string => line !== false).join('\n')
}
