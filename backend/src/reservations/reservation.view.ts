import type {
  Reservation,
  ReservationStatus,
} from '../generated/prisma/client.js';

/** Estados tal como los expone la API. */
export const RESERVATION_STATUSES = [
  'pending',
  'deposit-paid',
  'paid',
  'cancelled',
] as const;
export type ReservationStatusView = (typeof RESERVATION_STATUSES)[number];

const STATUS_TO_VIEW: Record<ReservationStatus, ReservationStatusView> = {
  PENDING: 'pending',
  DEPOSIT_PAID: 'deposit-paid',
  PAID: 'paid',
  CANCELLED: 'cancelled',
};

export const STATUS_FROM_VIEW = Object.fromEntries(
  Object.entries(STATUS_TO_VIEW).map(([db, view]) => [view, db]),
) as Record<ReservationStatusView, ReservationStatus>;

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
  people: number;
  hourlyRate: number;
  total: number;
  /** Monto ya abonado (CLP). */
  amountPaid: number;
  message: string;
  status: ReservationStatusView;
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
    people: r.people,
    hourlyRate: r.hourlyRate,
    total: r.total,
    amountPaid: r.amountPaid,
    message: r.message,
    status: STATUS_TO_VIEW[r.status],
    createdAt: r.createdAt.toISOString(),
  };
}
