/**
 * Reading PDF / Word / scanned documents is done by the Benextai Documents bundle (window.BxDocsBulk, see the docs
 * service). Bigcapital draws the screens; this is the shape of what the bundle gives back.
 */
import React from 'react';
import { loadScript } from '@/containers/Documents/BxDocs';
import { useAuthOrganizationId, useAuthToken } from '@/hooks/state';

export type ResourceType = 'invoice' | 'quote' | 'bill';

export interface ReadDocument {
  file: string;
  type: ResourceType | 'skip';
  ref: string;
  date: string;
  dueDate: string;
  party: string;
  currency: string;
  lines: { text: string; qty: number; price: number }[];
  notes: string[];
  kind: 'quote' | 'po' | 'invoice';
  sure: boolean;
  ours: boolean;
  tax: string;
  /** Where each field was read from, to highlight it on the preview. */
  words: Partial<Record<'ref' | 'date' | 'dueDate' | 'party', number[]>>;
  // Added here.
  key: string;
  source: File;
  partyId: number | string;
}

export type PickKind = 'ref' | 'date' | 'text';

export interface PreviewField {
  id: string;
  label: string;
  color: string;
  kind: PickKind;
  marks: {
    id: string;
    color: string;
    tag: string;
    label?: string;
    words: number[];
  }[];
}

export interface DocumentsService {
  /** Draws the file into `element`; a line clicked on it comes back through `onPick` for the field last shown. */
  preview(
    element: HTMLElement,
    file: File,
    onPick: (id: string, value: string, words: number[]) => void,
  ): { show(field: PreviewField): void; close(): void };
  /** `ours`: known to be issued by us (or received); left out, the reader decides. */
  read(
    file: File,
    onStatus?: (status: string) => void,
    ours?: boolean,
  ): Promise<ReadDocument>;
  csv(
    docs: ReadDocument[],
    accounts: { sell?: string; cost?: string },
  ): Partial<Record<ResourceType, string>>;
  problems(docs: ReadDocument[]): string[][];
  save(
    doc: ReadDocument,
    file: File,
  ): Promise<{ ref: string; warning?: string }>;
}

/** Loads the documents bundle on first use; throws with a message to show. */
export function useDocumentsService() {
  const token = useAuthToken();
  const organizationId = useAuthOrganizationId();

  return React.useCallback(async (): Promise<DocumentsService> => {
    await loadScript().catch(() => {
      throw new Error('The documents service is not reachable.');
    });
    const make = (window as any).BxDocsBulk;
    if (!make) {
      throw new Error(
        'The documents service needs to be updated before files can be read.',
      );
    }
    return make({ baseUrl: '/docs', token, organizationId });
  }, [token, organizationId]);
}
