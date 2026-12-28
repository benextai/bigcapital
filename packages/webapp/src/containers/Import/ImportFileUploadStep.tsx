import { Callout, Classes, Intent } from '@blueprintjs/core';
import React from 'react';
import { ImportAlert } from './_types';
import { AlertsManager, useAlertsManager } from './AlertsManager';
import {
  ImportSheetDocuments,
  useSheetDocuments,
} from './documents/ImportSheetDocuments';
import { ImportDropzone } from './ImportDropzone';
import { ImportFileContainer } from './ImportFileContainer';
import { ImportFileUploadFooterActions } from './ImportFileFooterActions';
import { useImportFileContext } from './ImportFileProvider';
import { ImportFileUploadForm } from './ImportFileUploadForm';
import { ImportSampleDownload } from './ImportSampleDownload';
import type { ResourceType } from './documents/service';
import { Stack } from '@/components';

function ImportFileUploadCallouts() {
  const { isAlertActive } = useAlertsManager();
  return (
    <>
      {isAlertActive(ImportAlert.IMPORTED_SHEET_EMPTY) && (
        <Callout intent={Intent.DANGER} icon={null}>
          The imported sheet is empty.
        </Callout>
      )}
    </>
  );
}

/** Next stays shut until the read documents have everything the importer needs. */
function SheetDocumentsFooter({
  type,
  busy,
}: {
  type: ResourceType;
  busy: boolean;
}) {
  const { sheetFileRef } = useImportFileContext();
  const { hasDocuments, ready, toFile } = useSheetDocuments(type);
  sheetFileRef.current = toFile;

  return (
    <ImportFileUploadFooterActions
      disabled={busy || (hasDocuments && !ready)}
    />
  );
}

export function ImportFileUploadStep() {
  const { exampleDownload, documents } = useImportFileContext();
  const [busy, setBusy] = React.useState(false);

  return (
    <AlertsManager>
      <ImportFileUploadForm>
        <ImportFileContainer>
          <p
            className={Classes.TEXT_MUTED}
            style={{ marginBottom: 18, lineHeight: 1.6 }}
          >
            {documents
              ? 'Drop PDF, Word or scanned documents, several at once, and check what was read from them. Or upload one CSV / XLSX file: compare it with the sample file, the columns can be mapped later.'
              : "Download a sample file and compare it with your import file to ensure it is properly formatted. It's not necessary for the columns to be in the same order, you can map them later."}
          </p>

          <Stack>
            <ImportFileUploadCallouts />

            <Stack spacing={40}>
              {documents ? (
                <ImportSheetDocuments type={documents} onBusyChange={setBusy} />
              ) : (
                <ImportDropzone />
              )}
              {exampleDownload && <ImportSampleDownload />}
            </Stack>
          </Stack>
        </ImportFileContainer>

        {documents ? (
          <SheetDocumentsFooter type={documents} busy={busy} />
        ) : (
          <ImportFileUploadFooterActions />
        )}
      </ImportFileUploadForm>
    </AlertsManager>
  );
}
