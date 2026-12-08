import { Check, Moon, Sun } from 'lucide-react'
import { formatCLP } from '@/shared/format'
import { SectionHeader } from '../components/SectionHeader'
import { useContainer } from '../providers/ContainerContext'

export function PricingSection() {
  const { pricingPolicy, nightHoursLabel } = useContainer()
  const plans = [
    {
      icon: Sun,
      name: 'Diurno',
      rate: pricingPolicy.hourlyRates.day,
      detail: 'Filas durante el día',
      highlighted: true,
    },
    {
      icon: Moon,
      name: 'Nocturno',
      rate: pricingPolicy.hourlyRates.night,
      detail: `Filas de ${nightHoursLabel}`,
      highlighted: false,
    },
  ]

  return (
    <section id="precios" className="section section--alt">
      <div className="container">
        <SectionHeader
          eyebrow="Precios"
          title="Pagas solo por las horas que necesitas"
          subtitle={`Mínimo ${pricingPolicy.minHours} horas por reserva.`}
        />
        <div className="grid grid--2 pricing">
          {plans.map(({ icon: Icon, name, rate, detail, highlighted }) => (
            <article
              key={name}
              className={`card price-card${highlighted ? ' price-card--hl' : ''}`}
            >
              <header className="price-card__head">
                <Icon size={20} aria-hidden="true" />
                <h3>{name}</h3>
              </header>
              <p className="price-card__price">
                {formatCLP(rate)}
                <span>/hora</span>
              </p>
              <ul className="price-card__list">
                <li>
                  <Check size={16} aria-hidden="true" /> {detail}
                </li>
                <li>
                  <Check size={16} aria-hidden="true" /> Desde{' '}
                  {formatCLP(rate * pricingPolicy.minHours)} ({pricingPolicy.minHours} h)
                </li>
                <li>
                  <Check size={16} aria-hidden="true" /> Actualizaciones por WhatsApp
                </li>
              </ul>
              <a href="#reservar" className={`btn ${highlighted ? 'btn--primary' : 'btn--ghost'}`}>
                Reservar
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
