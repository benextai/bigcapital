import React from 'react';
import intl from 'react-intl-universal';
import { getReportRowTestId } from '../reportTestIds';
import { useARAgingSummaryContext } from './ARAgingSummaryProvider';
import { useARAgingSummaryColumns } from './components';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface ARAgingSummaryTableProps {
  organizationName: string;
}

export function ARAgingSummaryTable({
  organizationName,
}: ARAgingSummaryTableProps) {
  const { ARAgingSummary } = useARAgingSummaryContext();

  const columns = useARAgingSummaryColumns();
  const table = (ARAgingSummary as any)?.table;
  const meta = (ARAgingSummary as any)?.meta;

  return (
    <FinancialSheet
      companyName={organizationName}
      sheetType={intl.get('receivable_aging_summary')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('ar-aging')}
        noInitialFetch={true}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}
