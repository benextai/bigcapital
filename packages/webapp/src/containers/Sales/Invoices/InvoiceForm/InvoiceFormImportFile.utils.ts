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
  /** `product` and `account` are the names picked on the file for the line, matched against the books below. */
  items?: Array<{
    title?: string;
    qty?: number;
    price?: number;
    product?: string;
    account?: string;
  }>;
}

/** What the books hold, as far as matching a name needs. */
export interface ImportItem {
  id: number | string;
  name?: string;
  sellAccountId?: number | string | null;
}
export interface ImportAccount {
  id: number | string;
  name?: string;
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
 * The record a name picked on the file stands for: the one with the same name,
 * else the only one whose name contains it or is contained in it
 * ("VAT test service" for "VAT test service - monthly").
 */
function byName<T extends { name?: string }>(list: T[], name?: string) {
  const n = norm(name);
  if (!n) return undefined;
  const exact = list.find((x) => norm(x.name) === n);
  if (exact) return exact;
  const near = list.filter((x) => {
    const m = norm(x.name);
    return m.length >= 3 && (m.includes(n) || n.includes(m));
  });
  return near.length === 1 ? near[0] : undefined;
}

/**
 * The form fields an imported invoice sets, the customer it names (if the books
 * have one), the line it adds (with its product / service and account when the
 * file named ones the books have), and what the person should check afterwards.
 */
export function invoiceFromImport(
  patch: ImportedInvoice,
  customers: ImportCustomer[],
  items: ImportItem[] = [],
  accounts: ImportAccount[] = [],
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

  const line = patch.items?.[0];
  const product = byName(items, line?.product);
  const account = byName(accounts, line?.account);
  // The account of the file wins; else the product's own sales account.
  const sellAccountId = account?.id ?? product?.sellAccountId ?? undefined;
  const entry = line
    ? {
        description: line.title || 'Imported from file',
        quantity: line.qty ?? 1,
        rate: line.price ?? '',
        ...(product && { itemId: product.id }),
        ...(sellAccountId !== undefined && { sellAccountId }),
      }
    : undefined;
  if (line?.product && !product) {
    warnings.push(
      `Product / service "${line.product}" was not found: choose it in the table, or add it first.`,
    );
  }
  if (line?.account && !account) {
    warnings.push(
      `Account "${line.account}" was not found: choose it in the table.`,
    );
  }
  // The form requires an income account on every line.
  if (entry && sellAccountId === undefined && !line?.account) {
    warnings.push('Choose the account for the imported line.');
  }

  return { values, customer, entry, warnings };
}
