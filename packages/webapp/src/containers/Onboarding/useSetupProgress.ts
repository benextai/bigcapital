// @ts-nocheck
import { useMemo } from 'react';
import {
  useCurrentOrganization,
  useCustomers,
  useEstimates,
} from '@/hooks/query';
import { useCashflowAccounts } from '@/hooks/query/cashflow-accounts';
import { evaluateSetup } from './setupSteps';

/**
 * Reads the few facts the checklist needs from the same queries the rest of the app uses, so creating a customer,
 * an estimate or an account refreshes the list by itself (those mutations already invalidate these keys).
 * `ready` stays false until every fact is known, and also if any lookup fails: a list that cannot tell is not shown,
 * rather than showing steps as undone that are not.
 */
export function useSetupProgress({ enabled = true } = {}) {
  const opts = { enabled };
  const org = useCurrentOrganization(opts);
  const customers = useCustomers({ page: 1, pageSize: 1 }, opts);
  const estimates = useEstimates({ page: 1, pageSize: 1 }, opts);
  const banks = useCashflowAccounts({}, opts);

  const queries = [org, customers, estimates, banks];
  const ready = enabled && queries.every((q) => q.isSuccess);

  return useMemo(() => {
    if (!ready)
      return {
        ready: false,
        steps: [],
        doneCount: 0,
        total: 0,
        complete: false,
        snapshot: null,
      };
    const meta = org.data?.metadata ?? {};
    const snapshot = {
      orgName: String(meta.name ?? ''),
      hasCustomer: (customers.data?.data?.length ?? 0) > 0,
      hasQuotation: (estimates.data?.data?.length ?? 0) > 0,
      hasBankAccount: (banks.data?.length ?? 0) > 0,
      hasLogo: !!(meta.logo_uri ?? meta.logoUri),
    };
    const steps = evaluateSetup(snapshot);
    const doneCount = steps.filter((s) => s.done).length;
    return {
      ready: true,
      steps,
      doneCount,
      total: steps.length,
      complete: doneCount === steps.length,
      snapshot,
    };
  }, [ready, org.data, customers.data, estimates.data, banks.data]);
}
