# Chao Fila! · Frontend

_Tú al show. Nosotros a la fila._

Sitio web de **Chao Fila!**, servicio de filas para conciertos, festivales y eventos en Santiago, Chile: reserva de personas que hacen la fila por ti. Construido con **Vite + React + TypeScript** y organizado con **Clean Architecture**. Se despliega en **Vercel**.

Incluye el **panel de administración** en `/panel` (login, reservas en tabla y calendario), que consume la API de [`../backend`](../backend).

## Requisitos

- Node.js 20.19 o superior
- npm

## Comandos

```bash
npm install          # instalar dependencias
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run build        # type-check + build de producción en dist/
npm run preview      # sirve el build localmente
npm run lint         # oxlint
npm run format       # prettier --write
npm test             # tests (vitest)
npm run check        # lint + formato + tests + build
```

## Variables de entorno

Copia `.env.example` a `.env.local` y ajusta:

| Variable               | Descripción                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `VITE_WHATSAPP_NUMBER` | Número que recibe las reservas, formato internacional sin `+` (ej. `56912345678`). |
| `VITE_API_URL`         | URL de la API con prefijo `/api` (por defecto `http://localhost:3000/api`).        |

En Vercel, agrégalas en **Settings → Environment Variables**.

## Arquitectura (Clean)

Las dependencias apuntan siempre hacia adentro: `presentation → application → domain`. La infraestructura implementa los puertos de la aplicación y todo se conecta en el composition root (`src/di`).

```
src/
├── domain/            # Reglas de negocio puras (sin React ni navegador)
│   ├── entities/      # Reservation, ReservationRecord, AdminSession, PricingPolicy, Quote
│   ├── errors/        # ValidationError, UnauthorizedError
│   └── services/      # calculateQuote, validateReservation
├── application/       # Casos de uso y puertos
│   ├── ports/         # ReservationGateway, ContactGateway, AuthGateway, ReservationRepository, SessionStore
│   └── use-cases/     # GetQuote, SubmitReservation, AskQuestion, AdminAuth, ListReservations
├── infrastructure/    # Adaptadores y configuración concreta
│   ├── config/        # Tarifas, datos del negocio
│   ├── data/          # Recintos
│   ├── api/           # Cliente HTTP y adaptadores de la API (reservas, login)
│   ├── composite/     # CompositeReservationGateway (WhatsApp + API)
│   ├── session/       # LocalSessionStore (sesión del panel en localStorage)
│   └── whatsapp/      # WhatsAppGateway (abre wa.me con el mensaje)
├── presentation/      # React: componentes, secciones, hooks, estilos
│   └── panel/         # /panel: login, tabla, calendario (se carga aparte)
├── shared/            # Utilidades transversales (formato CLP, etiquetas)
├── di/container.ts    # Composition root
└── main.tsx           # Punto de entrada
```

Al enviar el formulario, la reserva **abre WhatsApp** (como antes) y además **se guarda en el backend** para que aparezca en el panel. WhatsApp se abre primero porque el navegador bloquea ventanas que no se abren justo tras el clic; si el backend no responde, la reserva igual llega por WhatsApp y el error queda en la consola. Esto se conecta en `src/di/container.ts`.

## Panel (`/panel`)

- `/panel/login`: login con email y contraseña (usuarios creados con `npm run admin:create` en el backend).
- `/panel`: protegido; muestra resumen, **tabla** (búsqueda y orden) y **calendario** mensual por fecha del evento. Clic en una reserva abre su ficha con enlace a WhatsApp del cliente.
- La sesión (JWT) se guarda en `localStorage` y se verifica con `/api/auth/me` al entrar.

## Supuestos a confirmar

- Tarifa nocturna de **$12.000/hr** (la captura solo muestra la diurna, $10.000/hr) y horario nocturno de 22:00 a 08:00.
- Máximo 24 horas por reserva.
- Número de WhatsApp y email son placeholders (el Instagram `@chaofila.cl` viene del BrandKit).
- Textos de las secciones Inicio, Servicio, Precios, Cómo funciona y Contacto son una primera versión.
- Lista de recintos (`src/infrastructure/data/venues.ts`).

## Identidad visual

El diseño sigue el BrandKit de Chao Fila! (carpeta local `BrandKit/`, ignorada por git):

- Paleta: Azul eléctrico `#2548F5`, Lima ácido `#E4FF38`, Rosa neón `#FF65B3`, Crema `#FFF6E9`, Negro `#171717`, Violeta `#8B65EF`, Naranjo `#FF8A35` (variables CSS en `src/presentation/styles/global.css`).
- Tipografías: **Anton** (títulos) y **Montserrat** (textos), cargadas desde Google Fonts en `index.html`.
- Logos, mascotas (El Ticket y El Gato) y elementos gráficos copiados en `src/presentation/assets/brand/`; favicon en `public/favicon.svg` (isotipo).

## Despliegue en Vercel

1. En el proyecto de Vercel, cambia **Settings → Build and Deployment → Root Directory** a `frontend` (`vercel.json` ya define build, salida y el rewrite que hace funcionar `/panel`).
2. Define `VITE_WHATSAPP_NUMBER` y `VITE_API_URL` (URL pública del backend + `/api`).
3. Deploy.
