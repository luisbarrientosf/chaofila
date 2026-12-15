import type { ContactGateway } from '../ports/ContactGateway'

/** Caso de uso: abrir una conversación para resolver dudas. */
export class AskQuestion {
  private readonly gateway: ContactGateway
  private readonly defaultMessage: string

  constructor(gateway: ContactGateway, defaultMessage: string) {
    this.gateway = gateway
    this.defaultMessage = defaultMessage
  }

  execute(message: string = this.defaultMessage): void {
    this.gateway.openConversation(message)
  }
}
