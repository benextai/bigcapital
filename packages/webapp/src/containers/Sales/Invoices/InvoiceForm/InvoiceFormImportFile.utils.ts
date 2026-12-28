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
    detail?: string;
    qty?: number;
    price?: number;
    product?: string;
    account?: string;
  }>;
  /** Tax the file adds to its lines. */
  taxPct?: number;
  taxLabel?: string;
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
 * have one), the lines it adds (with their product / service and account when the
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

  // Every line of the file, with its own quantity and price.
  const missing = { product: new Set<string>(), account: new Set<string>() };
  let noAccount = false;
  const entries = (patch.items ?? []).map((line) => {
    const product = byName(items, line.product);
    const account = byName(accounts, line.account);
    if (line.product && !product) missing.product.add(line.product);
    if (line.account && !account) missing.account.add(line.account);
    // The account of the file wins; else the product's own sales account.
    const sellAccountId = account?.id ?? product?.sellAccountId ?? undefined;
    if (sellAccountId === undefined && !line.account) noAccount = true;
    return {
      description:
        [line.title, line.detail].filter(Boolean).join('\n') ||
        'Imported from file',
      quantity: line.qty ?? 1,
      rate: line.price ?? '',
      ...(product && { itemId: product.id }),
      ...(sellAccountId !== undefined && { sellAccountId }),
    };
  });
  missing.product.forEach((name) =>
    warnings.push(
      `Product / service "${name}" was not found: choose it in the table, or add it first.`,
    ),
  );
  missing.account.forEach((name) =>
    warnings.push(`Account "${name}" was not found: choose it in the table.`),
  );
  // The form requires an income account on every line.
  if (noAccount) {
    warnings.push(
      entries.length > 1
        ? 'Choose the account for the imported lines.'
        : 'Choose the account for the imported line.',
    );
  }
  // The form keeps tax per line and by the rates of the books, so it is not guessed.
  if (patch.taxPct) {
    warnings.push(
      `The file adds ${patch.taxPct}% ${patch.taxLabel ?? 'tax'}: choose the tax rate on the lines.`,
    );
  }

  return { values, customer, entries, warnings };
}
