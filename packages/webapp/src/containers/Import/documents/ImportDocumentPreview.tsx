import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Intent,
} from '@blueprintjs/core';
import clsx from 'classnames';
import React from 'react';
import styles from './ImportDocumentPreview.module.scss';
import { useDocumentsService } from './service';
import type { PickKind, ReadDocument } from './service';
import { AppToaster } from '@/components';

/** A field that can be typed, or filled by clicking its text on the document. */
export interface ReviewField {
  id: 'ref' | 'date' | 'dueDate' | 'party';
  label: string;
  required?: boolean;
  kind: PickKind;
  empty: boolean;
  input: React.ReactNode;
  pick: (value: string) => void;
}

const MARKS: Record<ReviewField['id'], { color: string; tag: string }> = {
  ref: { color: '#2563eb', tag: 'NO' },
  date: { color: '#16a34a', tag: 'DT' },
  dueDate: { color: '#d97706', tag: 'DU' },
  party: { color: '#9333ea', tag: 'CU' },
};

interface ImportDocumentPreviewProps {
  doc: ReadDocument;
  fields: ReviewField[];
  onClose: () => void;
}

/** The file beside its fields: choose a field, then click its text on the document. */
export function ImportDocumentPreview({
  doc,
  fields,
  onClose,
}: ImportDocumentPreviewProps) {
  const getService = useDocumentsService();
  const [active, setActive] = React.useState<ReviewField['id']>(
    () => (fields.find((f) => f.empty) ?? fields[0]).id,
  );
  const [words, setWords] = React.useState(doc.words);
  // The dialog's body appears after this component does, so keep the element in state.
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [viewer, setViewer] = React.useState<{
    show: (field: any) => void;
    close: () => void;
  } | null>(null);

  const handlePick = (id: string, value: string, picked: number[]) => {
    const index = fields.findIndex((f) => f.id === id);
    const field = fields[index];
    if (!field) return;
    if (!value) {
      AppToaster.show({
        intent: Intent.WARNING,
        message: `That text has nothing to put in "${field.label}".`,
      });
      return;
    }
    field.pick(value);
    setWords((all) => ({ ...all, [id]: picked }));
    // On to the next field still empty, as the import dialog does.
    const next = fields.slice(index + 1).find((f) => f.empty);
    if (next) setActive(next.id);
  };
  // The viewer is mounted once; what it calls is always the latest.
  const pickRef = React.useRef(handlePick);
  pickRef.current = handlePick;

  React.useEffect(() => {
    if (!host) return;
    let gone = false;
    let mounted: { close: () => void } | null = null;

    getService()
      .then((service) => {
        if (gone) return;
        const view = service.preview(host, doc.source, (id, value, picked) =>
          pickRef.current(id, value, picked),
        );
        mounted = view;
        setViewer(view);
      })
      .catch((error: Error) =>
        AppToaster.show({ intent: Intent.DANGER, message: error.message }),
      );

    return () => {
      gone = true;
      mounted?.close();
    };
  }, [host, doc.source, getService]);

  const current = fields.find((f) => f.id === active) ?? fields[0];
  React.useEffect(() => {
    viewer?.show({
      id: current.id,
      label: current.label,
      kind: current.kind,
      color: MARKS[current.id].color,
      marks: fields
        .filter((f) => !f.empty && words[f.id]?.length)
        .map((f) => ({
          id: f.id,
          ...MARKS[f.id],
          label: f.label,
          words: words[f.id] as number[],
        })),
    });
  });

  return (
    <Dialog
      isOpen
      onClose={onClose}
      title={doc.file}
      icon="eye-open"
      className={styles.dialog}
      canOutsideClickClose={false}
    >
      <DialogBody>
        <div className={styles.body}>
          <div>
            {fields.map((field) => (
              <div
                key={field.id}
                className={clsx(styles.field, {
                  [styles.active]: field.id === current.id,
                })}
                style={{
                  borderLeftColor:
                    field.id === current.id ? MARKS[field.id].color : undefined,
                }}
                onClickCapture={() => setActive(field.id)}
                onFocusCapture={() => setActive(field.id)}
              >
                <label>
                  {field.label} {field.required && '*'}
                  <span
                    className={styles.tag}
                    style={{ background: MARKS[field.id].color }}
                  >
                    {MARKS[field.id].tag}
                  </span>
                </label>
                <div style={{ marginTop: 6, marginBottom: 6 }}>
                  {field.input}
                </div>
              </div>
            ))}
          </div>
          <div className={styles.viewer} ref={setHost} />
        </div>
      </DialogBody>
      <DialogFooter
        actions={
          <Button intent={Intent.PRIMARY} onClick={onClose}>
            Done
          </Button>
        }
      />
    </Dialog>
  );
}
