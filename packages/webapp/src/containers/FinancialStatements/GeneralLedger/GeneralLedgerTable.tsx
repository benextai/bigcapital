import * as FF from 'fp-ts/function';
import React, { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportRowTestId } from '../reportTestIds';
import { useGeneralLedgerTableColumns } from './dynamicColumns';
import { useGeneralLedgerContext } from './GeneralLedgerProvider';
import type { WithDrawerActionsProps } from '@/containers/Drawer/withDrawerActions';
import {
  FinancialSheet,
  LedgerDataTable,
  TableFastCell,
  TableVirtualizedListRows,
} from '@/components';
import { TableStyle } from '@/constants';
import { withDrawerActions } from '@/containers/Drawer/withDrawerActions';
import { handleViewTransactionDetail } from '@/containers/FinancialStatements/utils/transactionDrawer';
import { defaultExpanderReducer, tableRowTypesToClassnames } from '@/utils';

interface GeneralLedgerTableProps extends WithDrawerActionsProps {
  companyName: string;
}

/**
 * General ledger table.
 */
function GeneralLedgerTableInner({
  companyName,

  // #withDrawerActions
  openDrawer,
}: GeneralLedgerTableProps) {
  // General ledger context.
  const { generalLedger } = useGeneralLedgerContext();

  const table = (generalLedger as any)?.table;
  const meta = (generalLedger as any)?.meta;

  // Opens the detail drawer of the given transaction reference.
  const handleViewDetail = (referenceType: string, referenceId: number) => {
    handleViewTransactionDetail({ referenceType, referenceId }, openDrawer);
  };

  // General ledger table columns.
  const columns = useGeneralLedgerTableColumns(handleViewDetail);

  // Default expanded rows of general ledger table.
  const expandedRows = useMemo(
    () => defaultExpanderReducer(table?.rows ?? [], 1),
    [table?.rows],
  );

  return (
    <FinancialSheet
      companyName={companyName}
      sheetType={intl.get('general_ledger_sheet')}
      dateText={meta?.formattedDateRange ?? meta?.formattedAsDate}
      fullWidth={true}
    >
      <GeneralLedgerDataTable
        noResults={intl.get(
          'this_report_does_not_contain_any_data_between_date_period',
        )}
        columns={columns}
        data={table?.rows ?? []}
        rowClassNames={tableRowTypesToClassnames}
        rowTestId={getReportRowTestId('general-ledger')}
        expanded={expandedRows}
        virtualizedRows={true}
        fixedItemSize={30}
        fixedSizeHeight={1000}
        expandable={true}
        expandToggleColumn={1}
        sticky={true}
        TableRowsRenderer={TableVirtualizedListRows}
        // #TableVirtualizedListRows props.
        vListrowHeight={28}
        vListOverscanRowCount={0}
        TableCellRenderer={TableFastCell}
        styleName={TableStyle.Constrant}
      />
    </FinancialSheet>
  );
}

export const GeneralLedgerTable = FF.pipe(
  GeneralLedgerTableInner,
  withDrawerActions,
);

const GeneralLedgerDataTable = styled(LedgerDataTable)`
  .table .tbody {
    .tr.is-expanded .td:not(.date) .cell-inner {
      opacity: 0;
    }
    .tr:is(
        .row_type--ACCOUNT,
        .row_type--OPENING_BALANCE,
        .row_type--CLOSING_BALANCE
      )
      .date {
      font-weight: 500;

      .cell-inner {
        position: absolute;
      }
    }
    .tr:is(.row_type--OPENING_BALANCE, .row_type--CLOSING_BALANCE) .amount,
    .tr.row_type--CLOSING_BALANCE .name {
      font-weight: 500;
    }
  }
`;
