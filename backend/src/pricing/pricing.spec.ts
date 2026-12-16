import { calculateQuote } from './pricing.js';

describe('calculateQuote', () => {
  it('usa la tarifa diurna', () => {
    expect(calculateQuote('day', 3)).toEqual({
      hours: 3,
      people: 1,
      hourlyRate: 10_000,
      total: 30_000,
    });
  });

  it('usa la tarifa nocturna', () => {
    expect(calculateQuote('night', 4).total).toBe(48_000);
  });

  it('multiplica por la cantidad de personas', () => {
    expect(calculateQuote('day', 3, 2).total).toBe(60_000);
  });
});
