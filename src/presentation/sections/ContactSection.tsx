import { AtSign, Mail, MapPin, MessageCircle } from 'lucide-react'
import { mascots } from '../assets/brand'
import { SectionHeader } from '../components/SectionHeader'
import { TornEdge } from '../components/TornEdge'
import { useContainer } from '../providers/ContainerContext'

export function ContactSection() {
  const { askQuestion, contact } = useContainer()
  return (
    <section id="contacto" className="section section--pink">
      <div className="container">
        <div className="contact__head">
          <img
            className="contact__mascot"
            src={mascots.gatoSaludando}
            width="480"
            height="511"
            alt="El Gato, mascota de Chao Fila!, saludando con lentes de sol"
            loading="lazy"
          />
          <SectionHeader
            eyebrow="Contacto"
            title="¿Tienes dudas?"
            subtitle="Escríbenos y te respondemos al toque."
            tape="cream"
          />
        </div>
        <div className="grid grid--4">
          <button type="button" className="card contact-card" onClick={() => askQuestion.execute()}>
            <span className="card__icon card__icon--lime">
              <MessageCircle size={24} aria-hidden="true" />
            </span>
            <h3>WhatsApp</h3>
            <p>Respuesta rápida</p>
          </button>
          <a
            className="card contact-card"
            href={`https://instagram.com/${contact.instagram}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="card__icon card__icon--violet">
              <AtSign size={24} aria-hidden="true" />
            </span>
            <h3>Instagram</h3>
            <p>@{contact.instagram}</p>
          </a>
          <a className="card contact-card" href={`mailto:${contact.email}`}>
            <span className="card__icon card__icon--blue">
              <Mail size={24} aria-hidden="true" />
            </span>
            <h3>Email</h3>
            <p>{contact.email}</p>
          </a>
          <div className="card contact-card">
            <span className="card__icon card__icon--pink">
              <MapPin size={24} aria-hidden="true" />
            </span>
            <h3>Cobertura</h3>
            <p>{contact.city}</p>
          </div>
        </div>
      </div>
      <TornEdge color="ink" />
    </section>
  )
}
