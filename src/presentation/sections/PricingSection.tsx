import { Check, Moon, Sun } from 'lucide-react'
import { formatCLP } from '@/shared/format'
import { mascots } from '../assets/brand'
import { SectionHeader } from '../components/SectionHeader'
import { TornEdge } from '../components/TornEdge'
import { useContainer } from '../providers/ContainerContext'

export function PricingSection() {
  const { pricingPolicy, nightHoursLabel } = useContainer()
  const plans = [
    {
      icon: Sun,
      name: 'Diurno',
      tape: 'pink',
      rate: pricingPolicy.hourlyRates.day,
      detail: 'Filas durante el día',
      highlighted: true,
    },
    {
      icon: Moon,
      name: 'Nocturno',
      tape: 'violet',
      rate: pricingPolicy.hourlyRates.night,
      detail: `Filas de ${nightHoursLabel}`,
      highlighted: false,
    },
  ] as const

  return (
    <section id="precios" className="section section--lime">
      <div className="container">
        <SectionHeader
          eyebrow="Tarifas"
          title="Pagas solo las horas que necesitas"
          subtitle={`Mínimo ${pricingPolicy.minHours} horas por reserva. Sin letra chica.`}
          tape="cream"
        />
        <div className="pricing">
          {plans.map(({ icon: Icon, name, tape, rate, detail, highlighted }) => (
            <article key={name} className="ticket-card">
              <header className="ticket-card__head">
                <h3 className={`tape tape--${tape}`}>
                  <Icon size={20} aria-hidden="true" /> {name}
                </h3>
                <p className="ticket-card__price">
                  {formatCLP(rate)}
                  <span>/hora</span>
                </p>
              </header>
              <ul className="ticket-card__list">
                <li>
                  <Check size={18} aria-hidden="true" /> {detail}
                </li>
                <li>
                  <Check size={18} aria-hidden="true" /> Desde{' '}
                  {formatCLP(rate * pricingPolicy.minHours)} ({pricingPolicy.minHours} h)
                </li>
                <li>
                  <Check size={18} aria-hidden="true" /> Actualizaciones por WhatsApp
                </li>
              </ul>
              <a
                href="#reservar"
                className={`btn btn--block ${highlighted ? 'btn--dark' : 'btn--light'}`}
              >
                Reservar
              </a>
            </article>
          ))}
        </div>
        <img
          className="pricing__mascot"
          src={mascots.ticketCelebrando}
          width="1204"
          height="1044"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      </div>
      <TornEdge color="cream" />
    </section>
  )
}
