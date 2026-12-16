import { IsIn } from 'class-validator';
import {
  RESERVATION_STATUSES,
  type ReservationStatusView,
} from '../reservation.view.js';

/** Cuerpo de PATCH /api/reservations/:id/status. */
export class UpdateReservationStatusDto {
  @IsIn(RESERVATION_STATUSES, { message: 'Estado inválido' })
  status: ReservationStatusView;
}
