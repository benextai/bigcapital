import React from 'react';
import intl from 'react-intl-universal';
import { getReportRowTestId } from '../reportTestIds';
import { useCustomersSummaryColumns } from './components';
import { useCustomersBalanceSummaryContext } from './CustomersBalanceSummaryProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface CustomersBalanceSummaryTableProps {
  companyName: string;
}

export function CustomersBalanceSummaryTable({
  companyName,
}: CustomersBalanceSummaryTableProps) {
  const { CustomerBalanceSummary } = useCustomersBalanceSummaryContext();
  const table = (CustomerBalanceSummary as any)?.table;
  const meta = (CustomerBalanceSummary as any)?.meta;

  const columns = useCustomersSummaryColumns();

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('customers_balance_summary')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows ?? []}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('customers-balance')}
        noInitialFetch={true}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}
