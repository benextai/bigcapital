// @ts-nocheck
import { VendorFormSectionTitle } from './VendorFormSectionTitle';
import { Box, FFormGroup, FInputGroup } from '@/components';

const FIELDS = [
  ['bankAccountHolderName', 'Account holder name'],
  ['bankName', 'Bank name'],
  ['bankAccountNumber', 'Account number'],
  ['bankBranch', 'Branch'],
  ['bankCode', 'IFSC / SWIFT / Routing code'],
];

export function VendorBankDetails() {
  return (
    <Box data-section-id="bankDetails">
      <VendorFormSectionTitle>Bank Details</VendorFormSectionTitle>

      {FIELDS.map(([name, label]) => (
        <FFormGroup key={name} name={name} label={label} inline fill fastField>
          <FInputGroup name={name} fill fastField />
        </FFormGroup>
      ))}
    </Box>
  );
}
