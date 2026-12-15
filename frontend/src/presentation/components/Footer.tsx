import { MapPin } from 'lucide-react'
import { useContainer } from '../providers/ContainerContext'
import { Logo } from './Logo'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { contact } = useContainer()
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Logo variant="limaCrema" />
          <p className="footer__slogan">
            Tú al show.
            <br />
            Nosotros a la fila.
          </p>
        </div>
        <div className="footer__info">
          <p className="footer__tagline">Más música. Menos fila.</p>
          <p>
            <a href={`https://instagram.com/${contact.instagram}`} target="_blank" rel="noreferrer">
              @{contact.instagram}
            </a>{' '}
            · <MapPin size={14} aria-hidden="true" /> {contact.city}
          </p>
          <p className="footer__copy">© {YEAR} Chao Fila!</p>
        </div>
      </div>
    </footer>
  )
}
