import { User } from 'lucide-react'

/** Cantidad de personas como un ícono por persona. */
export function PeopleIcons({ count }: { count: number }) {
  const label = `${count} ${count === 1 ? 'persona' : 'personas'}`
  return (
    <span className="people-icons" role="img" aria-label={label} title={label}>
      {Array.from({ length: count }, (_, i) => (
        <User key={i} size={14} strokeWidth={2.5} aria-hidden="true" />
      ))}
    </span>
  )
}
