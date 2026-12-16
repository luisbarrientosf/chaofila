import { IsInt, Min } from 'class-validator';

/** Cuerpo de PATCH /api/reservations/:id/amount-paid. */
export class UpdateAmountPaidDto {
  @IsInt({ message: 'Monto inválido' })
  @Min(0, { message: 'El monto abonado no puede ser negativo' })
  amountPaid: number;
}
