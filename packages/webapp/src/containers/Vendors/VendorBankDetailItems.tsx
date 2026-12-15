// @ts-nocheck
import { DetailItem } from '@/components';

const FIELDS = [
  ['bank_account_holder_name', 'Account holder'],
  ['bank_name', 'Bank'],
  ['bank_account_number', 'Account number'],
  ['bank_branch', 'Branch'],
  ['bank_code', 'IFSC / SWIFT / Routing code'],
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
