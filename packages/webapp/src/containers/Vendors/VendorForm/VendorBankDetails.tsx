// @ts-nocheck
import { Box, FFormGroup, FInputGroup } from '@/components';
import { VendorFormSectionTitle } from './VendorFormSectionTitle';

const FIELDS = [
  ['bank_account_holder_name', 'Account holder name'],
  ['bank_name', 'Bank name'],
  ['bank_account_number', 'Account number'],
  ['bank_branch', 'Branch'],
  ['bank_code', 'IFSC / SWIFT / Routing code'],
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
