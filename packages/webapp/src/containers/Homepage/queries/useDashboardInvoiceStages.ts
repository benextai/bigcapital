import { useInvoices } from '@/hooks/query';
import { transformTableStateToQuery } from '@/utils';

export interface InvoiceStage {
  key: 'draft' | 'unpaid' | 'partially-paid' | 'paid';
  labelKey: string;
  count: number;
  /** Share of all counted invoices, 0 to 100. */
  share: number;
}

const stageQuery = (viewSlug: string) =>
  // Only the pagination total is needed, so ask for a single row per stage.
  transformTableStateToQuery({ pageSize: 1, pageIndex: 0, viewSlug });

/**
 * Counts invoices per lifecycle stage using the same saved views as the
 * invoices list, so the numbers always match the list tabs.
 */
export function useDashboardInvoiceStages() {
  const draft = useInvoices(stageQuery('draft'));
  const unpaid = useInvoices(stageQuery('unpaid'));
  const partiallyPaid = useInvoices(stageQuery('partially-paid'));
  const paid = useInvoices(stageQuery('paid'));

  const results = [
    { key: 'draft', labelKey: 'homepage.stages.draft', query: draft },
    { key: 'unpaid', labelKey: 'homepage.stages.unpaid', query: unpaid },
    {
      key: 'partially-paid',
      labelKey: 'homepage.stages.partially_paid',
      query: partiallyPaid,
    },
    { key: 'paid', labelKey: 'homepage.stages.paid', query: paid },
  ] as const;

  const isPending = results.some(({ query }) => query.isPending);
  const isError = results.every(({ query }) => query.isError);
  const counts = results.map(({ query }) => query.data?.pagination?.total ?? 0);
  const total = counts.reduce((sum, count) => sum + count, 0);

  const stages: InvoiceStage[] = results.map(({ key, labelKey }, index) => ({
    key,
    labelKey,
    count: counts[index],
    share: total > 0 ? (counts[index] / total) * 100 : 0,
  }));

  return { stages, total, isPending, isError };
}
