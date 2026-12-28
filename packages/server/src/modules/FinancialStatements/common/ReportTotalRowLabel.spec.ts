import { readFileSync } from 'fs';
import { join } from 'path';
import { APAgingSummaryTable } from '../modules/APAgingSummary/APAgingSummaryTable';
import { ARAgingSummaryTable } from '../modules/ARAgingSummary/ARAgingSummaryTable';
import { InventorySummaryTable } from '../modules/InventorySummary/InventorySummaryTable';
import { InventoryValuationSheetTable } from '../modules/InventoryValuationSheet/InventoryValuationSheetTable';
import { PurchasesByItemsTable } from '../modules/PurchasesByItems/PurchasesByItemsTable';
import { SalesByItemsTable } from '../modules/SalesByItems/SalesByItemsTable';
import { TrialBalanceSheetTable } from '../modules/TrialBalanceSheet/TrialBalanceSheetTable';

// Reads the shipped English file, so a missing key fails the test.
const i18n = {
  t: (key: string) => {
    const [file, name] = key.split('.');
    const path = join(__dirname, `../../../i18n/en/${file}.json`);
    return JSON.parse(readFileSync(path, 'utf8'))[name];
  },
} as any;

const items = { items: [{ id: 1, name: 'Item' }], total: {} } as any;
const amount = { formattedAmount: '1.00' };
const contact = { current: amount, aging: [], total: amount };
const agingQuery = {
  asDate: '2026-01-01',
  agingDaysBefore: 30,
  agingPeriods: 2,
} as any;

describe('Report total row label', () => {
  it.each([
    ['sales by items', () => new SalesByItemsTable(items, i18n).tableData()],
    [
      'purchases by items',
      () => new PurchasesByItemsTable(items, i18n).tableData(),
    ],
    [
      'inventory valuation',
      () => new InventoryValuationSheetTable(items, i18n).tableRows(),
    ],
    [
      'inventory summary',
      () => new InventorySummaryTable(items, i18n).tableData(),
    ],
    [
      'trial balance',
      () =>
        new TrialBalanceSheetTable(
          {
            accounts: [{ id: 1, formattedName: 'Bank' }],
            total: {},
          } as any,
          {} as any,
          i18n,
        ).tableRows(),
    ],
    [
      'A/R aging',
      () =>
        new ARAgingSummaryTable(
          {
            customers: [{ ...contact, customerName: 'A' }],
            total: contact,
          } as any,
          agingQuery,
          i18n,
        ).tableRows(),
    ],
    [
      'A/P aging',
      () =>
        new APAgingSummaryTable(
          {
            vendors: [{ ...contact, vendorName: 'A' }],
            total: contact,
          } as any,
          agingQuery,
          i18n,
        ).tableRows(),
    ],
  ])('labels the %s total row', (_name, getRows) => {
    const rows = getRows();

    expect(rows).toHaveLength(2);
    expect(rows[0].cells[0].value).not.toBe('Total');
    expect(rows[1].cells[0].value).toBe('Total');
  });
});
