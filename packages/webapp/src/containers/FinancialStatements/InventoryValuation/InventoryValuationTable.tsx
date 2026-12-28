import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useInventoryValuationColumns } from './dynamicColumns';
import { useInventoryValuationContext } from './InventoryValuationProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface InventoryValuationTableProps {
  companyName: string;
}

/**
 * Inventory valuation data table.
 */
export function InventoryValuationTable({
  // #ownProps
  companyName,
}: InventoryValuationTableProps) {
  // Inventory valuation context.
  const { inventoryValuation } = useInventoryValuationContext();

  // Null-safe access for SDK opaque type.
  const table = inventoryValuation?.table;
  const meta = inventoryValuation?.meta;

  // Inventory valuation table columns.
  const columns = useInventoryValuationColumns();

  return (
    <InventoryValuationSheet
      companyName={companyName}
      sheetType={intl.get('inventory_valuation')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        sticky={true}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('inventory-valuation')}
        styleName={TableStyle.Constrant}
        noResults={intl.get(
          'there_were_no_inventory_transactions_during_the_selected_date_range',
        )}
      />
    </InventoryValuationSheet>
  );
}

const InventoryValuationSheet = styled(FinancialSheet)`
  min-width: 850px;
`;
