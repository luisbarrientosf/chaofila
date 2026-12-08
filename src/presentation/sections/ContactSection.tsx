import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'
import { useContainer } from '../providers/ContainerContext'

export function ContactSection() {
  const { askQuestion, contact } = useContainer()
  return (
    <section id="contacto" className="section section--alt">
      <div className="container">
        <SectionHeader
          eyebrow="Contacto"
          title="¿Tienes preguntas?"
          subtitle="Escríbenos y te respondemos a la brevedad."
        />
        <div className="grid grid--3">
          <button type="button" className="card contact-card" onClick={() => askQuestion.execute()}>
            <span className="card__icon">
              <MessageCircle size={22} aria-hidden="true" />
            </span>
            <h3>WhatsApp</h3>
            <p>Respuesta rápida</p>
          </button>
          <a className="card contact-card" href={`mailto:${contact.email}`}>
            <span className="card__icon">
              <Mail size={22} aria-hidden="true" />
            </span>
            <h3>Email</h3>
            <p>{contact.email}</p>
          </a>
          <div className="card contact-card">
            <span className="card__icon">
              <MapPin size={22} aria-hidden="true" />
            </span>
            <h3>Cobertura</h3>
            <p>{contact.city}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
