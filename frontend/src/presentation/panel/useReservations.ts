import { useCallback, useEffect, useState } from 'react'
import { UnauthorizedError, type ReservationRecord } from '@/domain'
import { useContainer } from '../providers/ContainerContext'
import { useAuth } from './AuthContext'

/** Carga las reservas del panel; si la sesión expiró, cierra sesión. */
export function useReservations() {
  const { listReservations } = useContainer()
  const { session, logout } = useAuth()
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const token = session?.accessToken

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      setReservations(await listReservations.execute(token))
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        logout()
        return
      }
      setError(err instanceof Error ? err.message : 'No pudimos cargar las reservas')
    } finally {
      setLoading(false)
    }
  }, [listReservations, token, logout])

  useEffect(() => {
    void load()
  }, [load])

  return { reservations, loading, error, reload: load }
}
