// @ts-nocheck
import { DetailItem } from '@/components';

const FIELDS = [
  ['bankAccountHolderName', 'Account holder'],
  ['bankName', 'Bank'],
  ['bankAccountNumber', 'Account number'],
  ['bankBranch', 'Branch'],
  ['bankCode', 'IFSC / SWIFT / Routing code'],
];

/**
 * Vendor bank details as DetailItems (non-empty fields only), for bill and payment drawers.
 */
export function VendorBankDetailItems({ vendor }) {
  return FIELDS.filter(([key]) => vendor?.[key]).map(([key, label]) => (
    <DetailItem key={key} label={label}>
      {vendor[key]}
    </DetailItem>
  ));
}
