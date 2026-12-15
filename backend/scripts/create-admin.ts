/**
 * Crea (o actualiza la contraseña de) un usuario del panel.
 *
 *   npm run admin:create -- <email> <contraseña> [nombre]
 *
 * Usa DATABASE_URL del archivo .env.
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hashPassword } from '../src/auth/password.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

const [emailArg, password, name = ''] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();

if (!email || !password) {
  console.error('Uso: npm run admin:create -- <email> <contraseña> [nombre]');
  process.exit(1);
}
if (password.length < 10) {
  console.error('La contraseña debe tener al menos 10 caracteres.');
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  const passwordHash = await hashPassword(password);
  const admin = await prisma.adminUser.upsert({
    where: { email },
    create: { email, passwordHash, name },
    update: { passwordHash, ...(name ? { name } : {}) },
  });
  console.log(`Usuario del panel listo: ${admin.email}`);
} finally {
  await prisma.$disconnect();
}
