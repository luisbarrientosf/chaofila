import { SectionHeader } from '../components/SectionHeader'

const STEPS = [
  {
    title: 'Completa el formulario',
    text: 'Cuéntanos el evento, el recinto, la fecha y a qué hora quieres que lleguemos.',
  },
  {
    title: 'Confirma por WhatsApp',
    text: 'Se abre WhatsApp con tus datos. Envía el mensaje y te confirmamos disponibilidad y pago.',
  },
  {
    title: 'Hacemos tu fila',
    text: 'Llegamos a la hora acordada y te enviamos actualizaciones mientras esperamos.',
  },
  {
    title: 'Tomas tu lugar',
    text: 'Llegas cuando te avisamos, haces el cambio y entras a disfrutar el evento.',
  },
] as const

export function HowItWorksSection() {
  return (
    <section id="como-funciona" className="section">
      <div className="container">
        <SectionHeader eyebrow="Cómo funciona" title="Reservar es muy simple" />
        <ol className="steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="steps__item">
              <span className="steps__number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
