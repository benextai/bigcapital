import * as FF from 'fp-ts/function';
import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useJournalSheetColumns } from './dynamicColumns';
import { useJournalSheetContext } from './JournalProvider';
import type { WithDrawerActionsProps } from '@/containers/Drawer/withDrawerActions';
import {
  LedgerDataTable,
  FinancialSheet,
  TableFastCell,
  TableVirtualizedListRows,
} from '@/components';
import { TableStyle } from '@/constants';
import { withDrawerActions } from '@/containers/Drawer/withDrawerActions';
import { handleViewTransactionDetail } from '@/containers/FinancialStatements/utils/transactionDrawer';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface JournalTableProps extends WithDrawerActionsProps {
  companyName: string;
}

/**
 * Journal sheet table.
 * @returns {JSX.Element}
 */
function JournalTableInner({
  companyName,

  // #withDrawerActions
  openDrawer,
}: JournalTableProps) {
  // Journal sheet context.
  const { journalSheet } = useJournalSheetContext();

  const table = (journalSheet as any)?.table;
  const meta = (journalSheet as any)?.meta;
  const query = journalSheet?.query;

  // Opens the detail drawer of the given transaction reference.
  const handleViewDetail = (referenceType: string, referenceId: number) => {
    handleViewTransactionDetail({ referenceType, referenceId }, openDrawer);
  };

  // Retrieves the journal table columns.
  const columns = useJournalSheetColumns(handleViewDetail);

  // Default expanded rows of general journal table.
  const expandedRows = useMemo(() => defaultExpanderReducer([], 1), []);

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('journal_sheet')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      basis={query?.basis}
      fullWidth={true}
    >
      <JournalDataTable
        columns={columns}
        data={table?.rows}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('journal')}
        noResults={intl.get(
          'this_report_does_not_contain_any_data_between_date_period',
        )}
        expanded={expandedRows}
        sticky={true}
        TableRowsRenderer={TableVirtualizedListRows}
        // #TableVirtualizedListRows props.
        vListrowHeight={28}
        vListOverscanRowCount={2}
        TableCellRenderer={TableFastCell}
        id={'journal'}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

export const JournalTable = FF.pipe(JournalTableInner, withDrawerActions);

const JournalDataTable = styled(LedgerDataTable)`
  .table .tbody {
    .tr:not(.no-results) {
      height: 28px;
    }
    .tr.row_type--TOTAL .td {
      border-top-width: 0;
      border-bottom: 1px solid var(--x-report-line);
    }
  }
`;
