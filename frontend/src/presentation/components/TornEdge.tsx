/** Borde de papel rasgado (elemento gráfico "Separadores" del BrandKit). */

type TornColor = 'cream' | 'lime' | 'blue' | 'pink' | 'ink'

/** Genera un contorno irregular, determinista, para el borde rasgado. */
function tornPath(offset: number): string {
  const points: string[] = []
  for (let x = 0; x <= 1200; x += 12) {
    const wave = Math.sin(x * 0.13) + Math.sin(x * 0.051 + 1.7) + Math.sin(x * 0.29 + 0.4)
    points.push(`L${x},${(16 + offset + wave * 3.4).toFixed(1)}`)
  }
  return `M0,40 ${points.join(' ')} L1200,40 Z`
}

const FRINGE = tornPath(-5)
const EDGE = tornPath(0)

export function TornEdge({ color }: { color: TornColor }) {
  return (
    <svg
      className={`torn torn--${color}`}
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="torn__fringe" d={FRINGE} />
      <path className="torn__edge" d={EDGE} />
    </svg>
  )
}
