import { clearsPayment, statusAfterPayment } from './payment-rules.js';

describe('reglas de abono', () => {
  it('un abono pasa Pendiente y Cancelado a Abonado', () => {
    expect(statusAfterPayment('PENDING', 10_000)).toBe('DEPOSIT_PAID');
    expect(statusAfterPayment('CANCELLED', 10_000)).toBe('DEPOSIT_PAID');
  });

  it('no toca Abonado, Pagado ni abonos en 0', () => {
    expect(statusAfterPayment('PAID', 10_000)).toBe('PAID');
    expect(statusAfterPayment('DEPOSIT_PAID', 10_000)).toBe('DEPOSIT_PAID');
    expect(statusAfterPayment('PENDING', 0)).toBe('PENDING');
  });

  it('Pendiente y Cancelado eliminan el abono', () => {
    expect(clearsPayment('PENDING')).toBe(true);
    expect(clearsPayment('CANCELLED')).toBe(true);
    expect(clearsPayment('PAID')).toBe(false);
  });
});
