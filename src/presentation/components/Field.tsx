import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface FieldProps {
  id: string
  label: string
  icon: LucideIcon
  required?: boolean
  hint?: string
  error?: string
  full?: boolean
  children: ReactNode
}

/** Contenedor de un campo de formulario: ícono, etiqueta, control y error. */
export function Field({
  id,
  label,
  icon: Icon,
  required,
  hint,
  error,
  full,
  children,
}: FieldProps) {
  return (
    <div className={`field${full ? ' field--full' : ''}${error ? ' field--error' : ''}`}>
      <label htmlFor={id} className="field__label">
        <Icon size={14} aria-hidden="true" className="field__icon" />
        {label}
        {required && <span aria-hidden="true"> *</span>}
        {hint && <span className="field__hint">{hint}</span>}
      </label>
      {children}
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
