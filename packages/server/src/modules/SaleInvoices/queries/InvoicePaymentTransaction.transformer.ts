import { round } from 'lodash';
import { Transformer } from '../../Transformer/Transformer';

export class InvoicePaymentTransactionTransformer extends Transformer {
  /**
   * Include these attributes to sale credit note object.
   * @returns {Array}
   */
  public includeAttributes = (): string[] => {
    return ['formattedPaymentAmount', 'formattedPaymentDate'];
  };

  /**
   * Retrieve formatted invoice amount.
   * @param {ICreditNote} credit
   * @returns {string}
   */
  protected formattedPaymentAmount = (entry): string => {
    return this.formatNumber(entry.paymentAmount, {
      currencyCode: entry.payment.currencyCode,
    });
  };

  /**
   * Formatted payment date.
   * @param entry
   * @returns {string}
   */
  protected formattedPaymentDate = (entry): string => {
    return this.formatDate(entry.payment.paymentDate);
  };

  /**
   * The part of this invoice's payment that the customer withheld as tax. The
   * tax is kept on the whole payment, so each invoice it settles takes its share.
   * @param entry
   * @returns {number}
   */
  protected withholdingTaxAmount = (entry): number => {
    const { amount, withholdingTaxAmount } = entry.payment;
    if (!withholdingTaxAmount || !amount) return 0;

    return round((withholdingTaxAmount * entry.paymentAmount) / amount, 2);
  };

  /**
   *
   * @param entry
   * @returns
   */
  public transform = (entry) => {
    return {
      invoiceId: entry.invoiceId,
      paymentReceiveId: entry.paymentReceiveId,

      paymentDate: entry.payment.paymentDate,
      formattedPaymentDate: entry.formattedPaymentDate,

      paymentAmount: entry.paymentAmount,
      formattedPaymentAmount: entry.formattedPaymentAmount,
      withholdingTaxAmount: this.withholdingTaxAmount(entry),
      currencyCode: entry.payment.currencyCode,

      paymentNumber: entry.payment.paymentReceiveNo,
      paymentReferenceNo: entry.payment.referenceNo,

      invoiceNumber: entry.invoice.invoiceNo,
      invoiceReferenceNo: entry.invoice.referenceNo,

      depositAccountId: entry.payment.depositAccountId,
      depositAccountName: entry.payment.depositAccount.name,
      depositAccountSlug: entry.payment.depositAccount.slug,
    };
  };
}
