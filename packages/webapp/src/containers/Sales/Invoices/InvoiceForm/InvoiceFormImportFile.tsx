import { Button, Intent } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import React from 'react';
import { createPortal } from 'react-dom';
import { useHistory, useLocation } from 'react-router-dom';
import { invoiceFromImport } from './InvoiceFormImportFile.utils';
import { useInvoiceFormContext } from './InvoiceFormProvider';
import { defaultInvoiceEntry } from './utils';
import type { ImportedInvoice } from './InvoiceFormImportFile.utils';
import type { InvoiceFormValues } from './utils';
import { AppToaster, Group } from '@/components';
import { loadScript } from '@/containers/Documents/BxDocs';
import { updateItemsEntriesTotal } from '@/containers/Entries/utils';
import { useAccounts } from '@/hooks/query';
import { useUploadAttachments } from '@/hooks/query/attachments';
import { useAuthOrganizationId, useAuthToken } from '@/hooks/state';
import {
  orderingLinesIndexes,
  transformToCamelCase,
  transfromToSnakeCase,
} from '@/utils';

const isBlankEntry = (e: InvoiceFormValues['entries'][number]) =>
  !e.itemId && !e.description && !e.rate;

/**
 * "Import from file" on a new invoice: the Benextai import dialog (the same one
 * that maps a PDF / Word file / scan onto a document's fields) fills this form,
 * and the file is kept as an attachment, as proof of what was sent.
 */
export function InvoiceFormImportFile() {
  const token = useAuthToken();
  const organizationId = useAuthOrganizationId();
  const { customers, items } = useInvoiceFormContext();
  const { data: accounts } = useAccounts();
  const { values, setFieldValue, setValues } =
    useFormikContext<InvoiceFormValues>();
  const { mutateAsync: uploadAttachment } = useUploadAttachments();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const apply = async (patch: ImportedInvoice, file: File | null) => {
    const {
      values: imported,
      customer,
      entries: lines,
      warnings,
    } = invoiceFromImport(patch, customers, items, accounts ?? []);
    const entries = values.entries.slice();
    lines.forEach((l) => {
      const at = entries.findIndex(isBlankEntry);
      const line = { ...defaultInvoiceEntry, ...l };
      if (at >= 0) entries[at] = { ...line, index: at + 1 };
      else entries.push({ ...line, index: entries.length + 1 });
    });
    // keep an empty line at the end, like the items table does when a line is filled
    if (lines.length) entries.push({ ...defaultInvoiceEntry });
    setValues({
      ...values,
      ...imported,
      ...(customer && {
        customerId: customer.id,
        currencyCode: customer.currencyCode ?? values.currencyCode,
      }),
      ...(lines.length && {
        entries: orderingLinesIndexes(updateItemsEntriesTotal(entries)),
      }),
    });
    AppToaster.show({
      message: ['Filled in from the file.', ...warnings].join(' '),
      intent: warnings.length ? Intent.WARNING : Intent.SUCCESS,
    });
    if (!file) return;

    // The file becomes an attachment of the invoice, uploaded like any other.
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('internalKey', Date.now().toString());
      const { key } = await uploadAttachment(form);
      const attached = transformToCamelCase(values.attachments) as unknown[];
      setFieldValue(
        'attachments',
        transfromToSnakeCase([
          { originName: file.name, size: file.size, mimeType: file.type, key },
          ...attached,
        ] as unknown as Record<string, unknown>),
      );
    } catch {
      AppToaster.show({
        message: 'The file could not be attached. Use "Upload attachments".',
        intent: Intent.DANGER,
      });
    } finally {
      setBusy(false);
    }
  };
  // The listeners are set once, the handler they call is always the latest.
  const applyRef = React.useRef(apply);
  applyRef.current = apply;
  React.useEffect(() => {
    const onApply = (e: Event) => {
      const { patch, file } = (e as CustomEvent).detail;
      void applyRef.current(patch, file);
    };
    const onClose = () => setOpen(false);
    window.addEventListener('bx-import:apply', onApply);
    window.addEventListener('bx-import:close', onClose);
    return () => {
      window.removeEventListener('bx-import:apply', onApply);
      window.removeEventListener('bx-import:close', onClose);
    };
  }, []);

  const handleClick = () => {
    setBusy(true);
    loadScript()
      .then(() => {
        // A documents service that was not rebuilt has the script, not this dialog.
        if (customElements.get('bx-docs-import')) return setOpen(true);
        AppToaster.show({
          message:
            'The documents service needs to be updated before files can be imported.',
          intent: Intent.DANGER,
        });
      })
      .catch(() =>
        AppToaster.show({
          message: 'The documents service is not reachable.',
          intent: Intent.DANGER,
        }),
      )
      .finally(() => setBusy(false));
  };

  // Arriving from Invoice documents > Import (`?import=1`): open the dialog at once.
  const history = useHistory();
  const location = useLocation();
  const wantsImport =
    new URLSearchParams(location.search).get('import') === '1';
  React.useEffect(() => {
    if (!wantsImport) return;
    // Drop the flag, so a reload or Back does not open the dialog again.
    history.replace({ ...location, search: '' });
    handleClick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsImport]);

  return (
    <Group position="right" style={{ marginBottom: 12 }}>
      <Button
        icon="import"
        text="Import from file"
        small
        loading={busy}
        onClick={handleClick}
      />
      {/* a full-screen dialog: on <body>, clear of the form's own stacking */}
      {open &&
        createPortal(
          React.createElement('bx-docs-import', {
            'base-url': '/docs',
            token,
            'organization-id': organizationId,
            kind: 'invoice',
          }),
          document.body,
        )}
    </Group>
  );
}
