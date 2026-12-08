import { BellRing, MapPin, Ticket, Users } from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'

// SUPUESTO: contenido de ejemplo; la captura solo muestra esta sección en el menú.
const FEATURES = [
  {
    icon: Users,
    title: 'Hacemos la fila por ti',
    text: 'Una persona de nuestro equipo llega a la hora que elijas y mantiene tu lugar.',
  },
  {
    icon: BellRing,
    title: 'Te mantenemos informado',
    text: 'Recibes fotos y actualizaciones por WhatsApp sobre el avance de la fila.',
  },
  {
    icon: Ticket,
    title: 'Con o sin entrada',
    text: 'Fila para ingresar al recinto o para comprar en boletería el día de la venta.',
  },
  {
    icon: MapPin,
    title: 'Principales recintos',
    text: 'Estadio Nacional, Movistar Arena, Monumental, Caupolicán y más en Santiago.',
  },
] as const

export function ServiceSection() {
  return (
    <section id="servicio" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Servicio"
          title="Tu lugar en la fila, sin perder el día"
          subtitle="Ideal para conciertos con cancha general, preventas y eventos con alta demanda."
        />
        <div className="grid grid--4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="card">
              <span className="card__icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
