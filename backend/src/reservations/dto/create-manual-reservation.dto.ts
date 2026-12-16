import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import {
  RESERVATION_STATUSES,
  type ReservationStatusView,
} from '../reservation.view.js';
import { CreateReservationDto } from './create-reservation.dto.js';

/** Un pedido nuevo no puede crearse como Cancelado. */
export const INITIAL_STATUSES = RESERVATION_STATUSES.filter(
  (status) => status !== 'cancelled',
);

/**
 * Cuerpo de POST /api/reservations/manual: pedido ingresado desde el panel.
 * Mismos campos que el formulario público más el estado inicial.
 */
export class CreateManualReservationDto extends CreateReservationDto {
  @IsOptional()
  @IsIn(INITIAL_STATUSES, {
    message: 'Un pedido nuevo no puede crearse como Cancelado',
  })
  status?: Exclude<ReservationStatusView, 'cancelled'>;

  /** Monto ya abonado (CLP); no puede superar el total. */
  @IsOptional()
  @IsInt()
  @Min(0, { message: 'El monto abonado no puede ser negativo' })
  amountPaid?: number;
}
