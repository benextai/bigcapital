// What the Benextai import dialog (<bx-docs-import>) reads out of a file, and how it lands in the invoice form.
// No imports from the app here, so the mapping can be checked on its own.

/** The invoice patch the import dialog sends: only what was read is present, dates are `YYYY-MM-DD`. */
export interface ImportedInvoice {
  ref?: string;
  date?: string;
  dueDate?: string;
  subject?: string;
  currency?: string;
  client?: { name?: string; address?: string };
  items?: Array<{ title?: string; qty?: number; price?: number }>;
}

export interface ImportCustomer {
  id: number | string;
  displayName?: string;
  companyName?: string;
  currencyCode?: string;
}

// "Tech Mahindra Arabia, Ltd." and "tech mahindra arabia ltd" are the same customer.
const norm = (s?: string) =>
  (s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * The form fields an imported invoice sets, the customer it names (if the books
 * have one), the line it adds, and what the person should check afterwards.
 */
export function invoiceFromImport(
  patch: ImportedInvoice,
  customers: ImportCustomer[],
) {
  const values: Record<string, string> = {};
  const warnings: string[] = [];

  if (patch.ref) {
    // Both hold the number in manual mode; the request only sends `invoiceNo` when `invoiceNoManually` is set.
    values.invoiceNo = patch.ref;
    values.invoiceNoManually = patch.ref;
  }
  if (patch.date) values.invoiceDate = patch.date;
  if (patch.dueDate) values.dueDate = patch.dueDate;

  const name = norm(patch.client?.name);
  const customer = name
    ? customers.find(
        (c) => norm(c.displayName) === name || norm(c.companyName) === name,
      )
    : undefined;
  if (patch.client?.name && !customer) {
    warnings.push(
      `Customer "${patch.client.name}" was not found: pick the customer, or add them first.`,
    );
  }
  if (
    customer?.currencyCode &&
    patch.currency &&
    customer.currencyCode !== patch.currency
  ) {
    warnings.push(
      `The file is in ${patch.currency} but this customer is in ${customer.currencyCode}: check the amount.`,
    );
  }

  const item = patch.items?.[0];
  // A description-only line: the person picks the income account (the form requires one).
  const entry = item
    ? {
        description: item.title || 'Imported from file',
        quantity: item.qty ?? 1,
        rate: item.price ?? '',
      }
    : undefined;
  if (entry) warnings.push('Choose the account for the imported line.');

  return { values, customer, entry, warnings };
}
