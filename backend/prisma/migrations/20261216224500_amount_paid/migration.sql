-- Monto abonado por pedido (CLP).
ALTER TABLE "reservations" ADD COLUMN "amount_paid" INTEGER NOT NULL DEFAULT 0;
