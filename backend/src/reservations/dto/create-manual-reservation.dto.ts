import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import {
  RESERVATION_STATUSES,
  type ReservationStatusView,
} from '../reservation.view.js';
import { CreateReservationDto } from './create-reservation.dto.js';

/**
 * Cuerpo de POST /api/reservations/manual: pedido ingresado desde el panel.
 * Mismos campos que el formulario público más el estado inicial.
 */
export class CreateManualReservationDto extends CreateReservationDto {
  @IsOptional()
  @IsIn(RESERVATION_STATUSES, { message: 'Estado inválido' })
  status?: ReservationStatusView;

  /** Monto ya abonado (CLP); no puede superar el total. */
  @IsOptional()
  @IsInt()
  @Min(0, { message: 'El monto abonado no puede ser negativo' })
  amountPaid?: number;
}
