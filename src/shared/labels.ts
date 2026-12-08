import type { ScheduleType, TicketStatus } from '@/domain'

export const SCHEDULE_LABELS: Record<ScheduleType, string> = {
  day: 'Diurno',
  night: 'Nocturno',
}

export const TICKET_LABELS: Record<TicketStatus, string> = {
  'has-ticket': 'Sí, tengo entrada',
  'no-ticket': 'No, aún no tengo',
}
