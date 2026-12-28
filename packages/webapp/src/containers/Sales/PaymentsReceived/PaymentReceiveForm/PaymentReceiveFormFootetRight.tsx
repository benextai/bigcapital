import React from 'react';
import styled from 'styled-components';
import {
  usePaymentReceiveTotals,
  usePaymentReceivedTotalExceededAmount,
} from './utils';
import {
  T,
  TotalLines,
  TotalLine,
  TotalLineBorderStyle,
  TotalLineTextStyle,
  FormatNumber,
} from '@/components';
import { NS } from '@/constants/classes';

export function PaymentReceiveFormFootetRight() {
  const { formattedSubtotal, formattedTotal, withheld, formattedNetDeposit } =
    usePaymentReceiveTotals();
  const exceededAmount = usePaymentReceivedTotalExceededAmount();

  return (
    <PaymentReceiveTotalLines labelColWidth={'180px'} amountColWidth={'180px'}>
      <TotalLine
        title={<T id={'payment_receive_form.label.subtotal'} />}
        value={formattedSubtotal}
        borderStyle={TotalLineBorderStyle.None}
      />
      <TotalLine
        title={<T id={'payment_receive_form.label.total'} />}
        value={formattedTotal}
        textStyle={TotalLineTextStyle.Bold}
      />
      {withheld > 0 && (
        <TotalLine
          title={<T id={'payment_receive_form.label.net_deposit'} />}
          value={formattedNetDeposit}
          textStyle={TotalLineTextStyle.Regular}
        />
      )}
      <TotalLine
        title={'Exceeded Amount'}
        value={<FormatNumber value={exceededAmount} noZero={false} />}
        textStyle={TotalLineTextStyle.Regular}
      />
    </PaymentReceiveTotalLines>
  );
}

const PaymentReceiveTotalLines = styled(TotalLines)`
  --x-color-text: #555;

  .${NS}-dark & {
    --x-color-text: var(--color-light-gray4);
  }
  width: 100%;
  color: var(--x-color-text);
`;
