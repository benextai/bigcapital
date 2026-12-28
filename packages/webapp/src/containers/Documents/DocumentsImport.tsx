/**
 * Bulk import for the quotations and purchase orders of Projects & documents: the importer's steps, but each file
 * becomes a document there (there is no sheet or column mapping in between).
 */
import { Button, Callout, Intent } from '@blueprintjs/core';
import clsx from 'classnames';
import { Form, Formik, useFormikContext } from 'formik';
import React from 'react';
import { useHistory } from 'react-router-dom';
import { ImportDocumentsDropzone } from '../Import/documents/ImportDocumentsDropzone';
import {
  ImportDocumentsReview,
  ReviewRow,
} from '../Import/documents/ImportDocumentsReview';
import { useDocumentsService } from '../Import/documents/service';
import footerStyles from '../Import/ImportFileActions.module.scss';
import { ImportFileContainer } from '../Import/ImportFileContainer';
import previewStyles from '../Import/ImportFilePreview.module.scss';
import stepperStyles from '../Import/ImportStepper.module.scss';
import viewStyles from '../Import/ImportView.module.scss';
import type {
  DocumentsService,
  ReadDocument,
} from '../Import/documents/service';
import {
  AppToaster,
  Box,
  DashboardInsider,
  FCheckbox,
  FInputGroup,
  Group,
  Stack,
} from '@/components';
import { Section, SectionCard } from '@/components/Section';
import { Stepper } from '@/components/Stepper';
import { CLASSES } from '@/constants';
import { NS } from '@/constants/classes';

type Kind = 'quote' | 'po';

const COPY = {
  quote: {
    name: 'quotations',
    due: 'Valid until',
    list: '/documents#/list/quote',
    ours: 'We sent it to a client',
    looks: 'a quotation',
  },
  po: {
    name: 'purchase orders',
    due: 'Due date',
    list: '/documents#/list/po',
    ours: 'We sent it to a vendor',
    looks: 'a purchase order',
  },
};

/** Ours, a quotation goes to a customer and a purchase order to a vendor; received, the other way round. */
const sideOf = (kind: Kind, ours: boolean) =>
  (kind === 'quote') === ours ? 'Customer' : 'Vendor';

interface Values {
  documents: ReadDocument[];
}

interface Result {
  file: string;
  ref?: string;
  warning?: string;
  error?: string;
}

function useProblems(kind: Kind) {
  const { values } = useFormikContext<Values>();
  const getService = useDocumentsService();
  const [service, setService] = React.useState<DocumentsService | null>(null);
  const hasDocuments = values.documents.length > 0;

  React.useEffect(() => {
    if (hasDocuments) void getService().then(setService);
  }, [hasDocuments, getService]);

  if (!service) return null;

  // The same checks as the sheet importer; its types stand for who the other side is.
  return service.problems(
    values.documents.map((doc) => ({
      ...doc,
      type: sideOf(kind, doc.ours) === 'Customer' ? 'invoice' : 'bill',
    })),
  );
}

function UploadStep({ kind }: { kind: Kind }) {
  const copy = COPY[kind];
  const history = useHistory();
  const { isSubmitting, values, setFieldValue } = useFormikContext<Values>();
  const problems = useProblems(kind);
  const [busy, setBusy] = React.useState(false);

  const ready =
    values.documents.length > 0 &&
    !!problems &&
    problems.every((list) => list.length === 0);

  const notes = (doc: ReadDocument) => [
    ...doc.notes,
    ...(doc.sure && doc.kind !== kind
      ? [`This file does not look like ${copy.looks}.`]
      : []),
    ...(kind === 'po' && doc.ours
      ? ['Only the total is recorded on a purchase order we send.']
      : []),
  ];

  return (
    <>
      <ImportFileContainer>
        <p
          className={`${NS}-text-muted`}
          style={{ marginBottom: 18, lineHeight: 1.6 }}
        >
          Drop PDF, Word or scanned {copy.name}, several at once, and check what
          was read from them. A customer or vendor that is not there yet is
          created.
        </p>
        <Stack spacing={40}>
          <ImportDocumentsDropzone onBusyChange={setBusy} />
          {values.documents.length > 0 && (
            <ImportDocumentsReview
              title={kind === 'quote' ? 'Quotations' : 'Purchase orders'}
              dueLabel={copy.due}
              problems={problems ?? []}
              notes={notes}
              extraRows={(index) => (
                <ReviewRow label="Direction">
                  <FCheckbox
                    name={`documents[${index}].ours`}
                    label={copy.ours}
                  />
                </ReviewRow>
              )}
              party={{
                label: (doc) => sideOf(kind, doc.ours),
                name: (doc) => doc.party,
                empty: (doc) => !doc.party,
                render: (index) => (
                  <FInputGroup name={`documents[${index}].party`} />
                ),
                pick: (index, text) =>
                  setFieldValue(`documents[${index}].party`, text),
              }}
            />
          )}
        </Stack>
      </ImportFileContainer>

      <div
        className={clsx(CLASSES.PAGE_FORM_FLOATING_ACTIONS, footerStyles.root)}
      >
        <Group spacing={10}>
          <Button onClick={() => history.push(copy.list)}>Cancel</Button>
          <Button
            type="submit"
            intent={Intent.PRIMARY}
            loading={isSubmitting}
            disabled={busy || !ready}
          >
            Import
          </Button>
        </Group>
      </div>
    </>
  );
}

