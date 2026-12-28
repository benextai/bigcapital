// @ts-nocheck
import styled from 'styled-components';
import { DataTable } from '../Datatable';
import { NS } from '@/constants/classes';

/**
 * Base table of the financial reports: the same header, text and hairlines as
 * the list tables, and a double-ruled closing total row.
 */
export const ReportDataTable = styled(DataTable)`
  --x-report-line: var(--color-datatable-cell-border);
  --x-report-total-line: #bbb;

  --color-datatable-constrant-text: var(--color-datatable-text);
  --color-datatable-constrant-cell-border: var(--x-report-line);
  --color-datatable-constrant-head-text: var(--color-datatable-head-text);
  --color-datatable-constrant-head-border: var(--color-datatable-head-border);

  .${NS}-dark & {
    --x-report-total-line: var(--color-dark-gray5);
  }

  .table {
    font-variant-numeric: tabular-nums;
  }
  .table .thead {
    --color-datatable-sticky-background: var(--color-datatable-head-background);
  }
  && .table .thead .th {
    font-size: 12px;
    font-weight: 500;
  }

  .table .tbody .tr:not(.no-results) .td {
    padding-top: 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--x-report-line);
  }
  .table
    .tbody
    .tr:is(.row_type--TOTAL, .row_type--Total, .row_type--total)
    .td {
    font-weight: 600;
    border-top: 1px solid var(--x-report-total-line);
    border-bottom: 3px double var(--x-report-total-line);
  }
  .table .tbody .tr.no-results:last-of-type .td {
    border-bottom: 1px solid var(--x-report-line);
  }
`;

/** Reports that list transactions: compact rows with column lines. */
export const LedgerDataTable = styled(ReportDataTable)`
  .table .tbody .tr:not(.no-results) .td {
    padding-top: 3px;
    padding-bottom: 3px;

    & + .td {
      border-inline-start: 1px solid var(--x-report-line);
    }
  }
`;
