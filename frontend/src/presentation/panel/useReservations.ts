import { useCallback, useEffect, useState } from 'react'
import {
  UnauthorizedError,
  type ReservationRecord,
  type ReservationRequest,
  type ReservationStatus,
} from '@/domain'
import { useContainer } from '../providers/ContainerContext'
import { useAuth } from './AuthContext'

/** Carga las reservas del panel; si la sesión expiró, cierra sesión. */
export function useReservations() {
  const {
    listReservations,
    updateReservationStatus,
    createManualReservation,
    updateAmountPaid,
    deleteReservation,
  } = useContainer()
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

  /** Cambia el estado en el backend y actualiza la lista local. Lanza el error si falla. */
  const updateStatus = useCallback(
    async (id: string, status: ReservationStatus) => {
      if (!token) throw new UnauthorizedError('Sesión expirada')
      try {
        const updated = await updateReservationStatus.execute(token, id, status)
        setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)))
        return updated
      } catch (err) {
        if (err instanceof UnauthorizedError) logout()
        throw err
      }
    },
    [updateReservationStatus, token, logout],
  )

  /** Registra un pedido desde el panel y lo agrega a la lista. Lanza el error si falla. */
  const createReservation = useCallback(
    async (request: ReservationRequest, status: ReservationStatus, amountPaid: number) => {
      if (!token) throw new UnauthorizedError('Sesión expirada')
      try {
        const created = await createManualReservation.execute(token, request, status, amountPaid)
        setReservations((prev) => [created, ...prev])
        return created
      } catch (err) {
        if (err instanceof UnauthorizedError) logout()
        throw err
      }
    },
    [createManualReservation, token, logout],
  )

  /** Registra el monto abonado y actualiza la lista local. Lanza el error si falla. */
  const savePayment = useCallback(
    async (reservation: ReservationRecord, amountPaid: number) => {
      if (!token) throw new UnauthorizedError('Sesión expirada')
      try {
        const updated = await updateAmountPaid.execute(token, reservation, amountPaid)
        setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
        return updated
      } catch (err) {
        if (err instanceof UnauthorizedError) logout()
        throw err
      }
    },
    [updateAmountPaid, token, logout],
  )

  /** Elimina un pedido y lo quita de la lista local. Lanza el error si falla. */
  const removeReservation = useCallback(
    async (reservation: ReservationRecord) => {
      if (!token) throw new UnauthorizedError('Sesión expirada')
      try {
        await deleteReservation.execute(token, reservation)
        setReservations((prev) => prev.filter((r) => r.id !== reservation.id))
      } catch (err) {
        if (err instanceof UnauthorizedError) logout()
        throw err
      }
    },
    [deleteReservation, token, logout],
  )

  return {
    reservations,
    loading,
    error,
    reload: load,
    updateStatus,
    createReservation,
    savePayment,
    removeReservation,
  }
}
