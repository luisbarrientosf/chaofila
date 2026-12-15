import { IsOptional, Matches } from 'class-validator';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Filtros opcionales por fecha del evento (inclusive). */
export class ListReservationsQuery {
  @IsOptional()
  @Matches(ISO_DATE, { message: 'from debe ser YYYY-MM-DD' })
  from?: string;

  @IsOptional()
  @Matches(ISO_DATE, { message: 'to debe ser YYYY-MM-DD' })
  to?: string;
}
