import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { ListReservationsQuery } from './dto/list-reservations.query.js';
import type { ReservationView } from './reservation.view.js';
import { ReservationsService } from './reservations.service.js';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  /** Público: lo llama el formulario del sitio. */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post()
  create(@Body() dto: CreateReservationDto): Promise<ReservationView> {
    return this.reservations.create(dto);
  }

  /** Protegido: lo usa el panel. */
  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Query() query: ListReservationsQuery): Promise<ReservationView[]> {
    return this.reservations.list(query);
  }
}
