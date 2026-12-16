import { describe, expect, it, vi } from 'vitest'
import type { Reservation } from '@/domain'
import { WhatsAppGateway } from './WhatsAppGateway'

const reservation: Reservation = {
  request: {
    firstName: 'Ana',
    lastName: 'Pérez',
    phone: '+56912345678',
    eventName: 'Concierto',
    venue: 'Movistar Arena',
    eventDate: '2026-12-20',
    arrivalTime: '07:00',
    ticketStatus: 'has-ticket',
    ticketLocation: '',
    scheduleType: 'day',
    hours: 3,
    people: 2,
    message: '',
  },
  quote: { scheduleType: 'day', hours: 3, people: 2, hourlyRate: 10_000, total: 60_000 },
}

describe('WhatsAppGateway', () => {
  it('abre wa.me con el número y el mensaje de la reserva', async () => {
    const open = vi.fn()
    await new WhatsAppGateway('+56 9 0000 0000', open).send(reservation)

    const url = new URL(open.mock.calls[0]![0] as string)
    expect(url.origin + url.pathname).toBe('https://wa.me/56900000000')
    const text = url.searchParams.get('text')!
    expect(text).toContain('*Nombre:* Ana Pérez')
    expect(text).toContain('*Lugar:* Movistar Arena')
    expect(text).toContain('*Fecha:* 20-12-2026')
    expect(text).toContain('*Personas:* 2')
    expect(text).toContain('*Valor total:* $60.000')
    expect(text).not.toContain('Ubicación de la entrada')
  })
})
