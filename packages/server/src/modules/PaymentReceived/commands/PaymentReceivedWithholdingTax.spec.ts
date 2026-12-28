import { sumBy } from 'lodash';
import { PaymentReceivedAccrualGL } from './PaymentReceivedAccrualGL';
import { PaymentReceivedCashGL } from './PaymentReceivedCashGL';
import { PaymentReceived } from '../models/PaymentReceived';

const DEPOSIT = 100;
const WHT = 150;
const AR = 600;
const INCOME = 500;

// USD 100,000 invoice settled by USD 95,000 cash and 5% (5,000) withheld.
const buildPayment = () => {
  const invoice = {
    id: 10,
    exchangeRate: 1,
    totalLocal: 100000,
    entries: [{ sellAccountId: INCOME, totalExcludingTax: 100000 }],
  };
  return Object.assign(new PaymentReceived(), {
    id: 1,
    customerId: 5,
    currencyCode: 'USD',
    exchangeRate: 1,
    amount: 100000,
    depositAccountId: DEPOSIT,
    withholdingTaxAmount: 5000,
    withholdingTaxAccountId: WHT,
    entries: [{ invoiceId: 10, paymentAmount: 100000, invoice }],
  });
};

const net = (entries: any[], accountId: number) =>
  sumBy(entries, (e) => (e.accountId === accountId ? e.debit - e.credit : 0));

describe('Payment received withholding tax', () => {
  it('debits the deposit with the net cash and the withheld tax account (accrual)', () => {
    const entries = new PaymentReceivedAccrualGL(buildPayment())
      .setARAccountId(AR)
      .setExchangeGainOrLossAccountId(700)
      .setBaseCurrencyCode('USD')
      .GLEntries();

    expect(net(entries, DEPOSIT)).toBe(95000);
    expect(net(entries, WHT)).toBe(5000);
    expect(net(entries, AR)).toBe(-100000);
    expect(sumBy(entries, 'debit')).toBe(sumBy(entries, 'credit'));
  });

  it('moves the withheld tax out of the deposit (cash basis)', () => {
    const entries = new PaymentReceivedCashGL(buildPayment())
      .setTaxPayableAccountId(200)
      .setDiscountAccountId(300)
      .setOtherChargesAccountId(400)
      .GLEntries();

    expect(net(entries, DEPOSIT)).toBe(95000);
    expect(net(entries, WHT)).toBe(5000);
    expect(net(entries, INCOME)).toBe(-100000);
    expect(sumBy(entries, 'debit')).toBe(sumBy(entries, 'credit'));
  });
});
