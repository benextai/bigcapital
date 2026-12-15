// @ts-nocheck
import React from 'react';
import { BxDocs } from '@/containers/Documents/BxDocs';

/**
 * Document settings (numbering, font, signatory, bank accounts, AI) inside Preferences.
 * Company name, address, tax number, phone, currency and logo are Bigcapital's own (General, Branding): the app hides them.
 */
export default function PreferencesDocuments() {
  return <BxDocs route="#/settings" />;
}
