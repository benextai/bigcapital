import { Button, Callout, Icon, Intent } from '@blueprintjs/core';
import clsx from 'classnames';
import { useFormikContext } from 'formik';
import moment from 'moment';
import React from 'react';
import styles from '../ImportFileMapping.module.scss';
import { ImportDocumentPreview } from './ImportDocumentPreview';
import type { ReviewField } from './ImportDocumentPreview';
import cards from './ImportDocumentsReview.module.scss';
import type { ReadDocument } from './service';
import { FInputGroup, Stack } from '@/components';
import { NS } from '@/constants/classes';

/** What the lines come to, written as the board writes amounts. */
function documentAmount(doc: ReadDocument) {
  const total = doc.lines.reduce((sum, line) => sum + line.qty * line.price, 0);

  return total.toLocaleString(
    'en-US',
    /^[A-Z]{3}$/.test(doc.currency)
      ? { style: 'currency', currency: doc.currency }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  );
}

/** A row of the review table: the same look as a row of the column mapping. */
export function ReviewRow({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <tr>
      <td className={styles.label}>
        {label} {required && <span className={styles.requiredSign}>*</span>}
      </td>
      <td className={styles.field}>{children}</td>
    </tr>
  );
}

interface ImportDocumentsReviewProps {
  /** Heads the list, as a group of documents is headed on the board. */
  title: string;
  dueLabel: string;
  problems: string[][];
  /** The customer or vendor field, which each page asks for in its own way. */
  party: {
    label: (doc: ReadDocument) => string;
    /** The customer or vendor, as shown beside the number. */
    name: (doc: ReadDocument) => string;
    empty: (doc: ReadDocument) => boolean;
    render: (index: number, doc: ReadDocument) => React.ReactNode;
    /** Takes the name picked on the document. */
    pick: (index: number, text: string) => void;
  };
  /** Anything else the page asks for, shown before the customer or vendor. */
  extraRows?: (index: number, doc: ReadDocument) => React.ReactNode;
  notes?: (doc: ReadDocument) => string[];
}

