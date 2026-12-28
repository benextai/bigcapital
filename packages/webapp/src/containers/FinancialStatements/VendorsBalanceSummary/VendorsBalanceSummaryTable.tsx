import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useVendorsBalanceColumns } from './components';
import { useVendorsBalanceSummaryContext } from './VendorsBalanceSummaryProvider';
import { ReportDataTable, FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { tableRowTypesToClassnames } from '@/utils';

interface VendorsBalanceSummaryTableProps {
  organizationName: any;
}

/**
 * Vendors balance summary table.
 */
export function VendorsBalanceSummaryTable({
  //#ownProps
  organizationName,
}: VendorsBalanceSummaryTableProps) {
  const { VendorBalanceSummary } = useVendorsBalanceSummaryContext();

  const table = (VendorBalanceSummary as any)?.table;
  const meta = (VendorBalanceSummary as any)?.meta;

  // vendors balance summary columns.
  const columns = useVendorsBalanceColumns();

  return (
    <VendorBalanceFinancialSheet
      companyName={organizationName}
      sheetType={intl.get('vendors_balance_summary')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
    >
      <ReportDataTable
        columns={columns}
        data={table?.rows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('vendors-balance')}
        noInitialFetch={true}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </VendorBalanceFinancialSheet>
  );
}

const VendorBalanceFinancialSheet = styled(FinancialSheet)``;
