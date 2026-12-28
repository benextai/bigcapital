import React from 'react';
import intl from 'react-intl-universal';
import { getReportRowTestId } from '../reportTestIds';
import { useAPAgingSummaryContext } from './APAgingSummaryProvider';
import { useAPAgingSummaryColumns } from './components';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface APAgingSummaryTableProps {
  organizationName: string;
}

export function APAgingSummaryTable({
  organizationName,
}: APAgingSummaryTableProps) {
  const { APAgingSummary } = useAPAgingSummaryContext();

  const columns = useAPAgingSummaryColumns();
  const table = (APAgingSummary as any)?.table;
  const meta = (APAgingSummary as any)?.meta;

  return (
    <FinancialSheet
      companyName={organizationName}
      sheetType={intl.get('payable_aging_summary')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('ap-aging')}
        noInitialFetch={true}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}
