import { useMemo } from 'react';
import styled from 'styled-components';
import { getReportCellTestId, getReportRowTestId } from './reportTestIds';
import type { DataTableProps } from '@/components/Datatable/types';
import type { ComponentProps } from 'react';
import { FinancialSheet } from '@/components/FinancialSheet/FinancialSheet';
import { ReportDataTable } from '@/components/FinancialSheet/ReportDataTable';
import { TableStyle } from '@/constants';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface StatementRow {
  children?: StatementRow[];
}

interface FinancialStatementTableProps
  extends Pick<
    ComponentProps<typeof FinancialSheet>,
    'companyName' | 'sheetType' | 'dateText' | 'basis'
  > {
  reportId: string;
  columns: DataTableProps['columns'];
  rows?: StatementRow[];
  /** Maximum depth of rows expanded on load. */
  initialExpansionDepth?: number;
  headerLoading?: boolean;
  sorting?: Pick<
    DataTableProps,
    'manualSortBy' | 'autoResetSortBy' | 'initialSortBy' | 'onFetchData'
  >;
}

/** Indent (rem) that lines child labels up with their parent's label. */
export const STATEMENT_INDENT = 1.25;

const EMPTY_ROWS: StatementRow[] = [];

/** Renders the account hierarchy and closing subtotals for financial statements. */
export function FinancialStatementTable({
  reportId,
  columns,
  rows = EMPTY_ROWS,
  initialExpansionDepth = 3,
  headerLoading,
  sorting,
  ...sheetProps
}: FinancialStatementTableProps) {
  const expanded = useMemo(
    () => defaultExpanderReducer(rows, initialExpansionDepth),
    [rows, initialExpansionDepth],
  );

  return (
    <FinancialSheet {...sheetProps}>
      <StatementDataTable
        {...sorting}
        columns={columns}
        data={rows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId(reportId)}
        cellTestId={getReportCellTestId(reportId)}
        noInitialFetch={true}
        expandable={rows.some((row) => row.children?.length)}
        expanded={expanded}
        expandColumnSpace={STATEMENT_INDENT}
        headerLoading={headerLoading}
        sticky={true}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

/**
 * Hierarchical statements: subtotal rules carry the structure in place of row
 * hairlines, and only the closing totals are double-ruled.
 */
export const StatementDataTable = styled(ReportDataTable)`
  .table .tbody .tr:not(.no-results) {
    .td {
      border-bottom-width: 0;
    }
    &.is-expanded .td:not(:first-child) .cell-inner {
      visibility: hidden;
    }
    &.row_type--TOTAL .td,
    &.row_type--NET_INCOME .td {
      font-weight: 500;
      border-top: 1px solid var(--x-report-line);
    }
    &.row_type--TOTAL:last-of-type .td,
    &.row_type--TOTAL.row-id--ASSETS .td,
    &.row_type--TOTAL.row-id--LIABILITY_EQUITY .td,
    &.row-id--CASH_END_PERIOD .td {
      font-weight: 600;
      border-top-color: var(--x-report-total-line);
      border-bottom: 3px double var(--x-report-total-line);
    }
  }
`;
