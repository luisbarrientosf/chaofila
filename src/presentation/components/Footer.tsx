import { Logo } from './Logo'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <Logo />
        <p>© {YEAR} Yo te hago la fila · Santiago, Chile</p>
      </div>
    </footer>
  )
}
