/**
 * Onboarding: the one list of what a Bigcapital organization needs before it is comfortable to use.
 *
 * Ported from Benextai Documents' "Get set up" checklist (erp-docs-generator, views/quick.tsx). Same rules:
 *   - nothing is stored: a step is done when the data says so, so the list can never drift from reality;
 *   - nothing is a wizard: each step is a link to the page that does the job;
 *   - a step that normally follows another says so (`requires`, shown as "after: customer"); it is never locked: nobody is denied an action.
 *
 * To ask the user for one more thing: add a field to SetupSnapshot, fill it in useSetupProgress, add one entry below.
 * A screen that wants to warn about a missing link asks `missingSteps()`; it must warn, not block.
 */

export type SetupStepId =
  | 'company'
  | 'customer'
  | 'quotation'
  | 'bank'
  | 'logo';

/** Everything the checklist needs to know, already reduced to plain facts. */
export interface SetupSnapshot {
  orgName: string;
  hasCustomer: boolean;
  hasQuotation: boolean;
  hasBankAccount: boolean;
  hasLogo: boolean;
}

export interface SetupStep {
  id: SetupStepId;
  /** Short imperative, as in the Documents list. */
  label: string;
  /** One sentence: why the app asks for it. Shown when the step is needed to continue something else. */
  why: string;
  /** The Bigcapital page that does the job. */
  to: string;
  /** Steps that have to be done first. */
  requires?: SetupStepId[];
  isDone: (s: SetupSnapshot) => boolean;
}

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'company',
    label: 'Name your company',
    why: 'It goes on every quotation, invoice and purchase order.',
    to: '/preferences/general',
    isDone: (s) => !!s.orgName.trim(),
  },
  {
    id: 'customer',
    label: 'Add a customer',
    why: 'You cannot quote or invoice nobody.',
    to: '/customers/new',
    isDone: (s) => s.hasCustomer,
  },
  {
    id: 'quotation',
    label: 'Create a quotation',
    why: 'Your first piece of work to track.',
    to: '/estimates/new',
    requires: ['customer'],
    isDone: (s) => s.hasQuotation,
  },
  {
    id: 'bank',
    label: 'Add a bank account',
    why: 'Customers pay into it, and your bank statements are matched against it.',
    to: '/cashflow-accounts',
    isDone: (s) => s.hasBankAccount,
  },
  {
    id: 'logo',
    label: 'Upload your logo',
    why: 'It is printed on your documents.',
    to: '/preferences/branding',
    isDone: (s) => s.hasLogo,
  },
];

export interface EvaluatedStep extends SetupStep {
  done: boolean;
  /** Prerequisites not met yet (empty when the step can be started). */
  blockedBy: SetupStep[];
}

const byId = (id: SetupStepId) => SETUP_STEPS.find((s) => s.id === id)!;

export const setupRoute = (id: SetupStepId): string => byId(id).to;

/** Every step with its state, in list order. */
export function evaluateSetup(s: SetupSnapshot): EvaluatedStep[] {
  return SETUP_STEPS.map((step) => ({
    ...step,
    done: step.isDone(s),
    blockedBy: (step.requires ?? []).map(byId).filter((r) => !r.isDone(s)),
  }));
}

/**
 * What is still missing before the given steps can be relied on, prerequisites first.
 * Empty array = go ahead. This is the single check behind every "set X first" situation.
 */
export function missingSteps(
  s: SetupSnapshot,
  ids: SetupStepId[],
): SetupStep[] {
  const out: SetupStep[] = [];
  const visit = (id: SetupStepId) => {
    const step = byId(id);
    (step.requires ?? []).forEach(visit);
    if (!step.isDone(s) && !out.includes(step)) out.push(step);
  };
  ids.forEach(visit);
  return out;
}
