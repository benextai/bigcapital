import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useInventorySummaryTableColumns } from './dynamicColumns';
import { useInventorySummaryContext } from './InventorySummaryProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface InventorySummaryTableProps {
  companyName: string;
}

/**
 * Inventory summary data table.
 */
export function InventorySummaryTable({
  companyName,
}: InventorySummaryTableProps) {
  // Inventory summary context.
  const { inventorySummary } = useInventorySummaryContext();

  const table = inventorySummary?.table;
  const meta = inventorySummary?.meta;

  // Inventory summary table columns.
  const columns = useInventorySummaryTableColumns();

  return (
    <InventorySummarySheet
      companyName={companyName}
      sheetType={intl.get('inventory_summary')}
      dateText={meta?.formattedDateRange}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        sticky={true}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('inventory-summary')}
        noResults={intl.get(
          'there_were_no_inventory_transactions_during_the_selected_date_range',
        )}
        styleName={TableStyle.Constrant}
      />
    </InventorySummarySheet>
  );
}

const InventorySummarySheet = styled(FinancialSheet)`
  min-width: 850px;
`;
