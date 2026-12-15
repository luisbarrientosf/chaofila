-- CreateEnum
CREATE TYPE "ScheduleType" AS ENUM ('DAY', 'NIGHT');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('HAS_TICKET', 'NO_TICKET');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- CreateTable
CREATE TABLE "reservations" (
    "id" UUID NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "event_name" TEXT NOT NULL,
    "venue" TEXT NOT NULL DEFAULT '',
    "event_date" DATE,
    "arrival_time" TEXT,
    "ticket_status" "TicketStatus" NOT NULL,
    "ticket_location" TEXT NOT NULL DEFAULT '',
    "schedule_type" "ScheduleType" NOT NULL,
    "hours" INTEGER NOT NULL,
    "hourly_rate" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "message" TEXT NOT NULL DEFAULT '',
    "status" "ReservationStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reservations_event_date_idx" ON "reservations"("event_date");

-- CreateIndex
CREATE INDEX "reservations_created_at_idx" ON "reservations"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- Supabase expone el esquema "public" por su API REST (PostgREST) con la anon key.
-- Activamos RLS sin políticas para que nadie acceda a estas tablas por esa vía;
-- el backend se conecta como "postgres", que no está sujeto a RLS.
ALTER TABLE "reservations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "admin_users" ENABLE ROW LEVEL SECURITY;
