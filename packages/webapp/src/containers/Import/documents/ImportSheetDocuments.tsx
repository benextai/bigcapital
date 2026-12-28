/**
 * Documents on their way into the CSV importer (sales invoices, estimates, bills): pick the customer or vendor and the
 * account, then they become one CSV that goes through the usual mapping and results steps.
 */
import { useFormikContext } from 'formik';
import React from 'react';
import { ImportDocumentsDropzone } from './ImportDocumentsDropzone';
import { ImportDocumentsReview } from './ImportDocumentsReview';
import { useDocumentsService } from './service';
import type { DocumentsService, ReadDocument, ResourceType } from './service';
import {
  AccountsSelect,
  CustomersSelect,
  FFormGroup,
  VendorsSelect,
} from '@/components';
import { useAccounts, useCustomers, useVendors } from '@/hooks/query';

export interface SheetDocumentsValues {
  file: File | null;
  documents: ReadDocument[];
  accountId: number | string;
}

interface Party {
  id: number | string;
  displayName?: string;
  companyName?: string;
}

// "Acme, Ltd." and "acme ltd" are the same customer.
const norm = (name?: string) =>
  (name ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const KIND_NAMES = {
  quote: 'a quotation',
  po: 'a purchase order',
  invoice: 'an invoice',
};

const COPY = {
  invoice: {
    title: 'Invoices',
    party: 'Customer',
    due: 'Due date',
    account: 'Income account',
  },
  quote: {
    title: 'Quotations',
    party: 'Customer',
    due: 'Expiration date',
    account: 'Income account',
  },
  bill: {
    title: 'Bills',
    party: 'Vendor',
    due: 'Due date',
    account: 'Expense account',
  },
};

const INCOME = ['income'];
const EXPENSE = ['expense'];

function useParties(type: ResourceType): Party[] {
  const customers = useCustomers(
    { page_size: 10000 },
    { enabled: type !== 'bill' },
  );
  const vendors = useVendors(
    { page_size: 10000 },
    { enabled: type === 'bill' },
  );
  const data = type === 'bill' ? vendors.data : customers.data;

  return ((data as any)?.data ?? []) as Party[];
}

function sheetProblems(
  service: DocumentsService,
  type: ResourceType,
  documents: ReadDocument[],
  parties: Party[],
) {
  return service.problems(
    documents.map((doc) => ({
      ...doc,
      type,
      party:
        parties.find((p) => p.id === doc.partyId)?.displayName?.trim() ?? '',
    })),
  );
}

/** The problems that stop these documents from being imported; `ready` once nothing does. */
export function useSheetDocuments(type: ResourceType) {
  const { values } = useFormikContext<SheetDocumentsValues>();
  const parties = useParties(type);
  const { data: accounts } = useAccounts();
  const getService = useDocumentsService();
  const [service, setService] = React.useState<DocumentsService | null>(null);

  const documents = values.documents ?? [];
  const hasDocuments = documents.length > 0;

  React.useEffect(() => {
    // The bundle is loaded by then: the documents were read with it.
    if (hasDocuments) void getService().then(setService);
  }, [hasDocuments, getService]);

  const problems =
    hasDocuments && service
      ? sheetProblems(service, type, documents, parties)
      : [];
  const account = ((accounts as any[]) ?? []).find(
    (a) => a.id === values.accountId,
  );
  const ready =
    !!service && !!account && problems.every((list) => list.length === 0);

  /** The CSV file the importer takes. */
  const toFile = () => {
    if (!service || !account) return null;

    const csv = service.csv(
      documents.map((doc) => ({
        ...doc,
        type,
        party: parties.find((p) => p.id === doc.partyId)?.displayName ?? '',
      })),
      { sell: account.name, cost: account.name },
    )[type];

    return csv
      ? new File([csv], `${type}-documents.csv`, { type: 'text/csv' })
      : null;
  };

  return { hasDocuments, problems, ready, toFile };
}

export function ImportSheetDocuments({
  type,
  onBusyChange,
}: {
  type: ResourceType;
  onBusyChange: (busy: boolean) => void;
}) {
  const copy = COPY[type];
  const parties = useParties(type);
  const { setFieldValue } = useFormikContext<SheetDocumentsValues>();
  const { data: accounts } = useAccounts();
  const { hasDocuments, problems } = useSheetDocuments(type);
  const PartySelect = type === 'bill' ? VendorsSelect : CustomersSelect;

  // The customer or vendor a name stands for, when the books have them.
  const partyIdOf = (text: string) => {
    const name = norm(text);
    const party = name
      ? parties.find(
          (p) => norm(p.displayName) === name || norm(p.companyName) === name,
        )
      : undefined;
    return party?.id ?? '';
  };
  const prepare = (doc: ReadDocument): ReadDocument => ({
    ...doc,
    partyId: partyIdOf(doc.party),
  });

  const notes = (doc: ReadDocument) => [
    ...doc.notes,
    ...(doc.tax
      ? [`${doc.tax} is not carried: add the tax after import.`]
      : []),
    ...(!doc.dueDate
      ? [`No ${copy.due.toLowerCase()} read: the document date is used.`]
      : []),
    ...(!doc.partyId && doc.party
      ? [`Read as "${doc.party}", which is not in your list.`]
      : []),
    ...(doc.sure && doc.kind !== (type === 'quote' ? 'quote' : 'invoice')
      ? [`This file looks like ${KIND_NAMES[doc.kind]}.`]
      : []),
  ];

  return (
    <>
      <ImportDocumentsDropzone
        sheets
        ours={type !== 'bill'}
        prepare={prepare}
        onBusyChange={onBusyChange}
      />
      {hasDocuments && (
        <>
          <FFormGroup
            name="accountId"
            label={`${copy.account} for every line *`}
            helperText="Required: these lines are not linked to a product."
            style={{ marginBottom: 0 }}
          >
            <AccountsSelect
              name="accountId"
              items={(accounts as any) ?? []}
              filterByRootTypes={type === 'bill' ? EXPENSE : INCOME}
              placeholder="Select account…"
            />
          </FFormGroup>

          <ImportDocumentsReview
            title={copy.title}
            dueLabel={copy.due}
            problems={problems}
            notes={notes}
            party={{
              label: () => copy.party,
              name: (doc) =>
                parties.find((p) => p.id === doc.partyId)?.displayName ??
                doc.party,
              empty: (doc) => !doc.partyId,
              render: (index) => (
                <PartySelect
                  name={`documents[${index}].partyId`}
                  items={parties}
                  placeholder={`Select ${copy.party.toLowerCase()}…`}
                />
              ),
              pick: (index, text) => {
                setFieldValue(`documents[${index}].party`, text);
                setFieldValue(`documents[${index}].partyId`, partyIdOf(text));
              },
            }}
          />
        </>
      )}
    </>
  );
}
