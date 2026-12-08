import { Clock, ShieldCheck, Sparkles } from 'lucide-react'

export function HeroSection() {
  return (
    <section id="inicio" className="hero">
      <div className="container hero__inner">
        <span className="eyebrow">Conciertos · Eventos · Lanzamientos</span>
        <h1>
          Tú disfrutas el show, <span className="text-accent">yo te hago la fila</span>
        </h1>
        <p className="hero__lead">
          Llegamos temprano por ti y guardamos tu lugar en la fila del evento. Cuando se acerca la
          hora, te avisamos y tomas tu puesto sin esperar horas bajo el sol o el frío.
        </p>
        <div className="hero__actions">
          <a href="#reservar" className="btn btn--primary">
            Reservar cupo
          </a>
          <a href="#como-funciona" className="btn btn--ghost">
            Cómo funciona
          </a>
        </div>
        <ul className="hero__badges">
          <li>
            <Clock size={16} aria-hidden="true" /> Desde 3 horas
          </li>
          <li>
            <ShieldCheck size={16} aria-hidden="true" /> Personas verificadas
          </li>
          <li>
            <Sparkles size={16} aria-hidden="true" /> Reserva por WhatsApp
          </li>
        </ul>
      </div>
    </section>
  )
}
