import type { ContactGateway, ReservationGateway } from '@/application'
import type { Reservation } from '@/domain'
import { buildReservationMessage } from './buildReservationMessage'
import { buildWhatsAppUrl } from './whatsappUrl'

type Opener = (url: string) => void

const openInNewTab: Opener = (url) => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** Adaptador que envía reservas y consultas abriendo WhatsApp. */
export class WhatsAppGateway implements ReservationGateway, ContactGateway {
  private readonly phoneNumber: string
  private readonly open: Opener

  constructor(phoneNumber: string, open: Opener = openInNewTab) {
    this.phoneNumber = phoneNumber
    this.open = open
  }

  async send(reservation: Reservation): Promise<void> {
    this.open(buildWhatsAppUrl(this.phoneNumber, buildReservationMessage(reservation)))
  }

  openConversation(message: string): void {
    this.open(buildWhatsAppUrl(this.phoneNumber, message))
  }
}
