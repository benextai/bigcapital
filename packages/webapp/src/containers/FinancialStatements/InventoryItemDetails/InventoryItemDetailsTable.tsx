import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useInventoryItemDetailsColumns } from './components';
import { useInventoryItemDetailsContext } from './InventoryItemDetailsProvider';
import { LedgerDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface InventoryItemDetailsTableProps {
  companyName: string;
}

/**
 * Inventory item detail table.
 */
export function InventoryItemDetailsTable({
  // #ownProps
  companyName,
}: InventoryItemDetailsTableProps) {
  const { inventoryItemDetails } = useInventoryItemDetailsContext();

  // Null-safe access for SDK opaque type.
  const tableRows = (inventoryItemDetails as any)?.tableRows ?? [];
  const meta = (inventoryItemDetails as any)?.meta;

  const columns = useInventoryItemDetailsColumns();

  const expandedRows = useMemo(
    () => defaultExpanderReducer(tableRows, 4),
    [tableRows],
  );

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('inventory_item_details')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      fullWidth={true}
    >
      <InventoryItemDetailsDataTable
        columns={columns}
        data={tableRows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('inventory-item-details')}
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

const InventoryItemDetailsDataTable = styled(LedgerDataTable)`
  .table .tbody .tr {
    &.row_type--ITEM .td,
    &.row_type--OPENING_ENTRY .td,
    &.row_type--CLOSING_ENTRY .td {
      font-weight: 500;
    }
    &.row_type--ITEM .td.date .cell-inner {
      white-space: nowrap;
    }
    &.row_type--ITEM .td.transaction_type {
      border-inline-start-color: transparent;
    }
    &.row_type--ITEM.is-expanded .td.value .cell-inner {
      display: none;
    }
  }
`;
