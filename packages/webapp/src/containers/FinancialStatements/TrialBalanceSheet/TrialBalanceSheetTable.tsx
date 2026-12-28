import React from 'react';
import intl from 'react-intl-universal';
import { getReportRowTestId } from '../reportTestIds';
import { useFinancialReportSorting } from '../useReportSorting';
import { useTrialBalanceSheetTableColumns } from './hooks';
import { useTrialBalanceSheetContext } from './TrialBalanceProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface TrialBalanceSheetTableProps {
  companyName: string;
}

/**
 * Trial Balance sheet data table.
 */
export function TrialBalanceSheetTable({
  companyName,
}: TrialBalanceSheetTableProps) {
  // Trial balance sheet context.
  const { trialBalanceSheet, pageQuery, setPageQuery } =
    useTrialBalanceSheetContext();

  const table = (trialBalanceSheet as any)?.table;
  const meta = (trialBalanceSheet as any)?.meta;
  const query = trialBalanceSheet?.query;
  const hasNestedRows = table?.rows?.some((row: any) => row.children?.length);

  // Trial balance sheet table columns.
  const columns = useTrialBalanceSheetTableColumns();

  // Trial balance sheet backend columns sorting.
  const { sortableTableProps } = useFinancialReportSorting({
    pageQuery,
    setPageQuery,
  });

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('trial_balance_sheet')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      basis={query?.basis}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows}
        expandable={hasNestedRows}
        expandToggleColumn={1}
        expandColumnSpace={1}
        sticky={true}
        noInitialFetch={true}
        {...sortableTableProps}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('trial-balance')}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}
