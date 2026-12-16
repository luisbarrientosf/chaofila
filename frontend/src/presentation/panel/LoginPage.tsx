import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { UnauthorizedError } from '@/domain'
import { Field } from '../components/Field'
import { Logo } from '../components/Logo'
import { useAuth } from './AuthContext'

export function LoginPage() {
  const { status, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'authenticated') return <Navigate to="/panel" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Ingresa tu email y contraseña')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/panel', { replace: true })
    } catch (err) {
      setError(
        err instanceof UnauthorizedError
          ? 'Email o contraseña incorrectos'
          : err instanceof Error
            ? err.message
            : 'No pudimos iniciar sesión',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="panel-login">
      <div className="panel-login__card">
        <div className="panel-login__logo">
          <Logo variant="negro" />
        </div>
        <h1 className="panel-login__title">Panel de reservas</h1>
        <p className="panel-login__subtitle">Ingresa con tu cuenta de administrador.</p>
        <form className="panel-login__form" onSubmit={handleSubmit} noValidate>
          <Field id="email" label="Email" icon={Mail}>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field id="password" label="Contraseña" icon={Lock}>
            <div className="password-input">
              <input
                id="password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-input__toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          {error && (
            <p className="panel-login__error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn--dark btn--block btn--lg" disabled={submitting}>
            <LogIn size={18} aria-hidden="true" />
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </div>
    </main>
  )
}
