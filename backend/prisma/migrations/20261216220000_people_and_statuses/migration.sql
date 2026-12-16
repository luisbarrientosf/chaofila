-- Estados del panel: Pendiente, Abonado, Pagado, Cancelado.
-- Las reservas "CONFIRMED" (no había forma de asignarlo desde el panel) pasan a "PAID".
ALTER TYPE "ReservationStatus" RENAME VALUE 'CONFIRMED' TO 'PAID';
ALTER TYPE "ReservationStatus" ADD VALUE 'DEPOSIT_PAID' BEFORE 'PAID';

-- Cantidad de personas por reserva (las existentes cuentan como 1).
ALTER TABLE "reservations" ADD COLUMN "people" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "reservations_status_idx" ON "reservations"("status");
