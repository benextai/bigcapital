import * as FF from 'fp-ts/function';
import { useEffect } from 'react';
import { CustomersActionsBar } from './CustomersActionsBar';
import { CustomersListDialogs } from './CustomersListDialogs';
import { CustomersListProvider } from './CustomersListProvider';
import { CustomersTable } from './CustomersTable';
import { withCustomers } from './withCustomers';
import { withCustomersActions } from './withCustomersActions';
import type { WithCustomersProps } from './withCustomers';
import type { WithCustomersActionsProps } from './withCustomersActions';
import { DashboardPageContent } from '@/components';
import { BxDocs, useNoHash } from '@/containers/Documents/BxDocs';

interface CustomersListInnerProps
  extends Pick<
      WithCustomersProps,
      'customersTableState' | 'customersTableStateChanged'
    >,
    WithCustomersActionsProps {}

/**
 * Customers list.
 */
function CustomersListInner({
  // #withCustomers
  customersTableState,
  customersTableStateChanged,

  // #withCustomersActions
  resetCustomersTableState,
  resetCustomersSelectedRows,
}: CustomersListInnerProps) {
  useNoHash();

  // Resets the accounts table state once the page unmount.
  useEffect(
    () => () => {
      resetCustomersTableState();
      resetCustomersSelectedRows();
    },
    [resetCustomersSelectedRows, resetCustomersTableState],
  );

  return (
    <CustomersListProvider
      tableState={customersTableState}
      tableStateChanged={customersTableStateChanged}
    >
      <CustomersActionsBar />
      <CustomersListDialogs />

      <DashboardPageContent>
        {/* where the projects stand, in money (Benextai Documents) */}
        <BxDocs route="#/stats/customer" className="bx-docs-stats" />
        <CustomersTable />
      </DashboardPageContent>
    </CustomersListProvider>
  );
}

export const CustomersList = FF.pipe(
  CustomersListInner,
  withCustomersActions,
  withCustomers(({ customersTableState, customersTableStateChanged }) => ({
    customersTableState,
    customersTableStateChanged,
  })),
);
