/** Puerto de salida: abre un canal de conversación con el negocio. */
export interface ContactGateway {
  openConversation(message: string): void
}
