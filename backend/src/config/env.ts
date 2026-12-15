/** Variables de entorno validadas al iniciar la app. */
export interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  PORT: number;
  CORS_ORIGINS: string[];
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const errors: string[] = [];
  const str = (key: string) =>
    typeof raw[key] === 'string' ? raw[key].trim() : '';

  const DATABASE_URL = str('DATABASE_URL');
  if (!DATABASE_URL) errors.push('DATABASE_URL es obligatoria');

  const JWT_SECRET = str('JWT_SECRET');
  if (JWT_SECRET.length < 32)
    errors.push('JWT_SECRET es obligatoria (mínimo 32 caracteres)');

  const PORT = Number(str('PORT') || 3000);
  if (!Number.isInteger(PORT) || PORT <= 0)
    errors.push('PORT debe ser un número');

  if (errors.length > 0) {
    throw new Error(`Configuración inválida:\n- ${errors.join('\n- ')}`);
  }

  return {
    DATABASE_URL,
    JWT_SECRET,
    JWT_EXPIRES_IN: str('JWT_EXPIRES_IN') || '8h',
    PORT,
    CORS_ORIGINS: (str('CORS_ORIGINS') || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
  };
}
