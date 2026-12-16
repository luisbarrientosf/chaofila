import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { PRICING_POLICY } from '../../pricing/pricing.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const TICKET_STATUSES = ['has-ticket', 'no-ticket'] as const;
export const SCHEDULE_TYPES = ['day', 'night'] as const;

/**
 * Cuerpo de POST /api/reservations. Mismo contrato que `ReservationRequest`
 * del frontend; los campos opcionales llegan como string vacío.
 */
export class CreateReservationDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu nombre' })
  @MaxLength(80)
  firstName: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu apellido' })
  @MaxLength(80)
  lastName: string;

  @Transform(trim)
  @IsString()
  @Matches(/^\+?[\d\s-]{8,16}$/, { message: 'Teléfono inválido' })
  phone: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Indica el evento o concierto' })
  @MaxLength(160)
  eventName: string;

  @Transform(trim)
  @IsString()
  @MaxLength(160)
  venue = '';

  /** `YYYY-MM-DD` o vacío. */
  @IsString()
  @ValidateIf((dto: CreateReservationDto) => dto.eventDate !== '')
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha inválida' })
  eventDate = '';

  /** `HH:mm` o vacío. */
  @IsString()
  @ValidateIf((dto: CreateReservationDto) => dto.arrivalTime !== '')
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Hora inválida' })
  arrivalTime = '';

  @IsIn(TICKET_STATUSES)
  ticketStatus: (typeof TICKET_STATUSES)[number];

  @Transform(trim)
  @IsString()
  @MaxLength(160)
  ticketLocation = '';

  @IsIn(SCHEDULE_TYPES)
  scheduleType: (typeof SCHEDULE_TYPES)[number];

  @IsInt()
  @Min(PRICING_POLICY.minHours, {
    message: `Mínimo ${PRICING_POLICY.minHours} horas`,
  })
  @Max(PRICING_POLICY.maxHours, {
    message: `Máximo ${PRICING_POLICY.maxHours} horas`,
  })
  hours: number;

  @IsInt()
  @Min(PRICING_POLICY.minPeople, { message: 'Indica al menos 1 persona' })
  @Max(PRICING_POLICY.maxPeople, {
    message: `Máximo ${PRICING_POLICY.maxPeople} personas`,
  })
  people = 1;

  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  message = '';
}
