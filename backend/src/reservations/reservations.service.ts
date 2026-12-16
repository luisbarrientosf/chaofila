import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { calculateQuote } from '../pricing/pricing.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateReservationDto } from './dto/create-reservation.dto.js';
import type { ListReservationsQuery } from './dto/list-reservations.query.js';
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

  async create(
    dto: CreateReservationDto,
    now: Date = new Date(),
  ): Promise<ReservationView> {
    if (dto.eventDate) {
      const date = toDbDate(dto.eventDate);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dto.eventDate
      ) {
        throw new BadRequestException(['Fecha inválida']);
      }
      if (dto.eventDate < todayInBusinessTz(now)) {
        throw new BadRequestException(['La fecha no puede ser pasada']);
      }
    }

    const quote = calculateQuote(dto.scheduleType, dto.hours, dto.people);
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

  async updateStatus(
    id: string,
    status: ReservationStatusView,
  ): Promise<ReservationView> {
    try {
      const updated = await this.prisma.reservation.update({
        where: { id },
        data: { status: STATUS_FROM_VIEW[status] },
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
}
