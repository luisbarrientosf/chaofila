import type { ReservationStatus } from '../generated/prisma/client.js';

/** Estados en los que un pedido no tiene abono: al pasar a ellos el abono vuelve a 0. */
const UNPAID_STATUSES: readonly ReservationStatus[] = ['PENDING', 'CANCELLED'];

/** Al registrar un abono, un pedido Pendiente o Cancelado pasa a Abonado. */
export function statusAfterPayment(
  status: ReservationStatus,
  amountPaid: number,
): ReservationStatus {
  return amountPaid > 0 && UNPAID_STATUSES.includes(status)
    ? 'DEPOSIT_PAID'
    : status;
}

/** Al volver a Pendiente o Cancelado se elimina el abono. */
export function clearsPayment(status: ReservationStatus): boolean {
  return UNPAID_STATUSES.includes(status);
}

/** Solo se puede eliminar un pedido que no está Abonado ni Pagado. */
export const DELETABLE_STATUSES: ReservationStatus[] = [...UNPAID_STATUSES];
