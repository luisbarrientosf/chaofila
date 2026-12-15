# Chao Fila! · Backend

API en **NestJS** para el sitio de Chao Fila!. Guarda las reservas del formulario en **Supabase Postgres** usando **Prisma ORM** y entrega los datos al panel (`/panel`) protegido con login (JWT).

## Requisitos

- Node.js 20.19 o superior
- Un proyecto de Supabase (o cualquier Postgres para desarrollo)

## Puesta en marcha

```bash
cp .env.example .env        # completa DATABASE_URL, DIRECT_URL y JWT_SECRET
npm install                 # instala y genera el cliente de Prisma
npm run db:deploy           # aplica las migraciones en la base de datos
npm run admin:create -- tu@email.cl "una-contraseña-larga" "Tu nombre"
npm run start:dev           # API en http://localhost:3000/api
```

### Conexión con Supabase

En Supabase: **Project Settings → Database → Connection string**.

| Variable       | Qué usar                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------ |
| `DATABASE_URL` | Conexión que usa la API. En Vercel/serverless, el **Transaction pooler** (puerto `6543`).  |
| `DIRECT_URL`   | Conexión para migraciones: **Session pooler** (puerto `5432`) o la conexión directa.       |
| `JWT_SECRET`   | Secreto aleatorio de 32+ caracteres para firmar las sesiones del panel.                     |
| `JWT_EXPIRES_IN` | Duración de la sesión (por defecto `8h`).                                                |
| `CORS_ORIGINS` | URL(s) del frontend separadas por coma, p. ej. `https://chaofila.cl,http://localhost:5173`. |

La migración inicial activa **Row Level Security** en las tablas: así la API REST pública de Supabase (anon key) no puede leer las reservas. La API de NestJS se conecta como `postgres` y no se ve afectada.

## Comandos

```bash
npm run start:dev      # desarrollo con recarga
npm run build          # prisma generate + nest build
npm run start:prod     # sirve dist/
npm test               # tests unitarios (vitest)
npm run test:e2e       # tests e2e contra DATABASE_URL (usa una base local o de pruebas)
npm run lint           # oxlint
npm run db:migrate     # crea una migración nueva tras cambiar prisma/schema.prisma (desarrollo)
npm run db:deploy      # aplica migraciones pendientes (producción)
npm run db:studio      # Prisma Studio
npm run admin:create -- <email> <contraseña> [nombre]   # crea o actualiza un usuario del panel
```

## Endpoints

Todos bajo el prefijo `/api`.

| Método | Ruta                | Acceso    | Descripción                                                                 |
| ------ | ------------------- | --------- | --------------------------------------------------------------------------- |
| GET    | `/health`           | público   | Estado de la API y la base de datos.                                        |
| POST   | `/reservations`     | público   | Crea una reserva (lo llama el formulario). El total se calcula en el servidor. Límite 10/min por IP. |
| GET    | `/reservations`     | JWT       | Lista reservas. Filtros opcionales `from` y `to` (`YYYY-MM-DD`, fecha del evento). |
| POST   | `/auth/login`       | público   | `{ email, password }` → `{ accessToken, user }`. Límite 5/min por IP.        |
| GET    | `/auth/me`          | JWT       | Usuario de la sesión.                                                       |

Las rutas con JWT esperan `Authorization: Bearer <accessToken>`.

## Estructura

```
backend/
├── prisma/
│   ├── schema.prisma        # Modelos Reservation y AdminUser
│   └── migrations/          # Migraciones SQL (incluye RLS para Supabase)
├── prisma.config.ts         # Configuración del CLI de Prisma (usa DIRECT_URL)
├── scripts/create-admin.ts  # Alta de usuarios del panel
└── src/
    ├── auth/                # Login, JWT, guard y hash de contraseñas (scrypt)
    ├── reservations/        # Controlador, servicio y DTOs de reservas
    ├── pricing/             # Tarifas (deben coincidir con el frontend)
    ├── prisma/              # PrismaService (driver adapter pg)
    ├── health/              # /api/health
    ├── config/env.ts        # Validación de variables de entorno
    ├── app.setup.ts         # Prefijo /api, CORS y ValidationPipe
    └── main.ts
```

## Despliegue

Vercel soporta NestJS sin configuración: crea un **segundo proyecto** en Vercel desde el mismo repositorio con **Root Directory = `backend`**, define las variables de entorno de arriba y ejecuta `npm run db:deploy` contra Supabase antes del primer deploy (o desde tu equipo con `DIRECT_URL`). También funciona en Render, Railway o Fly.io con `npm run build` y `npm run start:prod`.
