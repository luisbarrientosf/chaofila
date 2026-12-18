/**
 * Composition root: único lugar donde se conectan las capas.
 * La presentación consume casos de uso y configuración desde aquí sin importar la infraestructura.
 */
import {
  AdminAuth,
  AskQuestion,
  CreateManualReservation,
  DeleteReservation,
  GetQuote,
  ListReservations,
  SubmitReservation,
  UpdateAmountPaid,
  UpdateReservationStatus,
} from '@/application'
import { ApiAuthGateway } from '@/infrastructure/api/ApiAuthGateway'
import { ApiReservationGateway } from '@/infrastructure/api/ApiReservationGateway'
import { ApiReservationRepository } from '@/infrastructure/api/ApiReservationRepository'
import { HttpClient } from '@/infrastructure/api/httpClient'
import { CompositeReservationGateway } from '@/infrastructure/composite/CompositeReservationGateway'
import { API_BASE_URL } from '@/infrastructure/config/api'
import { businessInfo, NIGHT_HOURS_LABEL, pricingPolicy } from '@/infrastructure/config/business'
import { VENUES } from '@/infrastructure/data/venues'
import { LocalSessionStore } from '@/infrastructure/session/LocalSessionStore'
import { WhatsAppGateway } from '@/infrastructure/whatsapp/WhatsAppGateway'

const whatsapp = new WhatsAppGateway(businessInfo.whatsappNumber)
const http = new HttpClient(API_BASE_URL)
const reservationRepository = new ApiReservationRepository(http)

// La reserva abre WhatsApp (canal principal) y además queda registrada en el backend para el panel.
const reservationGateway = new CompositeReservationGateway(
  whatsapp,
  new ApiReservationGateway(http),
)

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
  submitReservation: new SubmitReservation(pricingPolicy, reservationGateway),
  askQuestion: new AskQuestion(whatsapp, businessInfo.defaultQuestion),
  adminAuth: new AdminAuth(new ApiAuthGateway(http), new LocalSessionStore()),
  listReservations: new ListReservations(reservationRepository),
  updateReservationStatus: new UpdateReservationStatus(reservationRepository),
  updateAmountPaid: new UpdateAmountPaid(reservationRepository),
  deleteReservation: new DeleteReservation(reservationRepository),
  createManualReservation: new CreateManualReservation(pricingPolicy, reservationRepository),
} as const

export type Container = typeof container
