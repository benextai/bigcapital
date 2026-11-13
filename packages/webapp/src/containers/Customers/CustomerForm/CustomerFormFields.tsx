import { Box } from '@/components';
import { SettingsSection } from '@/containers/Preferences/General/SettingsSection';

import { CustomerFormBasicSection } from './CustomerFormBasicSection';
import { CustomerFormFinancialSection } from './CustomerFormFinancialSection';
import { CustomerBillingAddress } from './CustomerBillingAddress';
import { CustomerFormNotesSection } from './CustomerFormNotesSection';

/**
 * Customer form sections: collapsible panels, same pattern as Preferences > General.
 */
export function CustomerFormSections() {
  return (
    <Box>
      <SettingsSection
        icon="person"
        title="Customer details"
        subtitle="Name, type and contact"
      >
        <CustomerFormBasicSection />
      </SettingsSection>

      <SettingsSection
        icon="dollar"
        title="Financial"
        subtitle="Currency and opening balance"
      >
        <CustomerFormFinancialSection />
      </SettingsSection>

      <SettingsSection
        icon="map-marker"
        title="Billing address"
        subtitle="Shown on invoices"
      >
        <CustomerBillingAddress />
      </SettingsSection>

      <SettingsSection
        icon="annotation"
        title="Notes"
        subtitle="Internal only"
        defaultOpen={false}
      >
        <CustomerFormNotesSection />
      </SettingsSection>
    </Box>
  );
}
