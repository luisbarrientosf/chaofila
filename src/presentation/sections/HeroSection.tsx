import { Clock, MapPin, MessageCircle, ShieldCheck } from 'lucide-react'
import { graphics, mascots } from '../assets/brand'
import { TornEdge } from '../components/TornEdge'
import { useContainer } from '../providers/ContainerContext'

export function HeroSection() {
  const { contact } = useContainer()
  return (
    <section id="inicio" className="hero">
      <div className="checker hero__checker" aria-hidden="true" />
      <div className="dots hero__dots" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__kicker">
            <img src={graphics.estrella} alt="" width="28" height="28" />
            Conciertos · Festivales · Eventos
          </p>
          <h1 className="hero__title">
            <span className="tape tape--lime hero__title-tape">Tú al show.</span>{' '}
            <span className="hero__title-big">Nosotros a la fila.</span>
          </h1>
          <p className="hero__lead">
            Servicio de filas para conciertos y festivales. Llegamos temprano, guardamos tu lugar y
            te avisamos cuando es hora del relevo. Tú solo preocúpate de disfrutar el show.
          </p>
          <p className="hero__location">
            <MapPin size={18} aria-hidden="true" /> {contact.city}
          </p>
          <div className="hero__actions">
            <a href="#reservar" className="btn btn--primary btn--lg">
              Reservar mi fila
            </a>
            <a href="#como-funciona" className="btn btn--light btn--lg">
              ¿Cómo funciona?
            </a>
          </div>
          <ul className="hero__badges">
            <li>
              <Clock size={16} aria-hidden="true" /> Desde 3 horas
            </li>
            <li>
              <ShieldCheck size={16} aria-hidden="true" /> Equipo confiable
            </li>
            <li>
              <MessageCircle size={16} aria-hidden="true" /> Reserva por WhatsApp
            </li>
          </ul>
        </div>
        <div className="hero__art">
          <img className="hero__burst" src={graphics.estallidoRosa} alt="" aria-hidden="true" />
          <img
            className="hero__mascot"
            src={mascots.ticketPrincipal}
            width="1347"
            height="1168"
            alt="El Ticket, mascota de Chao Fila!, caminando con lentes de sol y haciendo el signo de paz"
          />
        </div>
      </div>
      <TornEdge color="cream" />
    </section>
  )
}
