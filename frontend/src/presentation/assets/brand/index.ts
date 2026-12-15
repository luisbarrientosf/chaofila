/**
 * Recursos gráficos oficiales de Chao Fila! (copiados desde BrandKit/).
 * - Logos: variantes cromáticas con fondo transparente (viewBox recortado al contenido).
 * - Mascotas: "El Ticket" (SVG) y "El Gato" (PNG reducido a 480px).
 * - Elementos gráficos: estallido y estrella de la biblioteca de recursos.
 */
import estallidoRosa from './estallido-rosa.svg'
import estrella from './estrella.svg'
import gatoEsperando from './gato-esperando.png'
import gatoSaludando from './gato-saludando.png'
import logoLima from './logo-lima.svg'
import logoLimaCrema from './logo-lima-crema.svg'
import logoNegro from './logo-negro.svg'
import ticketCelebrando from './ticket-celebrando.svg'
import ticketConfirmando from './ticket-confirmando.svg'
import ticketPrincipal from './ticket-principal.svg'

export const logos = {
  /** Letras lima + órbita rosa: para fondo azul eléctrico. */
  lima: logoLima,
  /** Letras lima + órbita crema: para fondo negro. */
  limaCrema: logoLimaCrema,
  /** Letras negras + órbita rosa: para fondo crema o lima. */
  negro: logoNegro,
} as const

export const mascots = {
  ticketPrincipal,
  ticketConfirmando,
  ticketCelebrando,
  gatoSaludando,
  gatoEsperando,
} as const

export const graphics = {
  estallidoRosa,
  estrella,
} as const
