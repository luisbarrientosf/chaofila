/** Logo simple (SVG) del sitio. SUPUESTO: reemplazar por el logo real. */
export function Logo() {
  return (
    <a href="#inicio" className="logo" aria-label="Yo te hago la fila, ir al inicio">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1c1c1c" />
        <circle cx="9" cy="11" r="3" fill="#f5b014" />
        <circle cx="16" cy="11" r="3" fill="#f5b014" opacity=".75" />
        <circle cx="23" cy="11" r="3" fill="#f5b014" opacity=".5" />
        <path
          d="M5 24c0-4 2-6 4-6s4 2 4 6M12 24c0-4 2-6 4-6s4 2 4 6M19 24c0-4 2-6 4-6s4 2 4 6"
          fill="none"
          stroke="#f5b014"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span>Yo te hago la fila</span>
    </a>
  )
}
