// @ts-nocheck
import React from 'react';
import clsx from 'classnames';

import { Card } from '@/components';

import VendorDetailsActionsBar from './VendorDetailsActionsBar';
import VendorDetailsHeader from './VendorDetailsHeader';
import { useVendorDetailsDrawerContext } from './VendorDetailsDrawerProvider';
import { BxDocs } from '@/containers/Documents/BxDocs';

import Style from './VendorDetailsDrawer.module.scss';

/**
 * contact detail.
 */
export default function VendorDetails() {
  const { vendorId } = useVendorDetailsDrawerContext();
  return (
    <div className={clsx(Style.root)}>
      <VendorDetailsActionsBar />

      <Card>
        <VendorDetailsHeader />
      </Card>

      {/* this vendor's projects by stage (Benextai Documents) */}
      <BxDocs route={`#/projects/${vendorId}`} className="bx-docs-drawer" />
    </div>
  );
}