function ResultsStep({
  kind,
  results,
  onBack,
}: {
  kind: Kind;
  results: Result[];
  onBack: () => void;
}) {
  const history = useHistory();
  const imported = results.filter((r) => !r.error);
  const failed = results.filter((r) => r.error);

  return (
    <Box>
      <ImportFileContainer>
        <Stack spacing={20}>
          <Callout intent={imported.length ? Intent.NONE : Intent.DANGER}>
            {imported.length} of {results.length} files were imported.
          </Callout>

          {imported.length > 0 && (
            <Section title={`(${imported.length}) Imported`}>
              <SectionCard padded>
                <ul className={previewStyles.previewList}>
                  {imported.map((r, i) => (
                    <li key={i}>
                      {r.ref} — {r.file}
                      {r.warning && ` (${r.warning})`}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </Section>
          )}
          {failed.length > 0 && (
            <Section title={`(${failed.length}) Not imported`}>
              <SectionCard padded>
                <table
                  className={clsx(
                    `${NS}-html-table`,
                    previewStyles.skippedTable,
                  )}
                >
                  <tbody>
                    {failed.map((r, i) => (
                      <tr key={i}>
                        <td>{r.file}</td>
                        <td>{r.error}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </SectionCard>
            </Section>
          )}
        </Stack>
      </ImportFileContainer>

      <div className={clsx(CLASSES.PAGE_FORM_FLOATING_ACTIONS)}>
        <Group spacing={10}>
          <Button onClick={onBack}>
            {failed.length ? 'Fix the rest' : 'Import more'}
          </Button>
          <Button
            intent={Intent.PRIMARY}
            onClick={() => history.push(COPY[kind].list)}
          >
            Done
          </Button>
        </Group>
      </div>
    </Box>
  );
}

function DocumentsImport({ kind }: { kind: Kind }) {
  const getService = useDocumentsService();
  const [step, setStep] = React.useState(0);
  const [results, setResults] = React.useState<Result[]>([]);

  return (
    <DashboardInsider name={'import-documents'}>
      <Box className={viewStyles.root}>
        <Formik<Values>
          initialValues={{ documents: [] }}
          onSubmit={async (values, { setFieldValue, setSubmitting }) => {
            const done: Result[] = [];
            const left: ReadDocument[] = [];
            try {
              const service = await getService();
              // One at a time: two files of one new customer must not create it twice.
              for (const doc of values.documents) {
                try {
                  const saved = await service.save(
                    { ...doc, kind },
                    doc.source,
                  );
                  done.push({ file: doc.file, ...saved });
                } catch (error) {
                  done.push({
                    file: doc.file,
                    error: (error as Error).message,
                  });
                  left.push(doc);
                }
              }
              // Only what failed stays, so nothing is imported twice.
              setFieldValue('documents', left);
              setResults(done);
              setStep(1);
            } catch (error) {
              AppToaster.show({
                intent: Intent.DANGER,
                message: (error as Error).message,
              });
            }
            setSubmitting(false);
          }}
        >
          <Form>
            <Stepper
              active={step}
              classNames={{
                content: stepperStyles.content,
                items: stepperStyles.items,
              }}
            >
              <Stepper.Step label={'File Upload'}>
                <UploadStep kind={kind} />
              </Stepper.Step>

              <Stepper.Step label={'Results'}>
                <ResultsStep
                  kind={kind}
                  results={results}
                  onBack={() => setStep(0)}
                />
              </Stepper.Step>
            </Stepper>
          </Form>
        </Formik>
      </Box>
    </DashboardInsider>
  );
}

export function QuotationsImport() {
  return <DocumentsImport kind="quote" />;
}

export function PurchaseOrdersImport() {
  return <DocumentsImport kind="po" />;
}
