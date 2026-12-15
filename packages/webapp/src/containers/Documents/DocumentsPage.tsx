// @ts-nocheck
import React from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { BxDocs } from './BxDocs';

/**
 * Projects & documents: the board, quotations, purchase orders and invoice documents (Benextai Documents).
 * Which screen shows is the URL hash (#/board, #/list/quote, #/account/12, ...), so the sidebar links can point straight at one.
 * The customer and vendor lists live at Bigcapital's /customers and /vendors only: their hashes here redirect there, and settings live in Preferences → Documents.
 */
const LISTS = {
  '#/accounts/customer': '/customers',
  '#/accounts/vendor': '/vendors',
};
export default function DocumentsPage() {
  const { hash, pathname } = useLocation();
  const history = useHistory();

  // the router changes the hash with pushState, which fires no hashchange: tell the app
  React.useEffect(() => {
    const list = LISTS[hash.replace(/\/+$/, '')];
    if (hash.startsWith('#/settings'))
      history.replace('/preferences/documents');
    else if (list) history.replace(list);
    else if (!hash) history.replace(pathname + '#/board');
    else window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, [hash]);

  return <BxDocs />;
}
