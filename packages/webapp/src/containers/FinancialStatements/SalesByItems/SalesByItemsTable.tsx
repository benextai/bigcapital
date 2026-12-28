import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useSalesByItemsTableColumns } from './dynamicColumns';
import { useSalesByItemsContext } from './SalesByItemProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface SalesByItemsTableProps {
  companyName: string;
}

/**
 * Sales by items data table.
 */
export function SalesByItemsTable({ companyName }: SalesByItemsTableProps) {
  // Sales by items context.
  const { salesByItems, isLoading } = useSalesByItemsContext();

  const table = salesByItems?.table;
  const meta = salesByItems?.meta;

  // Sales by items table columns.
  const columns = useSalesByItemsTableColumns();

  return (
    <SalesByItemsSheet
      companyName={companyName}
      sheetType={intl.get('sales_by_items')}
      dateText={meta?.formattedDateRange}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        sticky={true}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('sales-by-items')}
        noResults={intl.get(
          'there_were_no_sales_during_the_selected_date_range',
        )}
        styleName={TableStyle.Constrant}
      />
    </SalesByItemsSheet>
  );
}

const SalesByItemsSheet = styled(FinancialSheet)`
  min-width: 850px;
`;
