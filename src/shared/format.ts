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
