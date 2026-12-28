import { Intent } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import React from 'react';
import styles from '../ImportDropzone.module.css';
import { ImportDropzoneField } from '../ImportDropzoneFile';
import { useDocumentsService } from './service';
import type { ReadDocument } from './service';
import { AppToaster, Box, Group, Stack } from '@/components';
import { MIME_TYPES } from '@/components/Dropzone/mine-types';

const SHEETS = /\.(csv|xlsx?)$/i;
const SHEET_TYPES = [MIME_TYPES.csv, MIME_TYPES.xls, MIME_TYPES.xlsx];
const DOCUMENT_TYPES = [
  MIME_TYPES.pdf,
  MIME_TYPES.docx,
  MIME_TYPES.png,
  MIME_TYPES.jpeg,
  MIME_TYPES.webp,
];

let nextKey = 0;

interface ImportDocumentsDropzoneProps {
  /** Whether one CSV / XLSX file may be uploaded instead of documents. */
  sheets?: boolean;
  /** Whether these documents are known to be issued by us, or received. */
  ours?: boolean;
  /** Fills in what only the page knows about a document that was just read. */
  prepare?: (doc: ReadDocument) => ReadDocument;
  /** Told while files are being read. */
  onBusyChange?: (busy: boolean) => void;
}

/**
 * The importer's dropzone, taking many PDF / Word / scanned files at once.
 * Writes the `documents` (and, for a spreadsheet, `file`) form values.
 */
export function ImportDocumentsDropzone({
  sheets = false,
  ours,
  prepare = (doc) => doc,
  onBusyChange,
}: ImportDocumentsDropzoneProps) {
  const { values, setFieldValue } = useFormikContext<{
    file?: File | null;
    documents: ReadDocument[];
  }>();
  const getService = useDocumentsService();
  const [status, setStatus] = React.useState('');

  // Reading takes a while, and the list may be edited meanwhile: append to the latest one.
  const documentsRef = React.useRef(values.documents);
  documentsRef.current = values.documents;
  const prepareRef = React.useRef(prepare);
  prepareRef.current = prepare;

  const toastError = (message: string) =>
    AppToaster.show({ intent: Intent.DANGER, message });

  const readFiles = async (files: File[]) => {
    onBusyChange?.(true);
    setStatus('Opening…');
    try {
      const service = await getService();
      for (const [index, file] of files.entries()) {
        const at = `Reading ${index + 1} of ${files.length}: ${file.name}`;
        setStatus(at);
        try {
          const read = await service.read(
            file,
            (s) => setStatus(`${at}. ${s}`),
            ours,
          );
          const doc = prepareRef.current({
            ...read,
            key: `doc-${nextKey++}`,
            source: file,
            partyId: '',
          });
          documentsRef.current = [...documentsRef.current, doc];
          setFieldValue('documents', documentsRef.current);
        } catch (error) {
          toastError(`${file.name}: ${(error as Error).message}`);
        }
      }
    } catch (error) {
      toastError((error as Error).message);
    } finally {
      setStatus('');
      onBusyChange?.(false);
    }
  };

  const handleDrop = (files: File[]) => {
    if (status) return;
    const spreadsheets = files.filter((f) => SHEETS.test(f.name));

    if (spreadsheets.length === 0) {
      setFieldValue('file', null);
      void readFiles(files);
    } else if (files.length === 1) {
      setFieldValue('file', files[0]);
      setFieldValue('documents', []);
    } else {
      toastError(
        'Upload one CSV or XLSX file on its own, or PDF, Word and image files together.',
      );
    }
  };

  return (
    <Stack spacing={0} className={styles.root}>
      <ImportDropzoneField
        title={status || 'Drag and drop files here or click to select files'}
        subtitle={''}
        value={values.file ?? null}
        onChange={(file) => setFieldValue('file', file)}
        onDropFiles={handleDrop}
        uploadLabel={'Upload Files'}
        dropzoneProps={{
          accept: sheets ? [...SHEET_TYPES, ...DOCUMENT_TYPES] : DOCUMENT_TYPES,
          maxSize: 25 * 1024 ** 2,
          disabled: !!status,
        }}
      />
      <Group className={styles.dropzoneHint}>
        <Box>
          Supported Formats: PDF, DOCX, PNG, JPG
          {sheets ? ', or one CSV / XLSX' : ''}
        </Box>
        <Box>Maximum size: 25MB per file</Box>
      </Group>
    </Stack>
  );
}
