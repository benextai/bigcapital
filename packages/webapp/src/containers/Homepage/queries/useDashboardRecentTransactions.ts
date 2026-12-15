import intl from 'react-intl-universal';
import {
  AbilitySubject,
  BillAction,
  SaleInvoiceAction,
} from '@/constants/abilityOption';
import { useBills, useInvoices } from '@/hooks/query';
import { useAbilityContext } from '@/hooks/utils/useAbilityContext';
import { transformTableStateToQuery } from '@/utils';

export type TransactionKind = 'invoice' | 'bill';
export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface RecentTransaction {
  key: string;
  kind: TransactionKind;
  id: number;
  number: string;
  party: string;
  statusLabel: string;
  statusTone: StatusTone;
  dueDate?: string;
  amount: string;
  createdAt: string;
}

const RECENT_LIMIT = 6;

const recentQuery = transformTableStateToQuery({
  pageSize: RECENT_LIMIT,
  pageIndex: 0,
  sortBy: [{ id: 'created_at', desc: true }],
});

type Row = Record<string, any>;

function getDocumentStatus(
  row: Row,
  isPosted: boolean,
): Pick<RecentTransaction, 'statusLabel' | 'statusTone'> {
  if (!isPosted) {
    return { statusLabel: intl.get('draft'), statusTone: 'neutral' };
  }
  if (row.isFullyPaid) {
    return { statusLabel: intl.get('paid'), statusTone: 'success' };
  }
  if (row.isOverdue) {
    return { statusLabel: intl.get('overdue'), statusTone: 'danger' };
  }
  if (row.isPartiallyPaid) {
    return {
      statusLabel: intl.get('homepage.stages.partially_paid'),
      statusTone: 'info',
    };
  }
  return {
    statusLabel: intl.get('homepage.stages.unpaid'),
    statusTone: 'warning',
  };
}

/**
 * The latest invoices and bills the user may see, newest first.
 */
export function useDashboardRecentTransactions() {
  const ability = useAbilityContext();
  const canViewInvoices = ability.can(
    SaleInvoiceAction.View,
    AbilitySubject.Invoice,
  );
  const canViewBills = ability.can(BillAction.View, AbilitySubject.Bill);

  const invoices = useInvoices(recentQuery);
  const bills = useBills(recentQuery);

  const items: RecentTransaction[] = [
    ...(canViewInvoices ? (invoices.data?.data ?? []) : []).map(
      (row: Row): RecentTransaction => ({
        key: `invoice-${row.id}`,
        kind: 'invoice',
        id: row.id,
        number: row.invoiceNo,
        party: row.customer?.displayName ?? '',
        dueDate: row.dueDateFormatted,
        amount: row.totalFormatted,
        createdAt: row.createdAt,
        ...getDocumentStatus(row, !!row.isDelivered),
      }),
    ),
    ...(canViewBills ? (bills.data?.data ?? []) : []).map(
      (row: Row): RecentTransaction => ({
        key: `bill-${row.id}`,
        kind: 'bill',
        id: row.id,
        number: row.billNumber,
        party: row.vendor?.displayName ?? '',
        dueDate: row.formattedDueDate,
        amount: row.totalFormatted ?? row.formattedAmount,
        createdAt: row.createdAt,
        ...getDocumentStatus(row, !!row.isOpen),
      }),
    ),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return {
    items: items.slice(0, RECENT_LIMIT),
    canViewInvoices,
    canViewBills,
    isPending:
      (canViewInvoices && invoices.isPending) ||
      (canViewBills && bills.isPending),
    isEmpty: items.length === 0,
  };
}
