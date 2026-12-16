/** Opciones de hora y minutos para los selectores de hora de llegada. */
export const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
export const MINUTES = ['00', '15', '30', '45'] as const

/**
 * Al elegir una hora, los minutos quedan en `00` si aún no se eligieron;
 * al borrar la hora, también se borran los minutos.
 */
export function withDefaultMinute<T extends { arrivalHour: string; arrivalMinute: string }>(
  values: T,
): T {
  if (!values.arrivalHour) return { ...values, arrivalMinute: '' }
  if (!values.arrivalMinute) return { ...values, arrivalMinute: '00' }
  return values
}

/** `HH:mm` a partir de hora y minutos, o vacío si no hay hora. */
export function toArrivalTime(hour: string, minute: string): string {
  return hour ? `${hour}:${minute || '00'}` : ''
}
