import React from 'react';
import { getReportRowTestId } from '../reportTestIds';
import { useSalesTaxLiabilitySummaryContext } from './SalesTaxLiabilitySummaryBoot';
import { useSalesTaxLiabilitySummaryColumns } from './utils';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { useCurrentOrganizationName } from '@/hooks/query';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

function SalesTaxLiabilitySummaryTableRoot() {
  const organizationName = useCurrentOrganizationName();
  const { salesTaxLiabilitySummary } = useSalesTaxLiabilitySummaryContext();

  const table = salesTaxLiabilitySummary?.table;
  const meta = salesTaxLiabilitySummary?.meta;

  // Retrieve the database columns.
  const columns = useSalesTaxLiabilitySummaryColumns();

  // Retrieve default expanded rows of balance sheet.
  const expandedRows = React.useMemo(
    () => defaultExpanderReducer(table?.rows, 3),
    [table],
  );

  return (
    <FinancialSheet
      companyName={organizationName}
      sheetType={'Sales Tax Liability Summary'}
      dateText={meta?.formattedDateRange}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('sales-tax-liability')}
        noInitialFetch={true}
        expandable={table?.rows?.some((row) => row.children?.length)}
        expanded={expandedRows}
        expandToggleColumn={1}
        expandColumnSpace={0.8}
        headerLoading={true}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

export const SalesTaxLiabilitySummaryTable = SalesTaxLiabilitySummaryTableRoot;
