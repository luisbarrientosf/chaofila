/**
 * Tests e2e contra una base de datos real (usa DATABASE_URL de .env).
 * Usa una base local o de pruebas: crea y borra sus propios registros.
 */
import 'dotenv/config';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { hashPassword } from '../src/auth/password.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const ADMIN = {
  email: 'e2e-admin@chaofila.test',
  password: 'e2e-password-123',
};
const EVENT_NAME = 'E2E Test Fest';

const validReservation = {
  firstName: 'Ana',
  lastName: 'Pérez',
  phone: '+56 9 1234 5678',
  eventName: EVENT_NAME,
  venue: 'Movistar Arena',
  eventDate: '2099-03-20',
  arrivalTime: '07:30',
  ticketStatus: 'has-ticket',
  ticketLocation: '',
  scheduleType: 'night',
  hours: 5,
  people: 2,
  message: '',
};

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.adminUser.upsert({
      where: { email: ADMIN.email },
      create: {
        email: ADMIN.email,
        passwordHash: await hashPassword(ADMIN.password),
      },
      update: { passwordHash: await hashPassword(ADMIN.password) },
    });
  });

  afterAll(async () => {
    await prisma.reservation.deleteMany({ where: { eventName: EVENT_NAME } });
    await prisma.adminUser.deleteMany({ where: { email: ADMIN.email } });
    await app.close();
  });

  it('GET /api/health', () =>
    request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok', database: 'up' }));

  it('POST /api/reservations guarda la reserva y calcula el total en el servidor', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/reservations')
      .send(validReservation)
      .expect(201);
    expect(res.body).toMatchObject({
      eventDate: '2099-03-20',
      scheduleType: 'night',
      hourlyRate: 12_000,
      people: 2,
      total: 120_000,
      status: 'pending',
    });
  });

  it('POST /api/reservations rechaza datos inválidos', () =>
    request(app.getHttpServer())
      .post('/api/reservations')
      .send({ ...validReservation, hours: 1, phone: 'abc' })
      .expect(400));

  it('POST /api/reservations/manual exige sesión', () =>
    request(app.getHttpServer())
      .post('/api/reservations/manual')
      .send(validReservation)
      .expect(401));

  it('GET /api/reservations exige sesión', () =>
    request(app.getHttpServer()).get('/api/reservations').expect(401));

  it('login + GET /api/reservations lista las reservas', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: ADMIN.email, password: 'incorrecta' })
      .expect(401);

    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send(ADMIN)
      .expect(200);
    const token = login.body.accessToken as string;

    const list = await request(app.getHttpServer())
      .get('/api/reservations?from=2099-03-01&to=2099-03-31')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(list.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ eventName: EVENT_NAME }),
      ]),
    );

    const { id } = (list.body as { id: string; eventName: string }[]).find(
      (r) => r.eventName === EVENT_NAME,
    )!;
    const updated = await request(app.getHttpServer())
      .patch(`/api/reservations/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'deposit-paid' })
      .expect(200);
    expect(updated.body).toMatchObject({ id, status: 'deposit-paid' });

    await request(app.getHttpServer())
      .patch(`/api/reservations/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'confirmed' })
      .expect(400);

    const manual = await request(app.getHttpServer())
      .post('/api/reservations/manual')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validReservation, eventDate: '2000-01-01', status: 'paid' })
      .expect(201);
    expect(manual.body).toMatchObject({ status: 'paid', total: 120_000 });

    await request(app.getHttpServer())
      .post('/api/reservations/manual')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validReservation, status: 'cancelled' })
      .expect(400);

    const paid = await request(app.getHttpServer())
      .patch(`/api/reservations/${id}/amount-paid`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amountPaid: 50_000 })
      .expect(200);
    expect(paid.body).toMatchObject({ id, amountPaid: 50_000 });

    await request(app.getHttpServer())
      .patch(`/api/reservations/${id}/amount-paid`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amountPaid: 999_999 })
      .expect(400);

    // Abonado: no se puede eliminar.
    await request(app.getHttpServer())
      .delete(`/api/reservations/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);

    await request(app.getHttpServer())
      .patch(`/api/reservations/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'cancelled' })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/api/reservations/${id}`)
      .expect(401);
    await request(app.getHttpServer())
      .delete(`/api/reservations/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
    await request(app.getHttpServer())
      .delete(`/api/reservations/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });
});
