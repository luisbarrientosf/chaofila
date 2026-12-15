import type { ReservationGateway } from '@/application'
import type { Reservation } from '@/domain'

type ErrorReporter = (error: unknown) => void

/**
 * Envía la reserva por un canal principal y luego la registra en uno secundario.
 *
 * Se usa para abrir WhatsApp primero (debe ocurrir de inmediato tras el clic o el navegador
 * bloquea la ventana) y después guardarla en el backend para el panel. Si el registro falla,
 * la reserva ya llegó por WhatsApp, así que solo se reporta el error.
 */
export class CompositeReservationGateway implements ReservationGateway {
  private readonly primary: ReservationGateway
  private readonly secondary: ReservationGateway
  private readonly report: ErrorReporter

  constructor(
    primary: ReservationGateway,
    secondary: ReservationGateway,
    report: ErrorReporter = (error) => console.error('No se pudo registrar la reserva', error),
  ) {
    this.primary = primary
    this.secondary = secondary
    this.report = report
  }

  async send(reservation: Reservation): Promise<void> {
    const primaryDone = this.primary.send(reservation)
    try {
      await this.secondary.send(reservation)
    } catch (error) {
      this.report(error)
    }
    await primaryDone
  }
}
