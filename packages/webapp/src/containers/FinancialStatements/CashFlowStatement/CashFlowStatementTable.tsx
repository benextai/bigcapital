import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import {
  STATEMENT_INDENT,
  StatementDataTable,
} from '../FinancialStatementTable';
import { getReportRowTestId } from '../reportTestIds';
import { useCashFlowStatementContext } from './CashFlowStatementProvider';
import { useCashFlowStatementColumns } from './components';
import { FinancialSheet } from '@/components';
import { TableStyle } from '@/constants';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface CashFlowStatementTableProps {
  companyName: string;
}

export function CashFlowStatementTable({
  companyName,
}: CashFlowStatementTableProps) {
  const { cashFlowStatement, query } = useCashFlowStatementContext();
  const tableRows = cashFlowStatement?.tableRows ?? [];
  const meta = cashFlowStatement?.meta;

  const columns = useCashFlowStatementColumns();

  const expandedRows = useMemo(
    () => defaultExpanderReducer(tableRows, 4),
    [tableRows],
  );
  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('statement_of_cash_flow')}
      dateText={meta?.formattedDateRange}
      basis={query.basis as 'cash' | 'accrual' | undefined}
    >
      <StatementDataTable
        columns={columns}
        data={tableRows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('cash-flow')}
        noInitialFetch={true}
        expandable={true}
        expanded={expandedRows}
        expandToggleColumn={1}
        sticky={true}
        expandColumnSpace={STATEMENT_INDENT}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}
