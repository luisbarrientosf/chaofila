interface SectionHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  /** Color de la cinta (rótulo) detrás del título. */
  tape?: 'lime' | 'pink' | 'cream' | 'violet'
}

export function SectionHeader({ eyebrow, title, subtitle, tape = 'lime' }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <span className="eyebrow">{eyebrow}</span>
      <h2>
        <span className={`tape tape--${tape}`}>{title}</span>
      </h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
