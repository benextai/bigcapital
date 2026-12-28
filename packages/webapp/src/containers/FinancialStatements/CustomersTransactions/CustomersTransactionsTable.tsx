import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useCustomersTransactionsColumns } from './components';
import { useCustomersTransactionsContext } from './CustomersTransactionsProvider';
import { LedgerDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface CustomersTransactionsTableProps {
  companyName: string;
}

/**
 * Customers transactions table.
 */
export function CustomersTransactionsTable({
  // #ownProps
  companyName,
}: CustomersTransactionsTableProps) {
  // Customers transactions context.
  const { customersTransactions, query } = useCustomersTransactionsContext();

  const tableRows = (customersTransactions as any)?.tableRows;
  const meta = (customersTransactions as any)?.meta;

  // Customers transactions table columns.
  const columns = useCustomersTransactionsColumns();

  const expandedRows = useMemo(
    () => defaultExpanderReducer(tableRows, 4),
    [tableRows],
  );

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('customers_transactions')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      fullWidth={true}
    >
      <CustomersTransactionsDataTable
        columns={columns}
        data={tableRows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('customers-transactions')}
        noInitialFetch={true}
        expandable={true}
        expanded={expandedRows}
        sticky={true}
        expandToggleColumn={1}
        expandColumnSpace={0.8}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

const CustomersTransactionsDataTable = styled(LedgerDataTable)`
  .table .tbody .tr {
    &.row_type--CUSTOMER .td.customer_name,
    &.row_type--OPENING_BALANCE .td,
    &.row_type--CLOSING_BALANCE .td {
      font-weight: 500;
    }
    &.row_type--CUSTOMER .td.customer_name .cell-inner {
      white-space: nowrap;
    }
    &.row_type--CUSTOMER.is-expanded .td.running_balance .cell-inner {
      display: none;
    }
  }
`;
