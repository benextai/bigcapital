import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useVendorsTransactionsColumns } from './components';
import { useVendorsTransactionsContext } from './VendorsTransactionsProvider';
import { LedgerDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface VendorsTransactionsTableProps {
  companyName: any;
}

/**
 * Vendors transactions table.
 */

export function VendorsTransactionsTable({
  // #ownProps
  companyName,
}: VendorsTransactionsTableProps) {
  // Vendor transactions context.
  const { vendorsTransactions } = useVendorsTransactionsContext();

  const table = (vendorsTransactions as any)?.table;
  const meta = (vendorsTransactions as any)?.meta;

  // Retrieve vendor transactions table columns.
  const columns = useVendorsTransactionsColumns();

  const expandedRows = useMemo(
    () => defaultExpanderReducer(table?.rows, 5),
    [table?.rows],
  );

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('vendors_transactions')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      fullWidth={true}
    >
      <VendorsTransactionsDataTable
        columns={columns}
        data={table?.rows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('vendors-transactions')}
        noInitialFetch={true}
        expandable={true}
        expanded={expandedRows}
        expandToggleColumn={1}
        expandColumnSpace={0.8}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

const VendorsTransactionsDataTable = styled(LedgerDataTable)`
  .table .tbody .tr {
    &.row_type--VENDOR .td.vendor_name,
    &.row_type--OPENING_BALANCE .td,
    &.row_type--CLOSING_BALANCE .td {
      font-weight: 500;
    }
    &.row_type--VENDOR .td.vendor_name .cell-inner {
      white-space: nowrap;
    }
    &.row_type--VENDOR.is-expanded .td.running_balance .cell-inner {
      display: none;
    }
  }
`;
