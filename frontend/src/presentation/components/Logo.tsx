import { logos } from '../assets/brand'

type LogoVariant = keyof typeof logos

interface LogoProps {
  /** Variante cromática según el fondo: `lima` (azul), `limaCrema` (negro), `negro` (claro). */
  variant?: LogoVariant
}

/** Logotipo oficial de Chao Fila! (BrandKit/01_Logotipos). */
export function Logo({ variant = 'lima' }: LogoProps) {
  return (
    <a href="/#inicio" className="logo" aria-label="Chao Fila!, ir al inicio">
      <img src={logos[variant]} alt="" width="90" height="63" className="logo__img" />
    </a>
  )
}
