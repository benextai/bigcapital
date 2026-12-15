import clsx from 'classnames';
import { CustomerDetailsActionsBar } from './CustomerDetailsActionsBar';
import { useCustomerDetailsDrawerContext } from './CustomerDetailsDrawerProvider';
import Style from './CustomerDetailsDrawer.module.scss';
import { CustomerDetailsHeader } from './CustomerDetailsHeader';
import { Card } from '@/components';
import { BxDocs } from '@/containers/Documents/BxDocs';

/**
 * contact detail.
 */
export function CustomerDetails() {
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
