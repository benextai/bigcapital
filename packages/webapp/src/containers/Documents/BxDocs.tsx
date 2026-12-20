// @ts-nocheck
import React from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Spinner } from '@blueprintjs/core';
import { useAuthToken, useAuthOrganizationId } from '@/hooks/state';

/**
 * Benextai Documents (<bx-docs>, its own React 19 bundle) served by the docs service through the proxy at /docs/.
 * It is given the user's Bigcapital session; the docs service checks it and works in this organization's tenant database.
 *
 * `route` pins one screen or part (#/stats/customer, #/projects/12) whatever this page's URL is, so several can share a page;
 * moving elsewhere from inside one opens it on the Projects & documents page. Without `route` the URL hash decides.
 */
const SCRIPT = '/docs/bx-docs.js';
let loading = null;
export const loadScript = () =>
  (loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error(`Could not load ${SCRIPT}`));
    };
    document.head.appendChild(s);
  }));

/** Bigcapital pages that are not the Projects & documents page have no hash routes: a typed or left-over hash is dropped. */
export function useNoHash() {
  const { hash, pathname, search } = useLocation();
  const history = useHistory();
  React.useEffect(() => {
    if (hash) history.replace(pathname + search);
  }, [hash]);
}

export function BxDocs({ route, className = 'bx-docs-host' }) {
  const token = useAuthToken();
  const organizationId = useAuthOrganizationId();
  const history = useHistory();
  const [state, setState] = React.useState('loading');

  React.useEffect(() => {
    loadScript().then(
      () => setState('ready'),
      () => setState('error'),
    );
  }, []);
  React.useEffect(() => {
    // the app asks to open a Bigcapital page (e.g. Preferences → General)
    const open = (e) => history.push(e.detail);
    window.addEventListener('bx-docs:open', open);
    if (!route) return () => window.removeEventListener('bx-docs:open', open);
    const go = (e) =>
      history.push(
        String(e.detail).startsWith('#/settings')
          ? '/preferences/documents'
          : '/documents' + e.detail,
      );
    window.addEventListener('bx-docs:navigate', go);
    return () => {
      window.removeEventListener('bx-docs:open', open);
      window.removeEventListener('bx-docs:navigate', go);
    };
  }, [route, history]);

  if (state === 'error') {
    return (
      <div className="bx-docs-unavailable">
        The documents service is not reachable. Check that the <code>docs</code>{' '}
        container is running.
      </div>
    );
  }
  if (state === 'loading')
    return <Spinner size={route ? 20 : 30} className="bx-docs-loading" />;
  return (
    <bx-docs
      class={className}
      base-url="/docs"
      token={token}
      organization-id={organizationId}
      hide-nav="true"
      {...(route ? { route } : {})}
    />
  );
}
