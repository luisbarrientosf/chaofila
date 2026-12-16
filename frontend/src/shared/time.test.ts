import { describe, expect, it } from 'vitest'
import { toArrivalTime, withDefaultMinute } from './time'

describe('withDefaultMinute', () => {
  it('pone 00 al elegir una hora sin minutos', () => {
    expect(withDefaultMinute({ arrivalHour: '07', arrivalMinute: '' }).arrivalMinute).toBe('00')
  })

  it('respeta los minutos ya elegidos', () => {
    expect(withDefaultMinute({ arrivalHour: '07', arrivalMinute: '30' }).arrivalMinute).toBe('30')
  })

  it('borra los minutos si se quita la hora', () => {
    expect(withDefaultMinute({ arrivalHour: '', arrivalMinute: '30' }).arrivalMinute).toBe('')
  })
})

describe('toArrivalTime', () => {
  it('arma HH:mm', () => {
    expect(toArrivalTime('07', '15')).toBe('07:15')
    expect(toArrivalTime('', '15')).toBe('')
  })
})
