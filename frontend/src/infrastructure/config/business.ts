import type { PricingPolicy } from '@/domain'

/**
 * Configuración del negocio.
 *
 * SUPUESTOS (confirmar con el negocio):
 * - Tarifa nocturna de $12.000/hr: en la captura solo aparece la diurna ($10.000/hr).
 * - Horario nocturno = de 22:00 a 08:00.
 * - Máximo de 24 horas por reserva.
 * - El número de WhatsApp viene de la variable de entorno VITE_WHATSAPP_NUMBER;
 *   el valor por defecto es un placeholder.
 */
export const pricingPolicy: PricingPolicy = {
  hourlyRates: {
    day: 10_000,
    night: 12_000,
  },
  minHours: 3,
  maxHours: 24,
  minPeople: 1,
  maxPeople: 20, // SUPUESTO: tope por reserva (el backend valida el mismo límite)
}

export const NIGHT_HOURS_LABEL = '22:00 a 08:00'

export const businessInfo = {
  name: 'Chao Fila!',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER ?? '56900000000',
  email: 'contacto@chaofila.cl', // SUPUESTO: placeholder (dominio chaofila.cl según el BrandKit)
  instagram: 'chaofila.cl', // Cuenta @chaofila.cl según las piezas del BrandKit
  city: 'Santiago, Chile',
  defaultQuestion: '¡Hola! Tengo una duda sobre el servicio de hacer la fila.',
} as const
