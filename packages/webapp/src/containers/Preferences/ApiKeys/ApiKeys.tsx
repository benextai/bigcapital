import classNames from 'classnames';
import * as FF from 'fp-ts/function';
import React, { useEffect } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { ApiKeysDataTable } from './ApiKeysDataTable';
import type { WithDashboardActionsProps } from '@/containers/Dashboard/withDashboardActions';
import { Card } from '@/components';
import { BxDocs } from '@/containers/Documents/BxDocs';
import { CLASSES } from '@/constants/classes';
import { withDashboardActions } from '@/containers/Dashboard/withDashboardActions';

type ApiKeysPreferencesProps = Pick<
  WithDashboardActionsProps,
  'changePreferencesPageTitle'
>;

/**
 * API Keys preferences page.
 */
function ApiKeysPreferences({
  // #withDashboardActions
  changePreferencesPageTitle,
}: ApiKeysPreferencesProps) {
  useEffect(() => {
    changePreferencesPageTitle(intl.get('api_key.title'));
  }, [changePreferencesPageTitle]);

  return (
    <div
      className={classNames(
        CLASSES.PREFERENCES_PAGE_INSIDE_CONTENT,
        CLASSES.PREFERENCES_PAGE_INSIDE_CONTENT_USERS,
      )}
    >
      <ApiKeysPreferencesCard>
        <ApiKeysDataTable />
      </ApiKeysPreferencesCard>
      <AiCard>
        <h3 style={{ margin: 0 }}>AI assistant</h3>
        <BxDocs route="#/settings/ai" className="bx-docs-part" />
      </AiCard>
    </div>
  );
}

// Both cards stay inside the page: only the keys table scrolls sideways, the AI text wraps.
const AiCard = styled(Card)`
  margin-top: 16px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
`;

const ApiKeysPreferencesCard = styled(Card)`
  padding: 0;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
`;

export const ApiKeys = FF.pipe(ApiKeysPreferences, withDashboardActions);
