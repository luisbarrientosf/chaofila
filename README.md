# Chao Fila!

_Tú al show. Nosotros a la fila._

Monorepo del sitio de **Chao Fila!**, servicio de filas para conciertos, festivales y eventos en Santiago, Chile.

| Carpeta                  | Qué es                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| [`frontend/`](frontend/) | Sitio público + panel `/panel` (Vite + React + TypeScript, Clean Architecture). Deploy en Vercel. |
| [`backend/`](backend/)   | API (NestJS + Prisma ORM + Supabase Postgres): guarda reservas y protege el panel con login.     |

Cada carpeta es un proyecto independiente con su propio `package.json` y README.

## Desarrollo local

```bash
# 1. Backend (http://localhost:3000/api)
cd backend
cp .env.example .env      # credenciales de Supabase y JWT_SECRET
npm install
npm run db:deploy         # crea las tablas
npm run admin:create -- tu@email.cl "una-contraseña-larga"
npm run start:dev

# 2. Frontend (http://localhost:5173), en otra terminal
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Luego abre http://localhost:5173/panel e ingresa con el usuario creado.
