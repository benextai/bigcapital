// @ts-nocheck
import React from 'react';
import clsx from 'classnames';

import { Card } from '@/components';

import CustomerDetailsActionsBar from './CustomerDetailsActionsBar';
import CustomerDetailsHeader from './CustomerDetailsHeader';
import { useCustomerDetailsDrawerContext } from './CustomerDetailsDrawerProvider';
import { BxDocs } from '@/containers/Documents/BxDocs';

import Style from './CustomerDetailsDrawer.module.scss';

/**
 * contact detail.
 */
export default function CustomerDetails() {
  const { customerId } = useCustomerDetailsDrawerContext();
  return (
    <div className={clsx(Style.root)}>
      <CustomerDetailsActionsBar />

      <Card>
        <CustomerDetailsHeader />
      </Card>

      {/* this customer's projects by stage (Benextai Documents) */}
      <BxDocs route={`#/projects/${customerId}`} className="bx-docs-drawer" />
    </div>
  );
}
