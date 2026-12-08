/** Tipo de horario en que se hace la fila. Define la tarifa por hora. */
export type ScheduleType = 'day' | 'night'

export const SCHEDULE_TYPES: readonly ScheduleType[] = ['day', 'night'] as const
