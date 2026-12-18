import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { CreateManualReservationDto } from './dto/create-manual-reservation.dto.js';
import { UpdateAmountPaidDto } from './dto/update-amount-paid.dto.js';
import { UpdateReservationStatusDto } from './dto/update-status.dto.js';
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

  /** Protegido: pedido ingresado desde el panel (no pasa por WhatsApp). */
  @UseGuards(JwtAuthGuard)
  @Post('manual')
  createManual(
    @Body() dto: CreateManualReservationDto,
  ): Promise<ReservationView> {
    return this.reservations.createManual(dto);
  }

  /** Protegido: lo usa el panel. */
  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Query() query: ListReservationsQuery): Promise<ReservationView[]> {
    return this.reservations.list(query);
  }

  /** Protegido: registra el monto abonado de un pedido. */
  @UseGuards(JwtAuthGuard)
  @Patch(':id/amount-paid')
  updateAmountPaid(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAmountPaidDto,
  ): Promise<ReservationView> {
    return this.reservations.updateAmountPaid(id, dto.amountPaid);
  }

  /** Protegido: cambio de estado desde el panel. */
  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateReservationStatusDto,
  ): Promise<ReservationView> {
    return this.reservations.updateStatus(id, dto.status);
  }

  /** Protegido: elimina un pedido que no está Abonado ni Pagado. */
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.reservations.remove(id);
  }
}
