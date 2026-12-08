import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Logo } from './Logo'

const LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#servicio', label: 'Servicio' },
  { href: '#precios', label: 'Precios' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#contacto', label: 'Contacto' },
] as const

export function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="navbar">
      <nav className="container navbar__inner" aria-label="Principal">
        <Logo />
        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div id="nav-menu" className={`navbar__menu${open ? ' navbar__menu--open' : ''}`}>
          <ul className="navbar__links">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#reservar" className="btn btn--primary btn--sm" onClick={close}>
            Reservar mi fila
          </a>
        </div>
      </nav>
    </header>
  )
}
