import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import {
  ReservationsService,
  todayInBusinessTz,
} from './reservations.service.js';

function dto(
  overrides: Partial<CreateReservationDto> = {},
): CreateReservationDto {
  return Object.assign(new CreateReservationDto(), {
    firstName: 'Ana',
    lastName: 'Pérez',
    phone: '+56912345678',
    eventName: 'Concierto',
    eventDate: '2027-01-10',
    arrivalTime: '',
    ticketStatus: 'no-ticket',
    scheduleType: 'day',
    hours: 3,
    ...overrides,
  });
}

describe('ReservationsService', () => {
  const now = new Date('2027-01-05T12:00:00Z');
  const create = vi
    .fn()
    .mockImplementation((args: { data: Record<string, unknown> }) =>
      Promise.resolve({
        id: 'id-1',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        ...args.data,
      }),
    );
  const prisma = { reservation: { create } } as unknown as PrismaService;
  const service = new ReservationsService(prisma);

  beforeEach(() => {
    create.mockClear();
  });

  it('guarda la reserva con el total calculado por el servidor', async () => {
    const view = await service.create(
      dto({ scheduleType: 'night', hours: 5, people: 2 }),
      now,
    );
    expect(create).toHaveBeenCalledOnce();
    expect(create.mock.calls[0][0].data).toMatchObject({
      scheduleType: 'NIGHT',
      ticketStatus: 'NO_TICKET',
      hourlyRate: 12_000,
      people: 2,
      total: 120_000,
      arrivalTime: null,
    });
    expect(view).toMatchObject({ eventDate: '2027-01-10', status: 'pending' });
  });

  it('acepta reservas sin fecha', async () => {
    const view = await service.create(dto({ eventDate: '' }), now);
    expect(view.eventDate).toBeNull();
  });

  it('rechaza fechas pasadas', async () => {
    await expect(
      service.create(dto({ eventDate: '2027-01-04' }), now),
    ).rejects.toThrow(BadRequestException);
  });

  it('el panel puede ingresar pedidos con fecha pasada y estado inicial', async () => {
    const view = await service.createManual(
      Object.assign(dto({ eventDate: '2027-01-01' }), {
        status: 'deposit-paid' as const,
        amountPaid: 10_000,
      }),
      now,
    );
    expect(create.mock.calls[0][0].data).toMatchObject({
      status: 'DEPOSIT_PAID',
      amountPaid: 10_000,
    });
    expect(view.eventDate).toBe('2027-01-01');
  });

  it('rechaza un abono mayor al total', async () => {
    await expect(
      service.createManual(Object.assign(dto(), { amountPaid: 999_999 }), now),
    ).rejects.toThrow(BadRequestException);
  });

  it('rechaza fechas que no existen', async () => {
    await expect(
      service.create(dto({ eventDate: '2027-02-30' }), now),
    ).rejects.toThrow(BadRequestException);
  });

  it('calcula "hoy" en la hora de Chile', () => {
    // 02:00 UTC del 6 de enero = 23:00 del 5 de enero en Santiago (UTC-3 en verano)
    expect(todayInBusinessTz(new Date('2027-01-06T02:00:00Z'))).toBe(
      '2027-01-05',
    );
  });

  describe('remove', () => {
    const deleteMany = vi.fn();
    const findUnique = vi.fn();
    const removable = new ReservationsService({
      reservation: { deleteMany, findUnique },
    } as unknown as PrismaService);

    beforeEach(() => {
      deleteMany.mockReset();
      findUnique.mockReset();
    });

    it('elimina solo si está Pendiente o Cancelado', async () => {
      deleteMany.mockResolvedValue({ count: 1 });
      await removable.remove('id-1');
      expect(deleteMany).toHaveBeenCalledWith({
        where: { id: 'id-1', status: { in: ['PENDING', 'CANCELLED'] } },
      });
      expect(findUnique).not.toHaveBeenCalled();
    });

    it('rechaza pedidos abonados o pagados', async () => {
      deleteMany.mockResolvedValue({ count: 0 });
      findUnique.mockResolvedValue({ id: 'id-1' });
      await expect(removable.remove('id-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('responde 404 si no existe', async () => {
      deleteMany.mockResolvedValue({ count: 0 });
      findUnique.mockResolvedValue(null);
      await expect(removable.remove('id-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
