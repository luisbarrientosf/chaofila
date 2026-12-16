import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Configuración del CLI de Prisma (migraciones, generate, studio).
 * Las migraciones usan DIRECT_URL (conexión directa o session pooler de Supabase);
 * si no está definida se usa DATABASE_URL.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // `||` (no `??`) para que una variable vacía en .env también use el respaldo.
    // `prisma generate` no necesita URL; `migrate` sí (falla si ambas faltan).
    url: process.env['DIRECT_URL'] || process.env['DATABASE_URL'] || undefined,
  },
});
