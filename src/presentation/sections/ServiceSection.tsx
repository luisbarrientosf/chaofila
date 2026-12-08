import { BellRing, MapPin, Ticket, Users } from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'
import { TornEdge } from '../components/TornEdge'

// SUPUESTO: contenido de ejemplo; la captura solo muestra esta sección en el menú.
const FEATURES = [
  {
    icon: Users,
    color: 'lime',
    title: 'Hacemos tu fila',
    text: 'Alguien de nuestro equipo llega a la hora que elijas y cuida tu lugar como si fuera suyo.',
  },
  {
    icon: BellRing,
    color: 'pink',
    title: 'Comunicación constante',
    text: 'Te mandamos fotos y novedades por WhatsApp mientras avanza la fila.',
  },
  {
    icon: Ticket,
    color: 'blue',
    title: 'Con o sin entrada',
    text: 'Fila para ingresar al recinto o para comprar en boletería el día de la venta.',
  },
  {
    icon: MapPin,
    color: 'violet',
    title: 'Principales recintos',
    text: 'Estadio Nacional, Movistar Arena, Monumental, Caupolicán y más en Santiago.',
  },
] as const

export function ServiceSection() {
  return (
    <section id="servicio" className="section section--cream">
      <div className="container">
        <SectionHeader
          eyebrow="Nuestros servicios"
          title="Nos encargamos de la espera"
          subtitle="Ideal para conciertos con cancha general, preventas y eventos con alta demanda. Tú solo preocúpate de disfrutar el show."
        />
        <div className="grid grid--4">
          {FEATURES.map(({ icon: Icon, color, title, text }) => (
            <article key={title} className="card">
              <span className={`card__icon card__icon--${color}`}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
      <TornEdge color="lime" />
    </section>
  )
}
