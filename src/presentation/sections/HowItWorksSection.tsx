import { mascots } from '../assets/brand'
import { SectionHeader } from '../components/SectionHeader'
import { TornEdge } from '../components/TornEdge'

const STEPS = [
  {
    color: 'blue',
    title: 'Cuéntanos tu plan',
    text: 'Completa el formulario con el evento, el recinto, la fecha y a qué hora quieres que lleguemos.',
  },
  {
    color: 'pink',
    title: 'Confirma por WhatsApp',
    text: 'Se abre WhatsApp con tus datos. Envía el mensaje y te confirmamos disponibilidad y pago.',
  },
  {
    color: 'lime',
    title: 'Nosotros esperamos',
    text: 'Llegamos a la hora acordada y hacemos la fila por ti, con actualizaciones mientras esperamos.',
  },
  {
    color: 'orange',
    title: '¡Tú al show!',
    text: 'Te avisamos cuando es momento, hacemos el relevo según las reglas del evento y entras a disfrutar.',
  },
] as const

export function HowItWorksSection() {
  return (
    <section id="como-funciona" className="section section--cream">
      <div className="container">
        <SectionHeader
          eyebrow={`¡En ${STEPS.length} simples pasos!`}
          title="¿Cómo funciona?"
          tape="pink"
        />
        <div className="how">
          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className={`steps__item steps__item--${step.color}`}>
                <span className="steps__number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <div>
                  <h3>
                    <span className="visually-hidden">Paso {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <img
            className="how__mascot"
            src={mascots.gatoEsperando}
            width="480"
            height="401"
            alt="El Gato, mascota de Chao Fila!, esperando tranquilo sentado en una banca"
            loading="lazy"
          />
        </div>
      </div>
      <TornEdge color="blue" />
    </section>
  )
}
