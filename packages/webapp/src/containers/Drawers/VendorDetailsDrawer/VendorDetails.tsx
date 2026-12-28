import clsx from 'classnames';
import { VendorDetailsActionsBar } from './VendorDetailsActionsBar';
import Style from './VendorDetailsDrawer.module.scss';
import { useVendorDetailsDrawerContext } from './VendorDetailsDrawerProvider';
import { VendorDetailsHeader } from './VendorDetailsHeader';
import { Card } from '@/components';
import { BxDocs } from '@/containers/Documents/BxDocs';

/**
 * contact detail.
 */
export function VendorDetails() {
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
