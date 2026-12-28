import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { usePurchasesByItemsTableColumns } from './dynamicColumns';
import { usePurchaseByItemsContext } from './PurchasesByItemsProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface PurchasesByItemsTableProps {
  companyName: string;
}

/**
 * Purchases by items data table.
 */
export function PurchasesByItemsTable({
  companyName,
}: PurchasesByItemsTableProps) {
  // Purchases by items context.
  const { purchaseByItems } = usePurchaseByItemsContext();

  const table = (purchaseByItems as any)?.table;
  const meta = (purchaseByItems as any)?.meta;

  // Purchases by items table columns.
  const columns = usePurchasesByItemsTableColumns();

  return (
    <PurchasesByItemsSheet
      companyName={companyName}
      sheetType={intl.get('purchases_by_items')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table.rows}
        sticky={true}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('purchases-by-items')}
        noResults={intl.get(
          'there_were_no_purchases_during_the_selected_date_range',
        )}
        styleName={TableStyle.Constrant}
      />
    </PurchasesByItemsSheet>
  );
}

const PurchasesByItemsSheet = styled(FinancialSheet)`
  min-width: 850px;
`;
