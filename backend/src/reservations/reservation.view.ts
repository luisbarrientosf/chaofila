import type { Reservation } from '../generated/prisma/client.js';

/** Representación pública de una reserva (enums en minúscula, fechas ISO). */
export interface ReservationView {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  eventName: string;
  venue: string;
  eventDate: string | null;
  arrivalTime: string | null;
  ticketStatus: 'has-ticket' | 'no-ticket';
  ticketLocation: string;
  scheduleType: 'day' | 'night';
  hours: number;
  hourlyRate: number;
  total: number;
  message: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export function toReservationView(r: Reservation): ReservationView {
  return {
    id: r.id,
    firstName: r.firstName,
    lastName: r.lastName,
    phone: r.phone,
    eventName: r.eventName,
    venue: r.venue,
    eventDate: r.eventDate ? r.eventDate.toISOString().slice(0, 10) : null,
    arrivalTime: r.arrivalTime,
    ticketStatus: r.ticketStatus === 'HAS_TICKET' ? 'has-ticket' : 'no-ticket',
    ticketLocation: r.ticketLocation,
    scheduleType: r.scheduleType === 'NIGHT' ? 'night' : 'day',
    hours: r.hours,
    hourlyRate: r.hourlyRate,
    total: r.total,
    message: r.message,
    status: r.status.toLowerCase() as ReservationView['status'],
    createdAt: r.createdAt.toISOString(),
  };
}