/** What was read from each file, to be checked and corrected before importing. */
export function ImportDocumentsReview({
  title,
  dueLabel,
  problems,
  party,
  extraRows,
  notes = (doc) => doc.notes,
}: ImportDocumentsReviewProps) {
  const { values, setFieldValue } = useFormikContext<{
    documents: ReadDocument[];
  }>();
  const { documents } = values;
  const [previewKey, setPreviewKey] = React.useState('');
  const [deleteKey, setDeleteKey] = React.useState('');
  const [folded, setFolded] = React.useState(false);
  const [open, setOpen] = React.useState<Record<string, boolean>>({});

  // The first file read starts open, and then stays as the person leaves it.
  const firstKey = documents[0]?.key;
  React.useEffect(() => {
    if (firstKey) {
      setOpen((all) => (firstKey in all ? all : { ...all, [firstKey]: true }));
    }
  }, [firstKey]);

  const remove = (key: string) =>
    setFieldValue(
      'documents',
      documents.filter((doc) => doc.key !== key),
    );

  const fieldsOf = (index: number, doc: ReadDocument): ReviewField[] => {
    const name = (field: string) => `documents[${index}].${field}`;
    const text = (
      id: 'ref' | 'date' | 'dueDate',
      label: string,
      required = false,
    ): ReviewField => ({
      id,
      label,
      required,
      kind: id === 'ref' ? 'ref' : 'date',
      empty: !doc[id],
      input: (
        <FInputGroup
          name={name(id)}
          type={id === 'ref' ? 'text' : 'date'}
          aria-label={label}
        />
      ),
      pick: (value) => setFieldValue(name(id), value),
    });

    return [
      text('ref', 'Number', true),
      text('date', 'Date', true),
      text('dueDate', dueLabel),
      {
        id: 'party',
        label: party.label(doc),
        required: true,
        kind: 'text',
        empty: party.empty(doc),
        input: party.render(index, doc),
        pick: (value) => party.pick(index, value),
      },
    ];
  };

  const previewIndex = documents.findIndex((doc) => doc.key === previewKey);
  const previewed = documents[previewIndex];

  return (
    <div className={cards.root}>
      <button
        type="button"
        className={cards.group}
        aria-expanded={!folded}
        onClick={() => setFolded(!folded)}
      >
        <Icon icon={folded ? 'chevron-right' : 'chevron-down'} size={14} />
        <Icon icon="document" size={16} />
        {title}
        <span className={cards.count}>{documents.length}</span>
      </button>

      {!folded &&
        documents.map((doc, index) => {
          const docProblems = problems[index] ?? [];
          const docNotes = notes(doc);
          const fields = fieldsOf(index, doc);
          const isOpen = !!open[doc.key];
          const status = docProblems.length
            ? { label: 'Needs fixing', tone: cards.err }
            : docNotes.length
              ? { label: 'Check', tone: cards.warn }
              : { label: 'Ready', tone: cards.ok };
          const summary = [
            documentAmount(doc),
            doc.date
              ? moment(doc.date, 'YYYY-MM-DD').format('D MMM YYYY')
              : 'No date',
            doc.file,
          ].join(' · ');
          const row = (field: ReviewField) => (
            <ReviewRow
              key={field.id}
              label={field.label}
              required={field.required}
            >
              {field.input}
            </ReviewRow>
          );

          const isAsking = deleteKey === doc.key;
          const name = party.name(doc);

          return (
            <div key={doc.key} className={cards.card}>
              <div className={cards.line}>
                <button
                  type="button"
                  className={cards.thumb}
                  title="Preview"
                  aria-label={`Preview ${doc.file}`}
                  onClick={() => setPreviewKey(doc.key)}
                >
                  <i />
                  <i />
                  <i />
                  <i />
                  <span>
                    <Icon icon="eye-open" size={11} />
                  </span>
                </button>

                <button
                  type="button"
                  className={cards.row}
                  aria-expanded={isOpen}
                  title={doc.file}
                  onClick={() => setOpen({ ...open, [doc.key]: !isOpen })}
                >
                  <span className={cards.text}>
                    <span className={cards.ref}>
                      {doc.ref || 'No number yet'}
                      {name && <span className={cards.party}>{name}</span>}
                    </span>
                    <span className={cards.sub}>{summary}</span>
                  </span>
                  {!isAsking && (
                    <>
                      <span className={clsx(cards.chip, status.tone)}>
                        {status.label}
                      </span>
                      <Icon
                        icon={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={16}
                      />
                    </>
                  )}
                </button>

                {isAsking ? (
                  <div className={cards.ask}>
                    <span>Delete this file?</span>
                    <Button
                      small
                      intent={Intent.DANGER}
                      onClick={() => remove(doc.key)}
                    >
                      Delete
                    </Button>
                    <Button small outlined onClick={() => setDeleteKey('')}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <>
                    <span className={cards.divider} />
                    <Button
                      minimal
                      icon="trash"
                      title="Delete"
                      aria-label={`Delete ${doc.file}`}
                      onClick={() => setDeleteKey(doc.key)}
                    />
                  </>
                )}
              </div>

              {isOpen && (
                <div className={cards.body}>
                  <Stack spacing={10}>
                    {docProblems.length > 0 && (
                      <Callout intent={Intent.DANGER} icon={null}>
                        Fix: {docProblems.join(', ')}.
                      </Callout>
                    )}
                    {docNotes.length > 0 && (
                      <Callout intent={Intent.WARNING} icon={null}>
                        {docNotes.map((note) => (
                          <div key={note}>{note}</div>
                        ))}
                      </Callout>
                    )}
                    <table className={clsx(`${NS}-html-table`, styles.table)}>
                      <tbody>
                        {fields.slice(0, 3).map(row)}
                        {extraRows?.(index, doc)}
                        {fields.slice(3).map(row)}
                        <ReviewRow label="Line items">
                          {doc.lines.map((line, i) => (
                            <div key={i}>
                              {line.qty} × {line.price} — {line.text}
                            </div>
                          ))}
                        </ReviewRow>
                      </tbody>
                    </table>
                  </Stack>
                </div>
              )}
            </div>
          );
        })}

      {/* Outside the cards: a click in the dialog must not fold one. */}
      {previewed && (
        <ImportDocumentPreview
          key={previewed.key}
          doc={previewed}
          fields={fieldsOf(previewIndex, previewed)}
          onClose={() => setPreviewKey('')}
        />
      )}
    </div>
  );
}
