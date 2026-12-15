const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

/** Formatea un monto en pesos chilenos: 30000 → "$30.000". */
export function formatCLP(amount: number): string {
  return clp.format(amount)
}

/** Formatea una fecha ISO `YYYY-MM-DD` como `DD-MM-YYYY`. */
export function formatIsoDate(iso: string): string {
  const [y, m, d] = iso.split('-')
  return y && m && d ? `${d}-${m}-${y}` : iso
}

const dateTime = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Santiago',
})

/** Formatea un instante ISO 8601 como fecha y hora de Chile: "15-12-2026, 11:40". */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : dateTime.format(date)
}

/** Enlace de WhatsApp para un teléfono chileno (agrega 56 si viene sin código de país). */
export function whatsappLink(phone: string): string {
  let digits = phone.replace(/\D/g, '')
  if (digits.length === 9 && digits.startsWith('9')) digits = `56${digits}`
  return `https://wa.me/${digits}`
}
