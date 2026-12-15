import { Divider } from '@blueprintjs/core';
import { css } from '@emotion/css';
import { VendorBillingAddress } from './VendorBillingAddress';
import { VendorFormBasicSection } from './VendorFormBasicSection';
import { VendorFormFinancialSection } from './VendorFormFinancialSection';
import { VendorBankDetails } from './VendorBankDetails';
import { VendorFormNotesSection } from './VendorFormNotesSection';
import { Box } from '@/components';

const vendorFormSectionDividerClass = css`
  margin: 20px 0;
`;

export function VendorFormSections() {
  return (
    <Box>
      <VendorFormBasicSection />
      <Divider className={vendorFormSectionDividerClass} />

      <VendorFormFinancialSection />
      <Divider className={vendorFormSectionDividerClass} />

      <VendorBillingAddress />
      <Divider className={vendorFormSectionDividerClass} />

      <VendorBankDetails />
      <Divider className={vendorFormSectionDividerClass} />

      <VendorFormNotesSection />
    </Box>
  );
}
