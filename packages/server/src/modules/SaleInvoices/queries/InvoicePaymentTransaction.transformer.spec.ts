import { InvoicePaymentTransactionTransformer } from './InvoicePaymentTransaction.transformer';

const entry = (paymentAmount: number, payment: object) => ({
  paymentAmount,
  invoice: {},
  payment: { depositAccount: {}, ...payment },
});

describe('InvoicePaymentTransactionTransformer', () => {
  const { transform } = new InvoicePaymentTransactionTransformer();

  it('gives each invoice its share of the tax withheld from the payment', () => {
    const payment = { amount: 1000, withholdingTaxAmount: 50 };

    expect(transform(entry(600, payment)).withholdingTaxAmount).toBe(30);
    expect(transform(entry(400, payment)).withholdingTaxAmount).toBe(20);
  });

  it('is zero when nothing was withheld', () => {
    expect(transform(entry(600, { amount: 600 })).withholdingTaxAmount).toBe(0);
  });
});
