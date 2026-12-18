import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { calculateQuote } from '../pricing/pricing.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateReservationDto } from './dto/create-reservation.dto.js';
import type { CreateManualReservationDto } from './dto/create-manual-reservation.dto.js';
import type { ListReservationsQuery } from './dto/list-reservations.query.js';
import {
  clearsPayment,
  DELETABLE_STATUSES,
  statusAfterPayment,
} from './payment-rules.js';
import {
  STATUS_FROM_VIEW,
  toReservationView,
  type ReservationStatusView,
  type ReservationView,
} from './reservation.view.js';

const BUSINESS_TIME_ZONE = 'America/Santiago';
const MAX_RESULTS = 2000;

/** Fecha de hoy (`YYYY-MM-DD`) en la zona horaria del negocio. */
export function todayInBusinessTz(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: BUSINESS_TIME_ZONE });
}

const toDbDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Pedido enviado desde el formulario público. */
  create(
    dto: CreateReservationDto,
    now: Date = new Date(),
  ): Promise<ReservationView> {
    return this.save(dto, { allowPastDate: false, now });
  }

  /** Pedido ingresado a mano desde el panel: admite fechas pasadas y estado inicial. */
  createManual(
    dto: CreateManualReservationDto,
    now: Date = new Date(),
  ): Promise<ReservationView> {
    return this.save(dto, {
      allowPastDate: true,
      now,
      status: dto.status ?? 'pending',
      amountPaid: dto.amountPaid ?? 0,
    });
  }

  private async save(
    dto: CreateReservationDto,
    options: {
      allowPastDate: boolean;
      now: Date;
      status?: ReservationStatusView;
      amountPaid?: number;
    },
  ): Promise<ReservationView> {
    if (dto.eventDate) {
      const date = toDbDate(dto.eventDate);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dto.eventDate
      ) {
        throw new BadRequestException(['Fecha inválida']);
      }
      if (
        !options.allowPastDate &&
        dto.eventDate < todayInBusinessTz(options.now)
      ) {
        throw new BadRequestException(['La fecha no puede ser pasada']);
      }
    }

    const quote = calculateQuote(dto.scheduleType, dto.hours, dto.people);
    const amountPaid = options.amountPaid ?? 0;
    if (amountPaid > quote.total) {
      throw new BadRequestException([
        'El monto abonado no puede superar el total',
      ]);
    }
    const created = await this.prisma.reservation.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        eventName: dto.eventName,
        venue: dto.venue,
        eventDate: dto.eventDate ? toDbDate(dto.eventDate) : null,
        arrivalTime: dto.arrivalTime || null,
        ticketStatus:
          dto.ticketStatus === 'has-ticket' ? 'HAS_TICKET' : 'NO_TICKET',
        ticketLocation: dto.ticketLocation,
        scheduleType: dto.scheduleType === 'night' ? 'NIGHT' : 'DAY',
        hours: quote.hours,
        people: quote.people,
        hourlyRate: quote.hourlyRate,
        total: quote.total,
        message: dto.message,
        amountPaid,
        status: statusAfterPayment(
          STATUS_FROM_VIEW[options.status ?? 'pending'],
          amountPaid,
        ),
      },
    });
    return toReservationView(created);
  }

  async list(query: ListReservationsQuery): Promise<ReservationView[]> {
    const hasRange = Boolean(query.from || query.to);
    const rows = await this.prisma.reservation.findMany({
      where: hasRange
        ? {
            eventDate: {
              ...(query.from ? { gte: toDbDate(query.from) } : {}),
              ...(query.to ? { lte: toDbDate(query.to) } : {}),
            },
          }
        : undefined,
      orderBy: hasRange
        ? [{ eventDate: 'asc' }, { arrivalTime: 'asc' }]
        : { createdAt: 'desc' },
      take: MAX_RESULTS,
    });
    return rows.map(toReservationView);
  }

  async updateAmountPaid(
    id: string,
    amountPaid: number,
  ): Promise<ReservationView> {
    const current = await this.prisma.reservation.findUnique({
      where: { id },
      select: { total: true, status: true },
    });
    if (!current) throw new NotFoundException('Reserva no encontrada');
    if (amountPaid > current.total) {
      throw new BadRequestException([
        'El monto abonado no puede superar el total',
      ]);
    }
    const updated = await this.prisma.reservation.update({
      where: { id },
      data: {
        amountPaid,
        status: statusAfterPayment(current.status, amountPaid),
      },
    });
    return toReservationView(updated);
  }

  async updateStatus(
    id: string,
    status: ReservationStatusView,
  ): Promise<ReservationView> {
    try {
      const updated = await this.prisma.reservation.update({
        where: { id },
        data: {
          status: STATUS_FROM_VIEW[status],
          ...(clearsPayment(STATUS_FROM_VIEW[status]) ? { amountPaid: 0 } : {}),
        },
      });
      return toReservationView(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Reserva no encontrada');
      }
      throw error;
    }
  }

  /** Elimina un pedido; los Abonados y Pagados no se pueden eliminar. */
  async remove(id: string): Promise<void> {
    // El filtro por estado evita borrar un pedido que se abonó mientras tanto.
    const { count } = await this.prisma.reservation.deleteMany({
      where: { id, status: { in: DELETABLE_STATUSES } },
    });
    if (count > 0) return;
    const exists = await this.prisma.reservation.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Reserva no encontrada');
    throw new ConflictException(
      'No se puede eliminar un pedido abonado o pagado',
    );
  }
}
