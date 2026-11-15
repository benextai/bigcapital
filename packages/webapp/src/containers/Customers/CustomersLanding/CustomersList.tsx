// @ts-nocheck
import React, { useEffect } from 'react';

import '@/style/pages/Customers/List.scss';

import { DashboardPageContent } from '@/components';
import { BxDocs, useNoHash } from '@/containers/Documents/BxDocs';

import CustomersActionsBar from './CustomersActionsBar';
import CustomersTable from './CustomersTable';
import { CustomersListProvider } from './CustomersListProvider';

import { withCustomers } from './withCustomers';
import { withCustomersActions } from './withCustomersActions';

import { compose } from '@/utils';

/**
 * Customers list.
 */
function CustomersList({
  // #withCustomers
  customersTableState,
  customersTableStateChanged,

  // #withCustomersActions
  resetCustomersTableState,
  resetCustomersSelectedRows,
}) {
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

      <DashboardPageContent>
        {/* where the projects stand, in money (Benextai Documents) */}
        <BxDocs route="#/stats/customer" className="bx-docs-stats" />
        <CustomersTable />
      </DashboardPageContent>
    </CustomersListProvider>
  );
}

export default compose(
  withCustomers(({ customersTableState, customersTableStateChanged }) => ({
    customersTableState,
    customersTableStateChanged,
  })),
  withCustomersActions,
)(CustomersList);
