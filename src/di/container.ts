/**
 * Composition root: único lugar donde se conectan las capas.
 * La presentación consume casos de uso y configuración desde aquí sin importar la infraestructura.
 */
import { AskQuestion, GetQuote, SubmitReservation } from '@/application'
import { businessInfo, NIGHT_HOURS_LABEL, pricingPolicy } from '@/infrastructure/config/business'
import { VENUES } from '@/infrastructure/data/venues'
import { WhatsAppGateway } from '@/infrastructure/whatsapp/WhatsAppGateway'

const whatsapp = new WhatsAppGateway(businessInfo.whatsappNumber)

export const container = {
  pricingPolicy,
  nightHoursLabel: NIGHT_HOURS_LABEL,
  venues: VENUES,
  contact: {
    email: businessInfo.email,
    instagram: businessInfo.instagram,
    city: businessInfo.city,
  },
  getQuote: new GetQuote(pricingPolicy),
  submitReservation: new SubmitReservation(pricingPolicy, whatsapp),
  askQuestion: new AskQuestion(whatsapp, businessInfo.defaultQuestion),
} as const

export type Container = typeof container
