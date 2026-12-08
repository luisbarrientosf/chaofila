# Chao Fila!

_Tú al show. Nosotros a la fila._

Sitio web de **Chao Fila!**, servicio de filas para conciertos, festivales y eventos en Santiago, Chile: reserva de personas que hacen la fila por ti. Construido con **Vite + React + TypeScript** y organizado con **Clean Architecture**. Se despliega en **Vercel**.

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

En Vercel, agrégala en **Settings → Environment Variables**.

## Arquitectura (Clean)

Las dependencias apuntan siempre hacia adentro: `presentation → application → domain`. La infraestructura implementa los puertos de la aplicación y todo se conecta en el composition root (`src/di`).

```
src/
├── domain/            # Reglas de negocio puras (sin React ni navegador)
│   ├── entities/      # Reservation, PricingPolicy, Quote, ScheduleType
│   ├── errors/        # ValidationError
│   └── services/      # calculateQuote, validateReservation
├── application/       # Casos de uso y puertos
│   ├── ports/         # ReservationGateway, ContactGateway (interfaces)
│   └── use-cases/     # GetQuote, SubmitReservation, AskQuestion
├── infrastructure/    # Adaptadores y configuración concreta
│   ├── config/        # Tarifas, datos del negocio
│   ├── data/          # Recintos
│   └── whatsapp/      # WhatsAppGateway (abre wa.me con el mensaje)
├── presentation/      # React: componentes, secciones, hooks, estilos
├── shared/            # Utilidades transversales (formato CLP, etiquetas)
├── di/container.ts    # Composition root
└── main.tsx           # Punto de entrada
```

Para cambiar el canal de reservas (por ejemplo, una API o un email), crea un nuevo adaptador que implemente `ReservationGateway` y cámbialo en `src/di/container.ts`. La UI no cambia.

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

1. Importa el repositorio en Vercel (detecta Vite automáticamente; `vercel.json` ya define build y salida).
2. Define `VITE_WHATSAPP_NUMBER`.
3. Deploy.
